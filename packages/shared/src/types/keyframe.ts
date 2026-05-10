import type { KeyframeType } from "../enums/keyframe-type.js";

export interface DreamKeyframeSummary {
  id: string;
  frameType: KeyframeType;
  version: number;
  imageUrl?: string | null;
  caption?: string | null;
  visualNotes?: string | null;
  prompt?: string | null;
  isSelected: boolean;
  status: string;
  provider?: string | null;
  modelName?: string | null;
}
