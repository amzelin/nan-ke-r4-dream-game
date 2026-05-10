import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JobResultHandler } from "./services/orchestration/job-result-handler";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [".env", "../../.env"],
      isGlobal: true,
    }),
  ],
  providers: [JobResultHandler],
})
export class WorkerModule {}
