import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { ValidationPipe } from "@nestjs/common";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { configService } from "@config/config.service";
import { setupSwagger } from "@config/swagger.config";
import { HttpExceptionFilter } from "@common/filters/http-exception.filter";

/**
 * Builds the configured Nest app without listening. Shared by main.ts (Docker,
 * long-running server) and serverless.ts (Vercel function).
 */
export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Keeps req.rawBody: the webhook signature (ex.: Stripe) is computed over the exact bytes.
    rawBody: true,
  });

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  return configureApp(app);
}

/**
 * Prefix, CORS, body limits, validation, error format and Swagger. Separate from
 * createApp() so the e2e tests configure their app exactly like production.
 */
export function configureApp(app: NestExpressApplication): NestExpressApplication {
  app.setGlobalPrefix("api");

  // Sem X-Powered-By; helmet adiciona nosniff, X-Frame-Options e Referrer-Policy.
  // CSP desligada: a API só devolve JSON (e o Swagger, que precisa de scripts inline).
  // Não mexe no body: rawBody do webhook e CORS seguem como antes.
  app.disable("x-powered-by");
  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: { action: "deny" },
      referrerPolicy: { policy: "no-referrer" },
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // CORS_ORIGINS="https://site.com,https://painel.com". Empty = any origin (dev).
  const origins = (configService.get<string>("CORS_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
  app.enableCors(origins.length ? { origin: origins, credentials: true } : undefined);

  // Limite de corpo: se houver anexos base64, mantenha acima do limite individual do DTO.
  // useBodyParser (not app.use(json())) so rawBody keeps working.
  app.useBodyParser("json", { limit: "20mb" });
  app.useBodyParser("urlencoded", { extended: true, limit: "20mb" });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
      validationError: { target: false, value: false },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  setupSwagger(app);
  return app;
}
