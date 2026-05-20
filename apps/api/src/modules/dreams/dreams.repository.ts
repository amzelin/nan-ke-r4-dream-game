import { Injectable } from "@nestjs/common";
import type { DreamEvent, DreamJob, DreamKeyframe, DreamRecord, DreamVideo, Prisma } from "@prisma/client";
import {
  buildIdempotencyKey,
  type DreamAiStatus,
  DreamStatus,
  JobStatus,
  JobType,
} from "../../../../../packages/shared/src/index";
import { PrismaService } from "../../prisma/prisma.service";
import type {
  CreateDreamInput,
  DreamsRepositoryPort,
  GenerationOptions,
  StoredDream,
  StoredKeyframeGroup,
  StoredVideoDraft,
  StoredVideoEventInput,
} from "./dreams.types";
import { generateDreamKeyframe, generateDreamKeyframes, type DreamKeyframeGenerationResult } from "./dream-keyframes.generator";
import { generateDreamText, type DreamTextGenerationResult } from "./dream-text.generator";

export const DREAMS_REPOSITORY = Symbol("DREAMS_REPOSITORY");

@Injectable()
export class PrismaDreamsRepository implements DreamsRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateDreamInput): Promise<StoredDream> {
    const finalInputText = input.text?.trim() || null;
    const generationResult = await generateDreamText(finalInputText, {
      forceMock: input.generationMode === "fast_demo",
    });
    const generatedText = generationResult.text;
    const status = input.inputType === "audio" ? DreamStatus.Draft : DreamStatus.RecordReady;

    const dream = await this.prisma.$transaction(async (tx) => {
      const created = await tx.dreamRecord.create({
        data: {
          clientRecordId: input.clientRecordId,
          title: generatedText?.title,
          editedTranscript: finalInputText,
          finalInputText,
          summary: generatedText?.summary,
          fullNarrative: generatedText?.fullNarrative ?? finalInputText,
          analysisText: generatedText?.analysisText,
          coverImagePrompt: generatedText ? JSON.stringify(generatedText.keyframeStoryboard) : null,
          emotionTags: generatedText?.emotionTags ?? [],
          sceneTags: generatedText?.sceneTags ?? [],
          symbolTags: generatedText?.symbolTags ?? [],
          status,
        },
      });

      await tx.dreamEvent.create({
        data: {
          dreamRecordId: created.id,
          eventType: "record_created",
          eventPayloadJson: {
            clientRecordId: input.clientRecordId ?? null,
            inputType: input.inputType,
            timezone: input.timezone ?? null,
            hasText: Boolean(finalInputText),
          },
        },
      });
      if (generatedText) {
        const textGenerationEvent = this.textGenerationEventData(generationResult, "prisma");
        await tx.dreamEvent.create({
          data: {
            dreamRecordId: created.id,
            eventType: textGenerationEvent.eventType,
            eventPayloadJson: textGenerationEvent.payload as Prisma.InputJsonValue,
          },
        });
      }

      return created;
    });

    return this.toStoredDream(dream);
  }

  async findAll(limit = 20): Promise<StoredDream[]> {
    const take = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 20;
    const dreams = await this.prisma.dreamRecord.findMany({
      where: {
        deletedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
      take,
    });

    return dreams.map((dream) => this.toStoredDream(dream));
  }

  async findOne(dreamId: string): Promise<StoredDream | null> {
    const dream = await this.prisma.dreamRecord.findFirst({
      where: {
        id: dreamId,
        deletedAt: null,
      },
    });

    return dream ? this.toStoredDream(dream) : null;
  }

  async getAiStatus(dreamRecordId: string): Promise<DreamAiStatus> {
    const [latestTextEvent, latestKeyframeEvent, latestVideoEvent] = await Promise.all([
      this.prisma.dreamEvent.findFirst({
        where: {
          dreamRecordId,
          eventType: {
            in: [
              "real_text_generated",
              "real_storyboard_generated_fallback_mock_text",
              "real_text_generation_failed_fallback_mock",
              "mock_text_generated",
              "mock_text_regenerated",
            ],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      this.prisma.dreamEvent.findFirst({
        where: {
          dreamRecordId,
          eventType: {
            in: [
              "real_keyframes_generated",
              "real_keyframes_generation_failed_fallback_mock",
              "mock_keyframes_generated",
            ],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      this.prisma.dreamEvent.findFirst({
        where: {
          dreamRecordId,
          eventType: {
            in: [
              "real_video_generated",
              "real_video_generation_skipped_or_failed_fallback_mock",
              "mock_video_generated",
            ],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
    ]);

    return {
      text: this.toTextGenerationStatus(latestTextEvent),
      keyframes: this.toKeyframeGenerationStatus(latestKeyframeEvent),
      video: this.toVideoGenerationStatus(latestVideoEvent),
    };
  }

  async updateTextAndStatus(
    dreamId: string,
    editedTranscript: string | undefined,
    status: DreamStatus,
  ): Promise<StoredDream | null> {
    const existing = await this.findOne(dreamId);
    if (!existing) {
      return null;
    }

    const finalInputText = editedTranscript?.trim() || existing.editedTranscript;
    const generationResult = await generateDreamText(finalInputText);
    const generatedText = generationResult.text;
    const dream = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.dreamRecord.update({
        where: { id: dreamId },
        data: {
          title: generatedText?.title,
          editedTranscript: finalInputText,
          finalInputText,
          summary: generatedText?.summary,
          fullNarrative: generatedText?.fullNarrative ?? finalInputText,
          analysisText: generatedText?.analysisText,
          coverImagePrompt: generatedText ? JSON.stringify(generatedText.keyframeStoryboard) : null,
          emotionTags: generatedText?.emotionTags ?? [],
          sceneTags: generatedText?.sceneTags ?? [],
          symbolTags: generatedText?.symbolTags ?? [],
          status: generatedText ? DreamStatus.RecordReady : status,
          generationVersion: {
            increment: editedTranscript ? 1 : 0,
          },
        },
      });

      const textGenerationEvent = generatedText
        ? this.textGenerationEventData(generationResult, "prisma")
        : {
            eventType: editedTranscript ? "mock_text_regenerated" : "status_updated",
            payload: {
              status: generatedText ? DreamStatus.RecordReady : status,
              hasEditedTranscript: Boolean(editedTranscript),
            },
          };
      await tx.dreamEvent.create({
        data: {
          dreamRecordId: dreamId,
          eventType: textGenerationEvent.eventType,
          eventPayloadJson: textGenerationEvent.payload as Prisma.InputJsonValue,
        },
      });

      return updated;
    });

    return this.toStoredDream(dream);
  }

  async updateStatus(
    dreamId: string,
    status: DreamStatus,
    eventType = "status_updated",
    eventPayload: Record<string, unknown> = {},
  ): Promise<StoredDream | null> {
    const existing = await this.findOne(dreamId);
    if (!existing) {
      return null;
    }

    const dream = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.dreamRecord.update({
        where: { id: dreamId },
        data: {
          status,
          deletedAt: status === DreamStatus.Deleted ? new Date() : undefined,
        },
      });

      await tx.dreamEvent.create({
        data: {
          dreamRecordId: dreamId,
          eventType,
          eventPayloadJson: {
            status,
            ...eventPayload,
          },
        },
      });

      return updated;
    });

    return this.toStoredDream(dream);
  }

  async createQueuedJob(dreamRecordId: string, jobType: JobType) {
    const dream = await this.findOne(dreamRecordId);
    if (!dream) {
      return null;
    }

    const version = await this.prisma.dreamJob.count({
      where: {
        dreamRecordId,
        jobType,
      },
    });

    const job = await this.prisma.dreamJob.create({
      data: {
        dreamRecordId,
        jobType,
        status: JobStatus.Queued,
        attempt: 0,
        maxAttempts: 1,
        idempotencyKey: buildIdempotencyKey({
          dreamRecordId,
          jobType,
          generationVersion: dream.generationVersion,
          target: "main",
          version: version + 1,
        }),
        inputJson: {},
      },
    });

    return this.toJobSummary(job);
  }

  async findActiveJobs(dreamRecordId: string) {
    const jobs = await this.prisma.dreamJob.findMany({
      where: {
        dreamRecordId,
        status: {
          in: [JobStatus.Queued, JobStatus.Running, JobStatus.Retrying],
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return jobs.map((job) => this.toJobSummary(job));
  }

  async createKeyframes(dream: StoredDream, options: GenerationOptions = {}) {
    const existingGroups = await this.findKeyframeGroups(dream.id);
    const existingFrames = existingGroups.flatMap((group) => group.frames);
    if (existingFrames.length) {
      return existingFrames;
    }

    const generationResult = await generateDreamKeyframes(dream, options);
    const frames = await this.prisma.$transaction(async (tx) => {
      const createdFrames = await Promise.all(
        generationResult.frames.map((draft) =>
          tx.dreamKeyframe.create({
            data: {
              dreamRecordId: dream.id,
              frameType: draft.frameType,
              version: draft.version,
              imageUrl: draft.imageUrl,
              prompt: draft.prompt,
              caption: draft.caption,
              visualNotes: draft.visualNotes,
              status: draft.status,
              isSelected: draft.isSelected,
              provider: draft.provider,
              modelName: draft.modelName,
            },
          }),
        ),
      );

      const keyframeGenerationEvent = this.keyframeGenerationEventData(generationResult, "prisma");
      await tx.dreamEvent.create({
        data: {
          dreamRecordId: dream.id,
          eventType: keyframeGenerationEvent.eventType,
          eventPayloadJson: keyframeGenerationEvent.payload as Prisma.InputJsonValue,
        },
      });

      return createdFrames;
    });

    return frames.map((frame) => this.toKeyframeSummary(frame));
  }

  async regenerateKeyframe(dream: StoredDream, frameType: string, options: GenerationOptions = {}) {
    const existingCount = await this.prisma.dreamKeyframe.count({
      where: {
        dreamRecordId: dream.id,
        frameType,
      },
    });
    const latestFrame = await this.prisma.dreamKeyframe.findFirst({
      where: {
        dreamRecordId: dream.id,
        frameType,
      },
      orderBy: {
        version: "desc",
      },
    });
    const nextVersion = (latestFrame?.version ?? existingCount) + 1;
    const generationResult = await generateDreamKeyframe(dream, frameType, nextVersion, options);
    const draft = generationResult.frames[0];
    if (!draft) {
      return null;
    }

    const frame = await this.prisma.$transaction(async (tx) => {
      const created = await tx.dreamKeyframe.create({
        data: {
          dreamRecordId: dream.id,
          frameType: draft.frameType,
          version: draft.version,
          imageUrl: draft.imageUrl,
          prompt: draft.prompt,
          caption: draft.caption,
          visualNotes: draft.visualNotes,
          status: draft.status,
          isSelected: false,
          provider: draft.provider,
          modelName: draft.modelName,
        },
      });

      const keyframeGenerationEvent = this.keyframeGenerationEventData(generationResult, "prisma", {
        action: "regenerate",
        frameType,
        version: nextVersion,
        keyframeId: created.id,
      });
      await tx.dreamEvent.create({
        data: {
          dreamRecordId: dream.id,
          eventType: keyframeGenerationEvent.eventType,
          eventPayloadJson: keyframeGenerationEvent.payload as Prisma.InputJsonValue,
        },
      });

      return created;
    });

    return this.toKeyframeSummary(frame);
  }

  async findKeyframeGroups(dreamRecordId: string): Promise<StoredKeyframeGroup[]> {
    const frames = await this.prisma.dreamKeyframe.findMany({
      where: {
        dreamRecordId,
      },
      orderBy: [{ frameType: "asc" }, { version: "desc" }],
    });

    const summaries = frames.map((frame) => this.toKeyframeSummary(frame));
    return ["start", "middle", "end"]
      .map((frameType) => ({
        frameType,
        frames: summaries.filter((frame) => frame.frameType === frameType),
      }))
      .filter((group) => group.frames.length > 0);
  }

  async selectKeyframe(dreamRecordId: string, keyframeId: string) {
    const targetFrame = await this.prisma.dreamKeyframe.findFirst({
      where: {
        id: keyframeId,
        dreamRecordId,
      },
    });
    if (!targetFrame) {
      return null;
    }

    const selectedFrame = await this.prisma.$transaction(async (tx) => {
      await tx.dreamKeyframe.updateMany({
        where: {
          dreamRecordId,
          frameType: targetFrame.frameType,
        },
        data: {
          isSelected: false,
          selectedAt: null,
        },
      });

      const updated = await tx.dreamKeyframe.update({
        where: {
          id: targetFrame.id,
        },
        data: {
          isSelected: true,
          selectedAt: new Date(),
        },
      });

      await tx.dreamEvent.create({
        data: {
          dreamRecordId,
          eventType: "keyframe_selected",
          eventPayloadJson: {
            keyframeId,
            frameType: targetFrame.frameType,
          },
        },
      });

      return updated;
    });

    return this.toKeyframeSummary(selectedFrame);
  }

  async findSelectedKeyframes(dreamRecordId: string) {
    const keyframes = await this.prisma.dreamKeyframe.findMany({
      where: {
        dreamRecordId,
        isSelected: true,
      },
      orderBy: [{ frameType: "asc" }, { version: "desc" }],
    });

    return keyframes.map((keyframe) => this.toKeyframeSummary(keyframe));
  }

  async createVideo(dream: StoredDream, draft: StoredVideoDraft, event: StoredVideoEventInput) {
    const video = await this.prisma.$transaction(async (tx) => {
      const created = await tx.dreamVideo.create({
        data: {
          dreamRecordId: dream.id,
          status: draft.status,
          videoUrl: draft.videoUrl,
          thumbnailUrl: draft.thumbnailUrl,
          provider: draft.provider,
          modelName: draft.modelName,
          durationSeconds: draft.durationSeconds,
          aspectRatio: draft.aspectRatio,
          resolution: draft.resolution,
          prompt: draft.prompt,
          selectedKeyframeIds: draft.selectedKeyframeIds,
          providerGenerationId: draft.providerGenerationId,
          errorMessage: draft.errorMessage,
          generationParamsJson: {
            mode: draft.provider,
          },
        },
      });

      await tx.dreamEvent.create({
        data: {
          dreamRecordId: dream.id,
          eventType: event.eventType,
          eventPayloadJson: {
            ...event.payload,
            videoId: created.id,
          } as Prisma.InputJsonValue,
        },
      });

      return created;
    });

    return this.toVideoSummary(video);
  }

  async latestVideo(dreamRecordId: string) {
    const video = await this.prisma.dreamVideo.findFirst({
      where: {
        dreamRecordId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return video ? this.toVideoSummary(video) : null;
  }

  private toStoredDream(dream: DreamRecord): StoredDream {
    return {
      id: dream.id,
      title: dream.title,
      summary: dream.summary,
      coverImageUrl: dream.coverImageUrl,
      coverThumbnailUrl: dream.coverThumbnailUrl,
      rawTranscript: dream.rawTranscript,
      editedTranscript: dream.editedTranscript,
      fullNarrative: dream.fullNarrative,
      analysisText: dream.analysisText,
      keyframeStoryboardJson: dream.coverImagePrompt,
      emotionTags: dream.emotionTags,
      sceneTags: dream.sceneTags,
      symbolTags: dream.symbolTags,
      status: dream.status as DreamStatus,
      lastErrorMessage: dream.lastErrorMessage,
      generationVersion: dream.generationVersion,
      createdAt: dream.createdAt.toISOString(),
      updatedAt: dream.updatedAt.toISOString(),
      deletedAt: dream.deletedAt?.toISOString() ?? null,
    };
  }

  private textGenerationEventData(
    result: DreamTextGenerationResult,
    store: "file" | "prisma",
  ): { eventType: string; payload: Record<string, unknown> } {
    if (result.source === "real") {
      return {
        eventType: "real_text_generated",
        payload: {
          provider: result.provider,
          modelName: result.modelName,
          store,
        },
      };
    }

    if (result.source === "partial") {
      return {
        eventType: "real_storyboard_generated_fallback_mock_text",
        payload: {
          provider: result.provider,
          modelName: result.modelName,
          reason: result.fallbackReason ? this.safeReason(result.fallbackReason) : null,
          store,
        },
      };
    }

    if (result.modelName && result.fallbackReason) {
      return {
        eventType: "real_text_generation_failed_fallback_mock",
        payload: {
          provider: result.provider,
          modelName: result.modelName,
          reason: this.safeReason(result.fallbackReason),
          store,
        },
      };
    }

    return {
      eventType: "mock_text_generated",
      payload: {
        provider: result.provider,
        reason: result.fallbackReason,
        store,
      },
    };
  }

  private keyframeGenerationEventData(
    result: DreamKeyframeGenerationResult,
    store: "file" | "prisma",
    extraPayload: Record<string, unknown> = {},
  ): { eventType: string; payload: Record<string, unknown> } {
    if (result.source === "real" || result.source === "mixed") {
      return {
        eventType: "real_keyframes_generated",
        payload: {
          provider: result.provider,
          count: result.frames.length,
          frameTypes: result.frames.map((frame) => frame.frameType),
          modelName: result.modelName,
          store,
          mode: result.source,
          fallbackReason: result.fallbackReason,
          ...extraPayload,
        },
      };
    }

    if (result.modelName && result.fallbackReason) {
      return {
        eventType: "real_keyframes_generation_failed_fallback_mock",
        payload: {
          provider: result.provider,
          modelName: result.modelName,
          reason: this.safeReason(result.fallbackReason),
          store,
          ...extraPayload,
        },
      };
    }

    return {
      eventType: "mock_keyframes_generated",
      payload: {
        provider: result.provider,
        count: result.frames.length,
        frameTypes: result.frames.map((frame) => frame.frameType),
        reason: result.fallbackReason,
        store,
        ...extraPayload,
      },
    };
  }

  private toTextGenerationStatus(event: DreamEvent | null): DreamAiStatus["text"] {
    if (!event) {
      return {
        source: "none",
        provider: null,
        modelName: null,
        fallbackReason: null,
        eventType: null,
        updatedAt: null,
      };
    }

    const payload = this.readEventPayload(event);
    if (event.eventType === "real_text_generated") {
      return {
        source: "real",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: null,
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    if (event.eventType === "real_storyboard_generated_fallback_mock_text") {
      return {
        source: "partial",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    if (event.eventType === "real_text_generation_failed_fallback_mock") {
      return {
        source: "mock",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    return {
      source: "mock",
      provider: this.readString(payload.provider),
      modelName: this.readString(payload.modelName),
      fallbackReason: this.readString(payload.reason),
      eventType: event.eventType,
      updatedAt: event.createdAt.toISOString(),
    };
  }

  private toKeyframeGenerationStatus(event: DreamEvent | null): DreamAiStatus["keyframes"] {
    if (!event) {
      return {
        source: "none",
        provider: null,
        modelName: null,
        fallbackReason: null,
        eventType: null,
        updatedAt: null,
      };
    }

    const payload = this.readEventPayload(event);
    if (event.eventType === "real_keyframes_generated") {
      return {
        source: payload.mode === "mixed" ? "mixed" : "real",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.fallbackReason),
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    if (event.eventType === "real_keyframes_generation_failed_fallback_mock") {
      return {
        source: "mock",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    return {
      source: "mock",
      provider: this.readString(payload.provider),
      modelName: this.readString(payload.modelName),
      fallbackReason: this.readString(payload.reason),
      eventType: event.eventType,
      updatedAt: event.createdAt.toISOString(),
    };
  }

  private toVideoGenerationStatus(event: DreamEvent | null): DreamAiStatus["video"] {
    if (!event) {
      return {
        source: "none",
        provider: null,
        modelName: null,
        fallbackReason: null,
        eventType: null,
        updatedAt: null,
      };
    }

    const payload = this.readEventPayload(event);
    if (event.eventType === "real_video_generated") {
      return {
        source: "real",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: null,
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    if (event.eventType === "real_video_generation_skipped_or_failed_fallback_mock") {
      return {
        source: "mock",
        provider: this.readString(payload.provider),
        modelName: this.readString(payload.modelName),
        fallbackReason: this.readString(payload.reason),
        eventType: event.eventType,
        updatedAt: event.createdAt.toISOString(),
      };
    }

    return {
      source: "mock",
      provider: this.readString(payload.provider) ?? "mock",
      modelName: this.readString(payload.modelName),
      fallbackReason: this.readString(payload.reason),
      eventType: event.eventType,
      updatedAt: event.createdAt.toISOString(),
    };
  }

  private readEventPayload(event: DreamEvent): Record<string, unknown> {
    const payload = event.eventPayloadJson;
    return payload && typeof payload === "object" && !Array.isArray(payload) ? payload as Record<string, unknown> : {};
  }

  private readString(value: unknown): string | null {
    return typeof value === "string" && value.trim() ? value : null;
  }

  private safeReason(reason: string): string {
    return reason.length > 240 ? `${reason.slice(0, 240)}...` : reason;
  }

  private toJobSummary(job: DreamJob) {
    return {
      id: job.id,
      jobType: job.jobType as JobType,
      status: job.status as JobStatus,
      attempt: job.attempt,
      errorMessage: job.errorMessage,
    };
  }

  private toKeyframeSummary(keyframe: DreamKeyframe) {
    return {
      id: keyframe.id,
      frameType: keyframe.frameType,
      version: keyframe.version,
      imageUrl: keyframe.imageUrl,
      caption: keyframe.caption,
      visualNotes: keyframe.visualNotes,
      prompt: keyframe.prompt,
      isSelected: keyframe.isSelected,
      status: keyframe.status,
      provider: keyframe.provider,
      modelName: keyframe.modelName,
    };
  }

  private toVideoSummary(video: DreamVideo) {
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
      providerGenerationId: video.providerGenerationId,
      aspectRatio: video.aspectRatio,
      resolution: video.resolution,
      errorMessage: video.errorMessage,
    };
  }
}
