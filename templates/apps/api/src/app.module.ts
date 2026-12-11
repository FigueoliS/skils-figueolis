import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { ThrottlerModule } from "@nestjs/throttler";
import { WinstonModule } from "nest-winston";
import { isThrottleDisabled } from "@config/env-flags";
import { validateEnv } from "@config/env.validation";
import { configService } from "@config/config.service";
import { winstonConfig } from "@config/winston.config";
import { HealthController } from "@health/health.controller";

/**
 * Composição da API. Módulos de domínio entram aqui (um por pasta em src/modules,
 * cada um com controller/service/schema/dto e alias @modulo/* no tsconfig+jest).
 * Guards globais (APP_GUARD), na ordem: ThrottlerGuard -> ApiKeyGuard -> JwtAuthGuard
 * -> PermissionsGuard; interceptor global: HttpCacheInterceptor.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    WinstonModule.forRoot(winstonConfig),
    // THROTTLE_DISABLED=true só vale fora de produção (ver @config/env-flags).
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      skipIf: () => isThrottleDisabled(process.env),
    }),
    MongooseModule.forRoot(configService.get<string>("MONGODB_URI") ?? "", {
      dbName: configService.get<string>("MONGODB_DATABASE"),
      // índices vivem em .docker/mongo-init.js; autoIndex só fora de produção
      autoIndex: process.env.NODE_ENV !== "production",
    }),
  ],
  controllers: [HealthController],
})
export class AppModule {}
