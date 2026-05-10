import { JobType } from "../../../../../packages/shared/src/index";

export const dreamStructuringProcessor = {
  jobType: JobType.DreamStructuring,
  async process(input: { text: string }) {
    return { inputText: input.text };
  },
};
