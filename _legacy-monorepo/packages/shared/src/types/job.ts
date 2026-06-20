import type { JobStatus } from "../enums/job-status.js";
import type { JobType } from "../enums/job-type.js";

export interface DreamJobSummary {
  id: string;
  jobType: JobType;
  status: JobStatus;
  attempt: number;
  errorMessage?: string | null;
}
