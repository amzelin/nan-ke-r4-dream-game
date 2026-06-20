import type { DreamStatus } from "../enums/dream-status.js";
import type { DreamAiStatus, DreamDetail, DreamSummary } from "./dream.js";
import type { DreamJobSummary } from "./job.js";
import type { DreamKeyframeSummary } from "./keyframe.js";
import type { DreamVideoSummary } from "./video.js";

export interface CreateDreamRequest {
  clientRecordId?: string;
  inputType: "text" | "audio";
  text?: string;
  timezone?: string;
  generationMode?: "standard" | "fast_demo";
}

export interface DreamStatusResponse {
  dreamId: string;
  dreamStatus: DreamStatus;
  displayStatus: string;
  aiStatus: DreamAiStatus;
  activeJobs: DreamJobSummary[];
  latestError?: string | null;
  availableActions: string[];
  assets: {
    coverImageUrl?: string | null;
    videoUrl?: string | null;
  };
}

export interface DreamListResponse {
  items: DreamSummary[];
  nextCursor?: string | null;
}

export interface DreamDetailResponse {
  dream: DreamDetail;
  aiStatus: DreamAiStatus;
  selectedKeyframes: DreamKeyframeSummary[];
  latestVideo?: DreamVideoSummary | null;
  activeJobs: DreamJobSummary[];
  availableActions: string[];
}

export interface DreamKeyframeGroup {
  frameType: string;
  frames: DreamKeyframeSummary[];
}

export interface DreamKeyframeListResponse {
  groups: DreamKeyframeGroup[];
  canGenerateVideo: boolean;
  aiStatus: DreamAiStatus;
}

export interface DreamKeyframeSelectResponse {
  keyframe: DreamKeyframeSummary;
  groups: DreamKeyframeGroup[];
  canGenerateVideo: boolean;
  aiStatus: DreamAiStatus;
}

export interface DreamKeyframeRegenerateResponse {
  dream: {
    id: string;
    status: DreamStatus;
  } | null;
  keyframe: DreamKeyframeSummary;
  groups: DreamKeyframeGroup[];
  canGenerateVideo: boolean;
  aiStatus: DreamAiStatus;
}

export interface DreamVideoRequestResponse {
  dream: {
    id: string;
    status: DreamStatus;
  } | null;
  video: DreamVideoSummary;
  jobs: DreamJobSummary[];
}

export interface DreamLatestVideoResponse {
  video: DreamVideoSummary | null;
}

export interface DreamQuickFlowResponse {
  dream: DreamDetail;
  aiStatus: DreamAiStatus;
  groups: DreamKeyframeGroup[];
  selectedKeyframes: DreamKeyframeSummary[];
  canGenerateVideo: boolean;
  latestVideo: DreamVideoSummary;
  elapsedMs: number;
  mode: "fast_demo";
  jobs: DreamJobSummary[];
}
