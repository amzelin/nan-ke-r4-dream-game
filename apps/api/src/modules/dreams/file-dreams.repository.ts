import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, resolve } from "node:path";
import {
  buildIdempotencyKey,
  type DreamAiStatus,
  DreamStatus,
  JobStatus,
  JobType,
} from "../../../../../packages/shared/src/index";
import type {
  CreateDreamInput,
  DreamsRepositoryPort,
  StoredDream,
  GenerationOptions,
  StoredKeyframeGroup,
  StoredJobSummary,
  StoredKeyframeSummary,
  StoredVideoDraft,
  StoredVideoEventInput,
  StoredVideoSummary,
} from "./dreams.types";
import {
  generateDreamKeyframe,
  generateDreamKeyframes,
  type DreamKeyframeGenerationResult,
  type GeneratedKeyframeDraft,
} from "./dream-keyframes.generator";
import { generateDreamText, type DreamTextGenerationResult } from "./dream-text.generator";
import { generateMockDreamText } from "./mock-dream-text.generator";

interface StoredEvent {
  id: string;
  dreamRecordId: string;
  eventType: string;
  eventPayloadJson: Record<string, unknown>;
  createdAt: string;
}

interface FileStore {
  dreams: StoredDream[];
  jobs: Array<StoredJobSummary & { dreamRecordId: string }>;
  events: StoredEvent[];
  keyframes: StoredFileKeyframe[];
  videos: StoredFileVideo[];
}

interface StoredFileKeyframe extends GeneratedKeyframeDraft {
  dreamRecordId: string;
  createdAt: string;
  updatedAt: string;
}

interface StoredFileVideo extends StoredVideoDraft {
  id: string;
  dreamRecordId: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class FileDreamsRepository implements DreamsRepositoryPort {
  private readonly filePath = this.resolveStorePath(process.env.FILE_DATA_STORE_PATH ?? "./storage/local/demo-db.json");
  private writeQueue = Promise.resolve();

  async create(input: CreateDreamInput): Promise<StoredDream> {
    const now = new Date().toISOString();
    const finalInputText = input.text?.trim() || null;
    const generationResult = await generateDreamText(finalInputText, {
      forceMock: input.generationMode === "fast_demo",
    });
    const generatedText = generationResult.text;
    const dream: StoredDream = {
      id: randomUUID(),
      title: generatedText?.title ?? null,
      summary: generatedText?.summary ?? null,
      coverImageUrl: null,
      coverThumbnailUrl: null,
      rawTranscript: null,
      editedTranscript: finalInputText,
      fullNarrative: generatedText?.fullNarrative ?? finalInputText,
      analysisText: generatedText?.analysisText ?? null,
      keyframeStoryboardJson: generatedText ? JSON.stringify(generatedText.keyframeStoryboard) : null,
      emotionTags: generatedText?.emotionTags ?? [],
      sceneTags: generatedText?.sceneTags ?? [],
      symbolTags: generatedText?.symbolTags ?? [],
      status: input.inputType === "audio" ? DreamStatus.Draft : DreamStatus.RecordReady,
      lastErrorMessage: null,
      generationVersion: 1,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await this.updateStore((store) => {
      store.dreams.push(dream);
      store.events.push({
        id: randomUUID(),
        dreamRecordId: dream.id,
        eventType: "record_created",
        eventPayloadJson: {
          clientRecordId: input.clientRecordId ?? null,
          inputType: input.inputType,
          timezone: input.timezone ?? null,
          hasText: Boolean(finalInputText),
          store: "file",
        },
        createdAt: now,
      });
      if (generatedText) {
        store.events.push(this.createTextGenerationEvent(dream.id, generationResult, "file"));
      }
    });

    return dream;
  }

  async findAll(limit = 20): Promise<StoredDream[]> {
    const store = await this.readStore();
    const take = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 20;
    return store.dreams
      .filter((dream) => !dream.deletedAt)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .slice(0, take);
  }

  async findOne(dreamId: string): Promise<StoredDream | null> {
    const store = await this.readStore();
    return store.dreams.find((dream) => dream.id === dreamId && !dream.deletedAt) ?? null;
  }

  async getAiStatus(dreamRecordId: string): Promise<DreamAiStatus> {
    const store = await this.readStore();
    const dream = store.dreams.find((item) => item.id === dreamRecordId);
    const events = store.events
      .filter((event) => event.dreamRecordId === dreamRecordId)
      .sort((left, right) => left.createdAt.localeCompare(right.createdAt));

    return {
      text: this.resolveTextGenerationStatus(dream, events),
      keyframes: this.resolveKeyframeGenerationStatus(events),
      video: this.resolveVideoGenerationStatus(events),
    };
  }

  async updateTextAndStatus(
    dreamId: string,
    editedTranscript: string | undefined,
    status: DreamStatus,
  ): Promise<StoredDream | null> {
    const existingDream = await this.findOne(dreamId);
    if (!existingDream) {
      return null;
    }

    const finalInputText = editedTranscript?.trim() || existingDream.editedTranscript;
    const generationResult = await generateDreamText(finalInputText);
    const generatedText = generationResult.text;
    let updatedDream: StoredDream | null = null;
    await this.updateStore((store) => {
      const dream = store.dreams.find((item) => item.id === dreamId && !item.deletedAt);
      if (!dream) {
        return;
      }

      dream.editedTranscript = finalInputText;
      dream.title = generatedText?.title ?? dream.title;
      dream.summary = generatedText?.summary ?? dream.summary;
      dream.fullNarrative = generatedText?.fullNarrative ?? finalInputText;
      dream.analysisText = generatedText?.analysisText ?? dream.analysisText;
      dream.emotionTags = generatedText?.emotionTags ?? dream.emotionTags;
      dream.sceneTags = generatedText?.sceneTags ?? dream.sceneTags;
      dream.symbolTags = generatedText?.symbolTags ?? dream.symbolTags;
      dream.keyframeStoryboardJson = generatedText
        ? JSON.stringify(generatedText.keyframeStoryboard)
        : dream.keyframeStoryboardJson;
      dream.status = generatedText ? DreamStatus.RecordReady : status;
      dream.updatedAt = new Date().toISOString();
      dream.generationVersion += editedTranscript ? 1 : 0;
      updatedDream = { ...dream };
      store.events.push(
        generatedText
          ? this.createTextGenerationEvent(dream.id, generationResult, "file")
          : this.createEvent(dream.id, editedTranscript ? "mock_text_regenerated" : "status_updated", {
              status: dream.status,
            }),
      );
    });

    return updatedDream;
  }

  async updateStatus(
    dreamId: string,
    status: DreamStatus,
    eventType = "status_updated",
    eventPayload: Record<string, unknown> = {},
  ): Promise<StoredDream | null> {
    let updatedDream: StoredDream | null = null;
    await this.updateStore((store) => {
      const dream = store.dreams.find((item) => item.id === dreamId && !item.deletedAt);
      if (!dream) {
        return;
      }

      dream.status = status;
      dream.updatedAt = new Date().toISOString();
      if (status === DreamStatus.Deleted) {
        dream.deletedAt = dream.updatedAt;
      }
      updatedDream = { ...dream };
      store.events.push(this.createEvent(dream.id, eventType, { status, ...eventPayload }));
    });

    return updatedDream;
  }

  async createQueuedJob(dreamRecordId: string, jobType: JobType): Promise<StoredJobSummary | null> {
    const dream = await this.findOne(dreamRecordId);
    if (!dream) {
      return null;
    }

    let createdJob: StoredJobSummary | null = null;
    await this.updateStore((store) => {
      const version = store.jobs.filter((job) => job.dreamRecordId === dreamRecordId && job.jobType === jobType).length + 1;
      const job = {
        id: randomUUID(),
        dreamRecordId,
        jobType,
        status: JobStatus.Queued,
        attempt: 0,
        errorMessage: null,
        idempotencyKey: buildIdempotencyKey({
          dreamRecordId,
          jobType,
          generationVersion: dream.generationVersion,
          target: "main",
          version,
        }),
      };
      store.jobs.push(job);
      createdJob = this.toJobSummary(job);
    });

    return createdJob;
  }

  async findActiveJobs(dreamRecordId: string): Promise<StoredJobSummary[]> {
    const store = await this.readStore();
    return store.jobs
      .filter(
        (job) =>
          job.dreamRecordId === dreamRecordId &&
          [JobStatus.Queued, JobStatus.Running, JobStatus.Retrying].includes(job.status),
      )
      .map((job) => this.toJobSummary(job));
  }

  async createKeyframes(dream: StoredDream, options: GenerationOptions = {}): Promise<StoredKeyframeSummary[]> {
    const existingGroups = await this.findKeyframeGroups(dream.id);
    const existingFrames = existingGroups.flatMap((group) => group.frames);
    if (existingFrames.length) {
      return existingFrames;
    }

    const generationResult = await generateDreamKeyframes(dream, options);
    let createdFrames: StoredKeyframeSummary[] = [];
    await this.updateStore((store) => {
      const now = new Date().toISOString();
      const frames: StoredFileKeyframe[] = generationResult.frames.map((draft) => ({
        ...draft,
        id: randomUUID(),
        dreamRecordId: dream.id,
        createdAt: now,
        updatedAt: now,
      }));

      store.keyframes.push(...frames);
      store.events.push(this.createKeyframeGenerationEvent(dream.id, generationResult, "file"));
      createdFrames = frames.map((frame) => this.toKeyframeSummary(frame));
    });

    return createdFrames;
  }

  async regenerateKeyframe(
    dream: StoredDream,
    frameType: string,
    options: GenerationOptions = {},
  ): Promise<StoredKeyframeSummary | null> {
    const existingGroups = await this.findKeyframeGroups(dream.id);
    const existingFrames = existingGroups
      .flatMap((group) => group.frames)
      .filter((frame) => frame.frameType === frameType);
    const nextVersion = Math.max(0, ...existingFrames.map((frame) => frame.version)) + 1;
    const generationResult = await generateDreamKeyframe(dream, frameType, nextVersion, options);
    const draft = generationResult.frames[0];
    if (!draft) {
      return null;
    }

    let createdFrame: StoredKeyframeSummary | null = null;
    await this.updateStore((store) => {
      const now = new Date().toISOString();
      const frame: StoredFileKeyframe = {
        ...draft,
        id: randomUUID(),
        dreamRecordId: dream.id,
        createdAt: now,
        updatedAt: now,
      };

      store.keyframes.push(frame);
      store.events.push(
        this.createKeyframeGenerationEvent(dream.id, generationResult, "file", {
          action: "regenerate",
          frameType,
          version: nextVersion,
          keyframeId: frame.id,
        }),
      );
      createdFrame = this.toKeyframeSummary(frame);
    });

    return createdFrame;
  }

  async findKeyframeGroups(dreamRecordId: string): Promise<StoredKeyframeGroup[]> {
    const store = await this.readStore();
    const frames = store.keyframes
      .filter((keyframe) => keyframe.dreamRecordId === dreamRecordId)
      .sort((left, right) => right.version - left.version)
      .map((keyframe) => this.toKeyframeSummary(keyframe));

    return ["start", "middle", "end"]
      .map((frameType) => ({
        frameType,
        frames: frames.filter((frame) => frame.frameType === frameType),
      }))
      .filter((group) => group.frames.length > 0);
  }

  async selectKeyframe(dreamRecordId: string, keyframeId: string): Promise<StoredKeyframeSummary | null> {
    let selectedFrame: StoredKeyframeSummary | null = null;
    await this.updateStore((store) => {
      const targetFrame = store.keyframes.find(
        (keyframe) => keyframe.dreamRecordId === dreamRecordId && keyframe.id === keyframeId,
      );
      if (!targetFrame) {
        return;
      }

      const now = new Date().toISOString();
      for (const keyframe of store.keyframes) {
        if (keyframe.dreamRecordId === dreamRecordId && keyframe.frameType === targetFrame.frameType) {
          keyframe.isSelected = keyframe.id === targetFrame.id;
          keyframe.updatedAt = now;
        }
      }

      store.events.push(
        this.createEvent(dreamRecordId, "keyframe_selected", {
          keyframeId,
          frameType: targetFrame.frameType,
        }),
      );
      selectedFrame = this.toKeyframeSummary(targetFrame);
    });

    return selectedFrame;
  }

  async findSelectedKeyframes(dreamRecordId: string): Promise<StoredKeyframeSummary[]> {
    const store = await this.readStore();
    return store.keyframes
      .filter((keyframe) => keyframe.dreamRecordId === dreamRecordId && keyframe.isSelected)
      .map((keyframe) => this.toKeyframeSummary(keyframe));
  }

  async createVideo(
    dream: StoredDream,
    draft: StoredVideoDraft,
    event: StoredVideoEventInput,
  ): Promise<StoredVideoSummary> {
    const videoId = randomUUID();
    const persistedDraft = await this.prepareVideoDraftForStorage(dream.id, videoId, draft);
    let createdVideo: StoredVideoSummary | null = null;
    await this.updateStore((store) => {
      const now = new Date().toISOString();
      const video: StoredFileVideo = {
        ...persistedDraft,
        id: videoId,
        dreamRecordId: dream.id,
        createdAt: now,
        updatedAt: now,
      };

      store.videos.push(video);
      store.events.push(this.createEvent(dream.id, event.eventType, { ...event.payload, videoId: video.id }));
      createdVideo = this.toVideoSummary(video);
    });

    if (!createdVideo) {
      throw new Error("占位视频创建失败。");
    }
    return createdVideo;
  }

  async latestVideo(dreamRecordId: string): Promise<StoredVideoSummary | null> {
    const store = await this.readStore();
    const latest = store.videos
      .filter((video) => video.dreamRecordId === dreamRecordId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0];
    return latest ? this.toVideoSummary(latest) : null;
  }

  private createEvent(dreamRecordId: string, eventType: string, payload: Record<string, unknown>): StoredEvent {
    return {
      id: randomUUID(),
      dreamRecordId,
      eventType,
      eventPayloadJson: payload,
      createdAt: new Date().toISOString(),
    };
  }

  private createTextGenerationEvent(
    dreamRecordId: string,
    result: DreamTextGenerationResult,
    store: "file" | "prisma",
  ): StoredEvent {
    if (result.source === "real") {
      return this.createEvent(dreamRecordId, "real_text_generated", {
        provider: result.provider,
        modelName: result.modelName,
        store,
      });
    }

    if (result.source === "partial") {
      return this.createEvent(dreamRecordId, "real_storyboard_generated_fallback_mock_text", {
        provider: result.provider,
        modelName: result.modelName,
        reason: result.fallbackReason ? this.safeReason(result.fallbackReason) : null,
        store,
      });
    }

    if (result.modelName && result.fallbackReason) {
      return this.createEvent(dreamRecordId, "real_text_generation_failed_fallback_mock", {
        provider: result.provider,
        modelName: result.modelName,
        reason: this.safeReason(result.fallbackReason),
        store,
      });
    }

    return this.createEvent(dreamRecordId, "mock_text_generated", {
      provider: result.provider,
      reason: result.fallbackReason,
      store,
    });
  }

  private createKeyframeGenerationEvent(
    dreamRecordId: string,
    result: DreamKeyframeGenerationResult,
    store: "file" | "prisma",
    extraPayload: Record<string, unknown> = {},
  ): StoredEvent {
    if (result.source === "real" || result.source === "mixed") {
      return this.createEvent(dreamRecordId, "real_keyframes_generated", {
        provider: result.provider,
        count: result.frames.length,
        frameTypes: result.frames.map((frame) => frame.frameType),
        modelName: result.modelName,
        store,
        mode: result.source,
        fallbackReason: result.fallbackReason,
        ...extraPayload,
      });
    }

    if (result.modelName && result.fallbackReason) {
      return this.createEvent(dreamRecordId, "real_keyframes_generation_failed_fallback_mock", {
        provider: result.provider,
        modelName: result.modelName,
        reason: this.safeReason(result.fallbackReason),
        store,
        ...extraPayload,
      });
    }

    return this.createEvent(dreamRecordId, "mock_keyframes_generated", {
      provider: result.provider,
      count: result.frames.length,
      frameTypes: result.frames.map((frame) => frame.frameType),
      reason: result.fallbackReason,
      store,
      ...extraPayload,
    });
  }

  private resolveTextGenerationStatus(dream: StoredDream | undefined, events: StoredEvent[]): DreamAiStatus["text"] {
    const latest = this.findLatestEvent(events, [
      "real_text_generated",
      "real_storyboard_generated_fallback_mock_text",
      "real_text_generation_failed_fallback_mock",
      "mock_text_generated",
      "mock_text_regenerated",
    ]);

    if (!latest) {
      return {
        source: dream?.title || dream?.summary ? "mock" : "none",
        provider: null,
        modelName: null,
        fallbackReason: null,
        eventType: null,
        updatedAt: null,
      };
    }

    const payload = latest.eventPayloadJson;
    if (latest.eventType === "real_text_generated") {
      return {
        source: "real",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: null,
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    if (latest.eventType === "real_storyboard_generated_fallback_mock_text") {
      return {
        source: "partial",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    if (latest.eventType === "real_text_generation_failed_fallback_mock") {
      return {
        source: "mock",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    return {
      source: "mock",
      provider: this.readString(payload.provider),
      modelName: this.readString(payload.modelName),
      fallbackReason: this.readString(payload.reason),
      eventType: latest.eventType,
      updatedAt: latest.createdAt,
    };
  }

  private resolveKeyframeGenerationStatus(events: StoredEvent[]): DreamAiStatus["keyframes"] {
    const latest = this.findLatestEvent(events, [
      "real_keyframes_generated",
      "real_keyframes_generation_failed_fallback_mock",
      "mock_keyframes_generated",
    ]);

    if (!latest) {
      return {
        source: "none",
        provider: null,
        modelName: null,
        fallbackReason: null,
        eventType: null,
        updatedAt: null,
      };
    }

    const payload = latest.eventPayloadJson;
    if (latest.eventType === "real_keyframes_generated") {
      return {
        source: payload.mode === "mixed" ? "mixed" : "real",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.fallbackReason),
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    if (latest.eventType === "real_keyframes_generation_failed_fallback_mock") {
      return {
        source: "mock",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    return {
      source: "mock",
      provider: this.readString(payload.provider),
      modelName: this.readString(payload.modelName),
      fallbackReason: this.readString(payload.reason),
      eventType: latest.eventType,
      updatedAt: latest.createdAt,
    };
  }

  private resolveVideoGenerationStatus(events: StoredEvent[]): DreamAiStatus["video"] {
    const latest = this.findLatestEvent(events, [
      "real_video_generated",
      "real_video_generation_skipped_or_failed_fallback_mock",
      "mock_video_generated",
    ]);

    if (!latest) {
      return {
        source: "none",
        provider: null,
        modelName: null,
        fallbackReason: null,
        eventType: null,
        updatedAt: null,
      };
    }

    const payload = latest.eventPayloadJson;
    if (latest.eventType === "real_video_generated") {
      return {
        source: "real",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: null,
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    if (latest.eventType === "real_video_generation_skipped_or_failed_fallback_mock") {
      return {
        source: "mock",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: latest.eventType,
        updatedAt: latest.createdAt,
      };
    }

    return {
      source: "mock",
      provider: this.readString(payload.provider) ?? "mock",
      modelName: this.readString(payload.modelName),
      fallbackReason: this.readString(payload.reason),
      eventType: latest.eventType,
      updatedAt: latest.createdAt,
    };
  }

  private findLatestEvent(events: StoredEvent[], eventTypes: string[]): StoredEvent | null {
    return [...events].reverse().find((event) => eventTypes.includes(event.eventType)) ?? null;
  }

  private readString(value: unknown): string | null {
    return typeof value === "string" && value.trim() ? value : null;
  }

  private safeReason(reason: string): string {
    return reason.length > 240 ? `${reason.slice(0, 240)}...` : reason;
  }

  private toJobSummary(job: StoredJobSummary & { dreamRecordId: string }): StoredJobSummary {
    return {
      id: job.id,
      jobType: job.jobType,
      status: job.status,
      attempt: job.attempt,
      errorMessage: job.errorMessage,
    };
  }

  private toKeyframeSummary(keyframe: StoredFileKeyframe): StoredKeyframeSummary {
    return {
      id: keyframe.id,
      frameType: keyframe.frameType,
      version: keyframe.version,
      imageUrl: keyframe.imageUrl,
      caption: keyframe.caption,
      visualNotes: keyframe.visualNotes ?? null,
      prompt: keyframe.prompt ?? null,
      isSelected: keyframe.isSelected,
      status: keyframe.status,
      provider: keyframe.provider,
      modelName: keyframe.modelName,
    };
  }

  private toVideoSummary(video: StoredFileVideo): StoredVideoSummary {
    return {
      id: video.id,
      status: video.status,
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      durationSeconds: video.durationSeconds,
      provider: video.provider,
      modelName: video.modelName,
      prompt: video.prompt,
      selectedKeyframeIds: video.selectedKeyframeIds,
      providerGenerationId: video.providerGenerationId ?? null,
      aspectRatio: video.aspectRatio ?? null,
      resolution: video.resolution ?? null,
      errorMessage: video.errorMessage ?? null,
    };
  }

  private async prepareVideoDraftForStorage(
    dreamId: string,
    videoId: string,
    draft: StoredVideoDraft,
  ): Promise<StoredVideoDraft> {
    const { videoBytesBase64Encoded, videoMimeType, ...metadata } = draft;
    if (!videoBytesBase64Encoded) {
      return metadata;
    }

    const mimeType = videoMimeType ?? "video/mp4";
    if (mimeType !== "video/mp4") {
      return {
        ...metadata,
        status: "failed",
        errorMessage: `Unsupported generated video MIME type: ${mimeType}`,
      };
    }

    const videoPath = resolve(this.workspaceRoot(), "storage/local/dreams", dreamId, "videos", `${videoId}.mp4`);
    await mkdir(dirname(videoPath), { recursive: true });
    await writeFile(videoPath, Buffer.from(videoBytesBase64Encoded, "base64"));

    return {
      ...metadata,
      videoUrl: this.createLocalVideoUrl(dreamId, videoId),
    };
  }

  private createLocalVideoUrl(dreamId: string, videoId: string): string {
    const rawBaseUrl = process.env.API_PUBLIC_BASE_URL ?? process.env.API_BASE_URL ?? `http://localhost:${process.env.API_PORT ?? 3000}`;
    const baseUrl = rawBaseUrl.replace(/\/+$/u, "").replace(/\/api$/u, "");
    return `${baseUrl}/api/assets/dreams/${encodeURIComponent(dreamId)}/videos/${encodeURIComponent(videoId)}.mp4`;
  }

  private async readStore(): Promise<FileStore> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<FileStore>;
      return this.backfillMockText({
        dreams: parsed.dreams ?? [],
        jobs: parsed.jobs ?? [],
        events: parsed.events ?? [],
        keyframes: parsed.keyframes ?? [],
        videos: parsed.videos ?? [],
      });
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") {
        throw error;
      }
      return {
        dreams: [],
        jobs: [],
        events: [],
        keyframes: [],
        videos: [],
      };
    }
  }

  private backfillMockText(store: FileStore): FileStore {
    for (const dream of store.dreams) {
      if (dream.deletedAt || !dream.editedTranscript) {
        continue;
      }

      const needsTextBackfill =
        !dream.title ||
        !dream.fullNarrative ||
        !dream.analysisText ||
        dream.emotionTags.length === 0 ||
        dream.sceneTags.length === 0 ||
        dream.symbolTags.length === 0;

      if (!needsTextBackfill) {
        continue;
      }

      const generatedText = generateMockDreamText(dream.editedTranscript);
      if (!generatedText) {
        continue;
      }

      dream.title = generatedText.title;
      dream.summary = generatedText.summary;
      dream.fullNarrative = generatedText.fullNarrative;
      dream.analysisText = generatedText.analysisText;
      dream.emotionTags = generatedText.emotionTags;
      dream.sceneTags = generatedText.sceneTags;
      dream.symbolTags = generatedText.symbolTags;
      dream.keyframeStoryboardJson = JSON.stringify(generatedText.keyframeStoryboard);
      if (dream.status === DreamStatus.TextReady || dream.status === DreamStatus.Structuring) {
        dream.status = DreamStatus.RecordReady;
      }
    }

    return store;
  }

  private async updateStore(mutator: (store: FileStore) => void): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      mutator(store);
      await mkdir(dirname(this.filePath), { recursive: true });
      await writeFile(this.filePath, `${JSON.stringify(store, null, 2)}\n`, "utf8");
    });

    await this.writeQueue;
  }

  private resolveStorePath(filePath: string): string {
    if (isAbsolute(filePath)) {
      return filePath;
    }

    return resolve(this.workspaceRoot(), filePath);
  }

  private workspaceRoot(): string {
    const cwd = process.cwd();
    return cwd.replaceAll("\\", "/").endsWith("/apps/api") ? resolve(cwd, "../..") : cwd;
  }
}
