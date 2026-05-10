import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class HealthController {
  @Get()
  check() {
    return {
      ok: true,
      service: "dream-recorder-api",
      timestamp: new Date().toISOString(),
    };
  }
}
