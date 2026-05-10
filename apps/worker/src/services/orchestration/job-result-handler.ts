import { Injectable, Logger } from "@nestjs/common";
import type { JobType } from "../../../../../packages/shared/src/index";

@Injectable()
export class JobResultHandler {
  private readonly logger = new Logger(JobResultHandler.name);

  handleSuccess(jobType: JobType, dreamRecordId: string) {
    this.logger.log(`Job ${jobType} succeeded for dream ${dreamRecordId}`);
  }

  handleFailure(jobType: JobType, dreamRecordId: string, error: unknown) {
    this.logger.error(`Job ${jobType} failed for dream ${dreamRecordId}`, error);
  }
}
