---
name: figueolis-api-nestjs
description: Arquitetura e padrões da API NestJS + MongoDB/Mongoose dos projetos Figueolis's - módulos, aliases, bootstrap, guards globais, cache, validação, Swagger, seed, serverless. Carregue ao criar ou alterar qualquer coisa em apps/api.
---

# API NestJS (apps/api)

Template genérico em `templates/` (repo skils-figueolis; placeholders `{{SLUG}} {{SNAKE}} {{SIGLA}} {{NAME}} {{DB}}`). API em `templates/apps/api` (tsconfig, nest-cli, eslint, jest, `src/{app.module,bootstrap,main,serverless}.ts`, `configs/`, `modules/{common,health}`). Novos módulos: uma pasta em `src/modules` + alias `@modulo/*` no tsconfig e jest.

## Estrutura
```
src/
├── main.ts            # Docker: createApp() + listen(0.0.0.0)
├── serverless.ts      # Vercel: createApp() sem listen; api/index.js o exporta
├── bootstrap.ts       # createApp() e configureApp(): helmet, CORS, pipes (testes e2e usam o mesmo)
├── app.module.ts      # Config, Winston, Mongoose, Cache, Throttler, guards globais
├── configs/           # config.service, env.validation, cache/winston/swagger.config, openapi.cli
├── database/seed/     # seed roda ao subir (SEED_ENABLED) e via `pnpm seed`
├── mocks/
└── modules/<dominio>/
    ├── <dominio>.module.ts
    ├── controllers/   # <x>.public.controller.ts, <x>.admin.controller.ts
    ├── services/
    ├── models/        # classes @Schema (Mongoose + ApiProperty)
    ├── schemas/       # SchemaFactory + índices compostos
    ├── dto/           # class-validator + Swagger
    ├── guards/ decorators/ strategy/ interfaces/
```
Módulos de infraestrutura comuns: `common` (pipes, filters, interfaces), `cache`, `crypto`, `auth`, `access` (papéis/permissões), `admin-user`, `mail` (templates), `health`, `attachment`, `billing`.

## Aliases de path (tsconfig + jest moduleNameMapper, mantenha os dois iguais)
`@config/* → src/configs/*`, `@database/* → src/database/*`, `@mocks/*`, e `@<modulo>/* → src/modules/<modulo>/*` (`@auth`, `@lead`, `@cache`, `@common`, `@crypto`, `@access`, `@admin-user`, `@mail`, `@health`, `@attachment`, `@billing`). Módulo novo ⇒ alias novo nos dois lugares.

## Bootstrap (`configureApp`)
- `rawBody: true` (assinatura de webhook Stripe usa os bytes exatos); body limit 20mb via `app.useBodyParser(...)`, **não** `app.use(json())`.
- Prefixo global `/api`. CORS por `CORS_ORIGINS` (lista separada por vírgula, vazio = qualquer origem em dev) com `credentials: true`.
- `ValidationPipe({ whitelist, transform, forbidNonWhitelisted, enableImplicitConversion, validationError: {target:false,value:false} })`.
- `HttpExceptionFilter` global, formato de erro estável; `setupSwagger(app)` em `/swagger`.
- `main.ts` imprime URLs (swagger, health, cache stats, mailpit) e, no `catch`, um checklist de diagnóstico (Mongo, env, SMTP).

## Guards e decorators globais
- `ApiKeyGuard` global (header `X-Api-Key`, `APP_API_KEY`); `@SkipApiKey()` libera rota.
- `ThrottlerGuard` global; `@Throttle({...})` por rota; `THROTTLE_DISABLED=true` só fora de produção (`skipIf` com `isThrottleDisabled` de `@config/env-flags`; `SEED_ENABLED` segue a mesma regra via `isSeedEnabled`).
- `HttpCacheInterceptor` global (LRU). Rota com dado pessoal decifrado **precisa** de `@NoCache()`; TTL por rota com `@CacheTTL(ms)`.
- Controllers admin: `@UseGuards(JwtAuthGuard, SubscriptionGuard, PermissionsGuard)` + `@RequirePermissions(...)`. `@Public()` pula JWT (rotas do site público, que mantêm `ApiKeyGuard` + `@Throttle`).
- Public controller padrão: `@ApiTags @Public @NoCache @ApiSecurity("app-api-key") @UseGuards(ApiKeyGuard) @Controller("<rota>")`.

## Validação: dois mecanismos, cada um no seu lugar
- **Zod do shared + `ZodValidationPipe`** nos payloads compartilhados com o front (resposta 400 com `{message, errors:[{field,message}]}`).
- **class-validator DTO** quando a classe precisa existir para Swagger (`@ApiProperty`). Contrato do shared continua sendo a verdade.
- Documente todo endpoint: `@ApiOperation(summary+description)`, `@ApiBody`, `@ApiResponse` com exemplos de erro. Tags em `SWAGGER_TAG`.

## MongoDB / Mongoose
- Conexão nomeada (ex.: `InquilinoCerto`, `Registrations`); `MONGODB_URI` usa o **nome do serviço** (`mongodb://db:27017/`), nunca localhost no Docker.
- `autoIndex` só fora de produção. Em produção os índices vêm de `.docker/mongo-init.js`: **índice novo = atualizar schema e mongo-init.js** (e `docker compose down -v` para reaplicar).
- Índices compostos espelham as consultas reais do painel (`ownerId` primeiro: multi-tenant por dono). Unicidade real por índice único (ex.: `ownerId + cpfBlindIndex`, `protocol`).
- Model = classe `@Schema` com `@Prop` + `@ApiProperty`; schema em arquivo separado com `SchemaFactory.createForClass` e `HydratedDocument`.

## Regras de domínio
- Cálculo derivado (score, classificação, alertas) roda **sempre no servidor a cada escrita**; o cliente nunca envia.
- Máquina de estados em constante (`STATUS_TRANSITIONS`) no service **e** repetida no painel: manter em sincronia.
- Anexos: base64 no corpo, magic bytes, SHA-256, limites por arquivo/total/quantidade; sem object storage.
- Exportações: `exceljs` (xlsx) e `pdfkit` (PDF) em services dedicados (`*-export.service.ts`).

## Config e logs
- `configService = new ConfigService()` avulso (winston/cache leem env antes do DI existir).
- `validateEnv` (zod) no `ConfigModule`: hex 64 chars para chaves, mínimo 24 para segredos, falha no boot; em `NODE_ENV=production` rejeita `change-me`, `0123456789abcdef`, `fedcba9876543210`.
- Logs com `nest-winston`; `CACHE_VERBOSE` controla ruído do cache.

## Variáveis de ambiente (API)
`NODE_ENV, ENV_AMB, APP_VERSION, TZ, PORT, URL, MONGODB_URI, MONGODB_DATABASE, CACHE_*, client_id, client_secret, EXPIRES_TOKEN, REFRESH_SECRET, EXPIRES_REFRESH_TOKEN, ENCRYPTION_KEY, BLIND_INDEX_KEY, APP_API_KEY, MAX_ATTACHMENT_*, SMTP_*, MAIL_FROM, MAIL_TO_BACKOFFICE, CORS_ORIGINS, SEED_*, STRIPE_*, THROTTLE_DISABLED, ADMIN_PUBLIC_URL, WEB_PUBLIC_URL, CRON_SECRET`. Gerar chaves: `openssl rand -hex 32`.

## Scripts do package.json da API
`build: nest build`, `start:dev: nest start --watch`, `start:debug` (9229), `start:prod: node dist/main`, `lint` (com `--fix`), `lint:ci` (`--max-warnings=0`), `typecheck`, `seed`, `openapi`, `test`, `test:unit|int|e2e|cov`.

## Checklist de módulo novo
1. Pasta em `modules/<x>` com module/controllers/services/models/schemas/dto.
2. Alias em `tsconfig.json` e `jest.config.js`.
3. Importar no `AppModule`; coleção + índices em `mongo-init.js`.
4. Contratos/zod/permissões no `packages/shared` + `pnpm shared:build`.
5. Permissão nova em `shared/permissions.ts` e `@RequirePermissions`.
6. Swagger completo; `@NoCache()` se devolve dado sensível.
7. Testes unit + e2e (ver `figueolis-testes-ci-deploy`).
