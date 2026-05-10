import { JobType } from "../../../../../packages/shared/src/index";

export const keyframeImageProcessor = {
  jobType: JobType.KeyframeImageGeneration,
  async process() {
    return { imageUrl: null };
  },
};
