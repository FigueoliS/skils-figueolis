import { Controller, Get } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import type { Connection } from "mongoose";
import { Public } from "@common/decorators/public.decorator";
import { NoCache } from "@common/decorators/no-cache.decorator";

@Controller("health")
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Public()
  @NoCache()
  @Get("ready")
  ready() {
    return { status: this.connection.readyState === 1 ? "ok" : "down" };
  }
}
