import { JobType } from "../../../../../packages/shared/src/index";

export const audioTranscriptionProcessor = {
  jobType: JobType.AudioTranscription,
  async process() {
    return { transcript: "" };
  },
};
