import { Logger } from "@nestjs/common";
import { configService } from "@config/config.service";
import { createApp } from "./bootstrap";

async function bootstrap(): Promise<void> {
  const logger = new Logger("Bootstrap");
  const app = await createApp();

  const port = configService.get<number>("PORT") ?? 3333;
  await app.listen(port, "0.0.0.0");

  const url = await app.getUrl();
  logger.debug(`server on in ${url}`);
  logger.debug(`swagger on in ${url}/api/swagger`);
  logger.debug(`health on in ${url}/health/ready`);
  logger.debug(`mail inbox on in http://localhost:8025`);
}

bootstrap().catch((error: Error) => {
  console.error("\n=== FALHA AO INICIAR A API ===");
  console.error(error?.message ?? error);
  console.error("\nStack:");
  console.error(error?.stack ?? "(sem stack)");
  console.error(
    [
      "",
      "Verifique, nesta ordem:",
      "  1. Mongo de pé e alcançável -> docker compose ps db",
      "     MONGODB_URI deve usar o nome do serviço, não localhost",
      "  2. Variáveis de ambiente -> docker compose exec api env | sort",
      "     ENCRYPTION_KEY e BLIND_INDEX_KEY precisam de 64 chars hex",
      "  3. SMTP alcançável -> docker compose ps mail",
      "",
    ].join("\n"),
  );
  process.exit(1);
});
