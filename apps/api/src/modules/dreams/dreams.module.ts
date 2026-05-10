import { Module } from "@nestjs/common";
import { DreamsController } from "./dreams.controller";
import { FileDreamsRepository } from "./file-dreams.repository";
import { DREAMS_REPOSITORY, PrismaDreamsRepository } from "./dreams.repository";
import { DreamsService } from "./dreams.service";

@Module({
  controllers: [DreamsController],
  providers: [
    DreamsService,
    FileDreamsRepository,
    PrismaDreamsRepository,
    {
      provide: DREAMS_REPOSITORY,
      inject: [FileDreamsRepository, PrismaDreamsRepository],
      useFactory: (fileRepository: FileDreamsRepository, prismaRepository: PrismaDreamsRepository) => {
        return process.env.DATA_STORE === "prisma" ? prismaRepository : fileRepository;
      },
    },
  ],
})
export class DreamsModule {}
