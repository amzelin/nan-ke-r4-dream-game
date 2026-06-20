import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { CreateDreamDto } from "./dto/create-dream.dto";
import { UpdateDreamDto } from "./dto/update-dream.dto";
import { DreamsService } from "./dreams.service";

@Controller("dreams")
export class DreamsController {
  constructor(@Inject(DreamsService) private readonly dreamsService: DreamsService) {}

  @Post()
  create(@Body() dto: CreateDreamDto) {
    return this.dreamsService.create(dto);
  }

  @Post("quick-flow")
  createQuickFlow(@Body() dto: CreateDreamDto) {
    return this.dreamsService.createQuickFlow(dto);
  }

  @Get()
  findAll(@Query("limit") limit?: string) {
    return this.dreamsService.findAll({ limit: limit ? Number(limit) : undefined });
  }

  @Get(":dreamId")
  findOne(@Param("dreamId") dreamId: string) {
    return this.dreamsService.findOne(dreamId);
  }

  @Get(":dreamId/status")
  status(@Param("dreamId") dreamId: string) {
    return this.dreamsService.getStatus(dreamId);
  }

  @Patch(":dreamId")
  update(@Param("dreamId") dreamId: string, @Body() dto: UpdateDreamDto) {
    return this.dreamsService.update(dreamId, dto);
  }

  @Post(":dreamId/audio")
  attachAudio(@Param("dreamId") dreamId: string) {
    return this.dreamsService.attachAudio(dreamId);
  }

  @Post(":dreamId/cover/regenerate")
  regenerateCover(@Param("dreamId") dreamId: string) {
    return this.dreamsService.regenerateCover(dreamId);
  }

  @Post(":dreamId/keyframes")
  requestKeyframes(@Param("dreamId") dreamId: string) {
    return this.dreamsService.requestKeyframes(dreamId);
  }

  @Get(":dreamId/keyframes")
  getKeyframes(@Param("dreamId") dreamId: string) {
    return this.dreamsService.getKeyframes(dreamId);
  }

  @Post(":dreamId/keyframes/:frameType/regenerate")
  regenerateKeyframe(@Param("dreamId") dreamId: string, @Param("frameType") frameType: string) {
    return this.dreamsService.regenerateKeyframe(dreamId, frameType);
  }

  @Post(":dreamId/keyframes/:keyframeId/select")
  selectKeyframe(@Param("dreamId") dreamId: string, @Param("keyframeId") keyframeId: string) {
    return this.dreamsService.selectKeyframe(dreamId, keyframeId);
  }

  @Post(":dreamId/videos")
  requestVideo(@Param("dreamId") dreamId: string) {
    return this.dreamsService.requestVideo(dreamId);
  }

  @Post(":dreamId/quick-flow")
  quickFlow(@Param("dreamId") dreamId: string) {
    return this.dreamsService.quickFlow(dreamId);
  }

  @Get(":dreamId/videos/latest")
  latestVideo(@Param("dreamId") dreamId: string) {
    return this.dreamsService.latestVideo(dreamId);
  }

  @Delete(":dreamId")
  remove(@Param("dreamId") dreamId: string) {
    return this.dreamsService.remove(dreamId);
  }
}
