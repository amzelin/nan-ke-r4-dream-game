import { JobType } from "../../../../../packages/shared/src/index";

export const coverImageProcessor = {
  jobType: JobType.CoverImageGeneration,
  async process() {
    return { imageUrl: null };
  },
};
