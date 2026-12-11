import "reflect-metadata";
import { Controller, Get, Post, Req } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import helmet from "helmet";

@Controller("t")
class TController {
  @Get() ping() {
    return { ok: true };
  }
  @Post() echo(@Req() req: { rawBody?: Buffer }) {
    return { raw: req.rawBody?.toString() };
  }
}

describe("hardening de headers (helmet)", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ controllers: [TController] }).compile();
    app = mod.createNestApplication<NestExpressApplication>({ rawBody: true });
    // Mesma configuração de configureApp (bootstrap.ts).
    app.disable("x-powered-by");
    app.use(
      helmet({
        contentSecurityPolicy: false,
        frameguard: { action: "deny" },
        referrerPolicy: { policy: "no-referrer" },
        crossOriginResourcePolicy: { policy: "cross-origin" },
      }),
    );
    app.enableCors({ origin: ["https://a.com"], credentials: true });
    app.useBodyParser("json", { limit: "20mb" });
    await app.init();
  });
  afterAll(() => app.close());

  it("envia nosniff, frame deny e referrer e esconde X-Powered-By", async () => {
    const res = await request(app.getHttpServer()).get("/t");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["referrer-policy"]).toBe("no-referrer");
  });

  it("mantém CORS com credentials e rawBody", async () => {
    const res = await request(app.getHttpServer())
      .post("/t")
      .set("Origin", "https://a.com")
      .send({ a: 1 });
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
    expect(res.body.raw).toBe('{"a":1}');
  });
});
