import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp } from "./bootstrap";

type Handler = (req: IncomingMessage, res: ServerResponse) => void;

/**
 * Vercel entry point. The Nest app is built once per warm instance and reused
 * across invocations; a cold start pays the boot (Mongo connect, role/plan seed).
 */
let cached: Promise<Handler> | null = null;

async function getHandler(): Promise<Handler> {
  const app = await createApp();
  await app.init();
  return app.getHttpAdapter().getInstance() as Handler;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  cached ??= getHandler().catch((error) => {
    cached = null; // let the next request retry a failed boot
    throw error;
  });
  const app = await cached;
  app(req, res);
}
