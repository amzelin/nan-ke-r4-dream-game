import { DreamStatus } from "../enums/dream-status.js";

export function getAvailableActions(status: DreamStatus): string[] {
  switch (status) {
    case DreamStatus.TextReady:
      return ["edit_text", "regenerate_cover"];
    case DreamStatus.RecordReady:
      return ["edit_text", "regenerate_cover", "generate_keyframes"];
    case DreamStatus.AwaitingKeyframeReview:
      return ["regenerate_keyframe", "select_keyframe", "generate_video"];
    case DreamStatus.Completed:
      return ["edit_text", "regenerate_cover", "generate_keyframes", "play_video"];
    case DreamStatus.Failed:
      return ["retry", "edit_text", "delete"];
    default:
      return [];
  }
}
