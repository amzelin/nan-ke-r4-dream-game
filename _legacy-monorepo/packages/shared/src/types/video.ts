export interface DreamVideoSummary {
  id: string;
  status: string;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
  provider?: string | null;
  modelName?: string | null;
  prompt?: string | null;
  selectedKeyframeIds?: string[];
  providerGenerationId?: string | null;
  aspectRatio?: string | null;
  resolution?: string | null;
  errorMessage?: string | null;
}
