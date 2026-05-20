import type {
  DreamAiStatus,
  DreamStatus,
  JobStatus,
  JobType,
} from "../../../../../packages/shared/src/index";

export type KeyframeStoryboardFrameType = "start" | "middle" | "end";

export interface KeyframeStoryboardFrame {
  frameType: KeyframeStoryboardFrameType;
  caption: string;
  visualNotes: string;
  prompt: string;
}

export interface StoredDream {
  id: string;
  title: string | null;
  summary: string | null;
  coverImageUrl: string | null;
  coverThumbnailUrl: string | null;
  rawTranscript: string | null;
  editedTranscript: string | null;
  fullNarrative: string | null;
  analysisText: string | null;
  keyframeStoryboardJson: string | null;
  emotionTags: string[];
  sceneTags: string[];
  symbolTags: string[];
  status: DreamStatus;
  lastErrorMessage: string | null;
  generationVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface StoredJobSummary {
  id: string;
  jobType: JobType;
  status: JobStatus;
  attempt: number;
  errorMessage: string | null;
}

export interface StoredKeyframeSummary {
  id: string;
  frameType: string;
  version: number;
  imageUrl: string | null;
  caption: string | null;
  visualNotes: string | null;
  prompt: string | null;
  isSelected: boolean;
  status: string;
  provider?: string | null;
  modelName?: string | null;
}

export interface StoredKeyframeGroup {
  frameType: string;
  frames: StoredKeyframeSummary[];
}

export interface StoredVideoSummary {
  id: string;
  status: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  provider?: string | null;
  modelName?: string | null;
  prompt?: string | null;
  selectedKeyframeIds?: string[];
  providerGenerationId?: string | null;
  aspectRatio?: string | null;
  resolution?: string | null;
  errorMessage?: string | null;
}

export interface StoredVideoDraft {
  status: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  provider: string;
  modelName: string | null;
  prompt: string;
  selectedKeyframeIds: string[];
  providerGenerationId?: string | null;
  aspectRatio?: string | null;
  resolution?: string | null;
  errorMessage?: string | null;
  videoBytesBase64Encoded?: string | null;
  videoMimeType?: string | null;
}

export interface StoredVideoEventInput {
  eventType: string;
  payload: Record<string, unknown>;
}

export interface GenerationOptions {
  forceMock?: boolean;
}

export interface CreateDreamInput {
  clientRecordId?: string;
  inputType: "text" | "audio";
  text?: string;
  timezone?: string;
  generationMode?: "standard" | "fast_demo";
}

export interface DreamsRepositoryPort {
  create(input: CreateDreamInput): Promise<StoredDream>;
  findAll(limit?: number): Promise<StoredDream[]>;
  findOne(dreamId: string): Promise<StoredDream | null>;
  getAiStatus(dreamRecordId: string): Promise<DreamAiStatus>;
  updateTextAndStatus(
    dreamId: string,
    editedTranscript: string | undefined,
    status: DreamStatus,
  ): Promise<StoredDream | null>;
  updateStatus(
    dreamId: string,
    status: DreamStatus,
    eventType?: string,
    eventPayload?: Record<string, unknown>,
  ): Promise<StoredDream | null>;
  createQueuedJob(dreamRecordId: string, jobType: JobType): Promise<StoredJobSummary | null>;
  findActiveJobs(dreamRecordId: string): Promise<StoredJobSummary[]>;
  createKeyframes(dream: StoredDream, options?: GenerationOptions): Promise<StoredKeyframeSummary[]>;
  regenerateKeyframe(dream: StoredDream, frameType: string, options?: GenerationOptions): Promise<StoredKeyframeSummary | null>;
  findKeyframeGroups(dreamRecordId: string): Promise<StoredKeyframeGroup[]>;
  selectKeyframe(dreamRecordId: string, keyframeId: string): Promise<StoredKeyframeSummary | null>;
  findSelectedKeyframes(dreamRecordId: string): Promise<StoredKeyframeSummary[]>;
  createVideo(dream: StoredDream, draft: StoredVideoDraft, event: StoredVideoEventInput): Promise<StoredVideoSummary>;
  latestVideo(dreamRecordId: string): Promise<StoredVideoSummary | null>;
}
