import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { DreamStatus, getAvailableActions, JobType } from "../../../../../packages/shared/src/index";
import { CreateDreamDto } from "./dto/create-dream.dto";
import { UpdateDreamDto } from "./dto/update-dream.dto";
import { DREAMS_REPOSITORY } from "./dreams.repository";
import type {
  DreamsRepositoryPort,
  GenerationOptions,
  StoredDream,
  StoredKeyframeGroup,
  StoredKeyframeSummary,
  StoredVideoEventInput,
  StoredVideoSummary,
} from "./dreams.types";
import { generateDreamVideo, type DreamVideoGenerationResult } from "./dream-video.generator";

@Injectable()
export class DreamsService {
  constructor(@Inject(DREAMS_REPOSITORY) private readonly dreamsRepository: DreamsRepositoryPort) {}

  async create(dto: CreateDreamDto) {
    const dream = await this.dreamsRepository.create(dto);
    const jobType = dto.inputType === "audio" ? JobType.AudioTranscription : JobType.DreamStructuring;
    const job =
      dream.status === DreamStatus.RecordReady ? null : await this.dreamsRepository.createQueuedJob(dream.id, jobType);
    const aiStatus = await this.dreamsRepository.getAiStatus(dream.id);

    return {
      dream,
      aiStatus,
      activeJobs: job ? [job] : [],
    };
  }

  async createQuickFlow(dto: CreateDreamDto) {
    const startedAt = Date.now();
    const dream = await this.dreamsRepository.create({
      ...dto,
      generationMode: "fast_demo",
    });
    return this.completeQuickFlow(dream, startedAt);
  }

  async findAll(options: { limit?: number }) {
    return {
      items: await this.dreamsRepository.findAll(options.limit),
      nextCursor: null,
    };
  }

  async findOne(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const aiStatus = await this.dreamsRepository.getAiStatus(dream.id);
    return {
      dream: {
        ...dream,
      },
      aiStatus,
      selectedKeyframes: await this.dreamsRepository.findSelectedKeyframes(dream.id),
      latestVideo: await this.dreamsRepository.latestVideo(dream.id),
      activeJobs: await this.dreamsRepository.findActiveJobs(dream.id),
      availableActions: getAvailableActions(dream.status),
    };
  }

  async getStatus(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const latestVideo = await this.dreamsRepository.latestVideo(dream.id);
    const aiStatus = await this.dreamsRepository.getAiStatus(dream.id);
    return {
      dreamId: dream.id,
      dreamStatus: dream.status,
      displayStatus: this.toDisplayStatus(dream.status),
      aiStatus,
      activeJobs: await this.dreamsRepository.findActiveJobs(dream.id),
      latestError: dream.lastErrorMessage,
      availableActions: getAvailableActions(dream.status),
      assets: {
        coverImageUrl: dream.coverImageUrl,
        videoUrl: latestVideo?.videoUrl ?? null,
      },
    };
  }

  async update(dreamId: string, dto: UpdateDreamDto) {
    const dream = await this.requireDream(dreamId);
    const updated = await this.dreamsRepository.updateTextAndStatus(
      dream.id,
      dto.editedTranscript,
      DreamStatus.Structuring,
    );
    const job =
      updated?.status === DreamStatus.RecordReady
        ? null
        : await this.dreamsRepository.createQueuedJob(dream.id, JobType.DreamStructuring);
    return {
      dream: updated,
      activeJobs: job ? [job] : [],
    };
  }

  async attachAudio(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const updated = await this.dreamsRepository.updateStatus(dream.id, DreamStatus.Transcribing, "audio_uploaded");
    const job = await this.dreamsRepository.createQueuedJob(dream.id, JobType.AudioTranscription);
    return {
      dream: updated,
      activeJobs: job ? [job] : [],
    };
  }

  async regenerateCover(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const updated = await this.dreamsRepository.updateStatus(
      dream.id,
      DreamStatus.CoverGenerating,
      "cover_regenerate_requested",
    );
    const job = await this.dreamsRepository.createQueuedJob(dream.id, JobType.CoverImageGeneration);
    return {
      dream: updated,
      job,
    };
  }

  async requestKeyframes(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const keyframes = await this.dreamsRepository.createKeyframes(dream);
    const updated = await this.dreamsRepository.updateStatus(
      dream.id,
      DreamStatus.AwaitingKeyframeReview,
      "keyframes_ready_for_review",
      { count: keyframes.length },
    );
    return {
      dream: updated,
      keyframes,
      jobs: [],
    };
  }

  async regenerateKeyframe(dreamId: string, frameTypeParam: string) {
    const dream = await this.requireDream(dreamId);
    const frameType = this.requireFrameType(frameTypeParam);
    const keyframe = await this.dreamsRepository.regenerateKeyframe(dream, frameType);
    if (!keyframe) {
      throw new BadRequestException("关键帧重生成失败，请稍后重试。");
    }
    const updated = await this.dreamsRepository.updateStatus(
      dream.id,
      DreamStatus.AwaitingKeyframeReview,
      "keyframe_regenerated",
      {
        frameType,
        keyframeId: keyframe.id,
        version: keyframe.version,
        provider: keyframe.provider ?? null,
        modelName: keyframe.modelName ?? null,
      },
    );
    const groups = await this.dreamsRepository.findKeyframeGroups(dream.id);
    const aiStatus = await this.dreamsRepository.getAiStatus(dream.id);
    return {
      dream: updated,
      keyframe,
      groups,
      canGenerateVideo: this.canGenerateVideo(groups),
      aiStatus,
    };
  }

  async getKeyframes(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const groups = await this.dreamsRepository.findKeyframeGroups(dream.id);
    const aiStatus = await this.dreamsRepository.getAiStatus(dream.id);
    return {
      groups,
      canGenerateVideo: this.canGenerateVideo(groups),
      aiStatus,
    };
  }

  async selectKeyframe(dreamId: string, keyframeId: string) {
    const dream = await this.requireDream(dreamId);
    const keyframe = await this.dreamsRepository.selectKeyframe(dream.id, keyframeId);
    if (!keyframe) {
      throw new NotFoundException(`Keyframe ${keyframeId} was not found`);
    }
    const groups = await this.dreamsRepository.findKeyframeGroups(dream.id);
    const aiStatus = await this.dreamsRepository.getAiStatus(dream.id);
    return {
      keyframe,
      groups,
      canGenerateVideo: this.canGenerateVideo(groups),
      aiStatus,
    };
  }

  async requestVideo(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const selectedKeyframes = await this.dreamsRepository.findSelectedKeyframes(dream.id);
    return this.generateVideoForSelectedKeyframes(dream, selectedKeyframes);
  }

  async quickFlow(dreamId: string) {
    const startedAt = Date.now();
    const dream = await this.requireDream(dreamId);
    return this.completeQuickFlow(dream, startedAt);
  }

  async latestVideo(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    return { video: await this.dreamsRepository.latestVideo(dream.id) };
  }

  async remove(dreamId: string) {
    const dream = await this.requireDream(dreamId);
    const updated = await this.dreamsRepository.updateStatus(dream.id, DreamStatus.Deleted, "record_deleted");
    return { dream: updated };
  }

  private async requireDream(dreamId: string) {
    const dream = await this.dreamsRepository.findOne(dreamId);
    if (!dream) {
      throw new NotFoundException(`Dream ${dreamId} was not found`);
    }
    return dream;
  }

  private async completeQuickFlow(dream: StoredDream, startedAt: number) {
    const options: GenerationOptions = { forceMock: true };
    await this.dreamsRepository.createKeyframes(dream, options);
    let groups = await this.dreamsRepository.findKeyframeGroups(dream.id);
    for (const frameType of ["start", "middle", "end"]) {
      if (!groups.some((group) => group.frameType === frameType && group.frames.length > 0)) {
        await this.dreamsRepository.regenerateKeyframe(dream, frameType, options);
      }
    }

    groups = await this.dreamsRepository.findKeyframeGroups(dream.id);

    for (const group of groups) {
      if (group.frames.some((frame) => frame.isSelected)) {
        continue;
      }
      const frameToSelect = group.frames[0];
      if (frameToSelect) {
        await this.dreamsRepository.selectKeyframe(dream.id, frameToSelect.id);
      }
    }

    groups = await this.dreamsRepository.findKeyframeGroups(dream.id);
    const selectedKeyframes = await this.dreamsRepository.findSelectedKeyframes(dream.id);
    const reusableVideo = await this.findReusableQuickFlowVideo(dream, selectedKeyframes);
    if (reusableVideo) {
      const latestDream = await this.requireDream(dream.id);
      return {
        dream: latestDream,
        aiStatus: await this.dreamsRepository.getAiStatus(dream.id),
        groups,
        selectedKeyframes,
        canGenerateVideo: this.canGenerateVideo(groups),
        latestVideo: reusableVideo,
        elapsedMs: Date.now() - startedAt,
        mode: "fast_demo",
        jobs: [],
      };
    }

    const videoResult = await this.generateVideoForSelectedKeyframes(dream, selectedKeyframes, options);
    const latestDream = await this.requireDream(dream.id);
    return {
      dream: latestDream,
      aiStatus: await this.dreamsRepository.getAiStatus(dream.id),
      groups,
      selectedKeyframes,
      canGenerateVideo: this.canGenerateVideo(groups),
      latestVideo: videoResult.video,
      elapsedMs: Date.now() - startedAt,
      mode: "fast_demo",
      jobs: [],
    };
  }

  private async generateVideoForSelectedKeyframes(
    dream: StoredDream,
    selectedKeyframes: StoredKeyframeSummary[],
    options: GenerationOptions = {},
  ) {
    const selectedTypes = new Set(selectedKeyframes.map((keyframe) => keyframe.frameType));
    if (!["start", "middle", "end"].every((frameType) => selectedTypes.has(frameType))) {
      throw new BadRequestException("请先确认开场、转折和结尾三张关键帧，再生成视频。");
    }

    const generationResult = await generateDreamVideo(dream, selectedKeyframes, options);
    await this.dreamsRepository.updateStatus(dream.id, DreamStatus.VideoGenerating, "video_requested", {
      selectedKeyframeIds: selectedKeyframes.map((keyframe) => keyframe.id),
      provider: generationResult.provider,
      modelName: generationResult.modelName,
      source: generationResult.source,
      mode: options.forceMock ? "fast_demo" : "standard",
    });
    const video = await this.dreamsRepository.createVideo(
      dream,
      generationResult.draft,
      this.createVideoGenerationEvent(generationResult),
    );
    const updated = await this.dreamsRepository.updateStatus(dream.id, DreamStatus.Completed, "video_completed", {
      videoId: video.id,
      provider: video.provider ?? "mock",
      modelName: video.modelName ?? null,
      source: generationResult.source,
      fallbackReason: generationResult.fallbackReason,
      mode: options.forceMock ? "fast_demo" : "standard",
    });
    return {
      dream: updated,
      video,
      jobs: [],
    };
  }

  private toDisplayStatus(status: DreamStatus): string {
    const labels: Record<DreamStatus, string> = {
      [DreamStatus.Draft]: "草稿",
      [DreamStatus.AudioUploaded]: "音频已上传",
      [DreamStatus.Transcribing]: "转写中",
      [DreamStatus.Structuring]: "整理梦境中",
      [DreamStatus.TextReady]: "文本已生成",
      [DreamStatus.CoverGenerating]: "封面生成中",
      [DreamStatus.RecordReady]: "记录已就绪",
      [DreamStatus.KeyframesGenerating]: "关键帧生成中",
      [DreamStatus.AwaitingKeyframeReview]: "等待确认关键帧",
      [DreamStatus.VideoGenerating]: "视频生成中",
      [DreamStatus.Completed]: "已完成",
      [DreamStatus.Failed]: "失败",
      [DreamStatus.Deleted]: "已删除",
    };
    return labels[status];
  }

  private async findReusableQuickFlowVideo(
    dream: StoredDream,
    selectedKeyframes: StoredKeyframeSummary[],
  ): Promise<StoredVideoSummary | null> {
    const latestVideo = await this.dreamsRepository.latestVideo(dream.id);
    if (!this.canReuseQuickFlowVideo(latestVideo, selectedKeyframes)) {
      return null;
    }

    if (dream.status !== DreamStatus.Completed) {
      await this.dreamsRepository.updateStatus(dream.id, DreamStatus.Completed, "quick_flow_reused_video", {
        videoId: latestVideo.id,
        mode: "fast_demo",
      });
    }

    return latestVideo;
  }

  private canReuseQuickFlowVideo(
    video: StoredVideoSummary | null,
    selectedKeyframes: StoredKeyframeSummary[],
  ): video is StoredVideoSummary {
    if (!video || video.status !== "succeeded") {
      return false;
    }

    const videoKeyframeIds = video.selectedKeyframeIds ?? [];
    if (videoKeyframeIds.length === 0) {
      return video.provider === "mock";
    }

    const selectedIds = selectedKeyframes.map((keyframe) => keyframe.id).sort();
    const existingIds = [...videoKeyframeIds].sort();
    return selectedIds.length === existingIds.length && selectedIds.every((id, index) => id === existingIds[index]);
  }

  private canGenerateVideo(groups: StoredKeyframeGroup[]): boolean {
    const requiredFrameTypes = ["start", "middle", "end"];
    return requiredFrameTypes.every((frameType) =>
      groups.some((group) => group.frameType === frameType && group.frames.some((frame) => frame.isSelected)),
    );
  }

  private requireFrameType(frameType: string): "start" | "middle" | "end" {
    if (frameType === "start" || frameType === "middle" || frameType === "end") {
      return frameType;
    }
    throw new BadRequestException("frameType 必须是 start、middle 或 end。");
  }

  private createVideoGenerationEvent(result: DreamVideoGenerationResult): StoredVideoEventInput {
    const payload = {
      provider: result.provider,
      modelName: result.modelName,
      actualProvider: result.draft.provider,
      actualModelName: result.draft.modelName,
      selectedKeyframeIds: result.draft.selectedKeyframeIds,
      durationSeconds: result.draft.durationSeconds,
      aspectRatio: result.draft.aspectRatio,
      resolution: result.draft.resolution,
      reason: result.fallbackReason ? this.safeReason(result.fallbackReason) : null,
    };

    if (result.source === "real") {
      return {
        eventType: "real_video_generated",
        payload,
      };
    }

    if (result.provider !== "mock") {
      return {
        eventType: "real_video_generation_skipped_or_failed_fallback_mock",
        payload,
      };
    }

    return {
      eventType: "mock_video_generated",
      payload,
    };
  }

  private safeReason(reason: string): string {
    return reason.length > 240 ? `${reason.slice(0, 240)}...` : reason;
  }
}
