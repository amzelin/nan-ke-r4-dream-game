import type { DreamStatus } from "../enums/dream-status.js";

export type DreamGenerationSource = "real" | "partial" | "mixed" | "mock" | "none";

export interface DreamGenerationStatus {
  source: DreamGenerationSource;
  provider?: string | null;
  modelName?: string | null;
  fallbackReason?: string | null;
  eventType?: string | null;
  updatedAt?: string | null;
}

export interface DreamAiStatus {
  text: DreamGenerationStatus;
  keyframes: DreamGenerationStatus;
  video: DreamGenerationStatus;
}

export interface DreamSummary {
  id: string;
  title?: string | null;
  summary?: string | null;
  coverImageUrl?: string | null;
  coverThumbnailUrl?: string | null;
  emotionTags: string[];
  sceneTags: string[];
  status: DreamStatus;
  createdAt: string;
}

export interface DreamDetail extends DreamSummary {
  rawTranscript?: string | null;
  editedTranscript?: string | null;
  fullNarrative?: string | null;
  analysisText?: string | null;
  symbolTags: string[];
}
