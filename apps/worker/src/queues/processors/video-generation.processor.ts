import { JobType } from "../../../../../packages/shared/src/index";

export const videoGenerationProcessor = {
  jobType: JobType.VideoGeneration,
  async process() {
    return { videoUrl: null };
  },
};
