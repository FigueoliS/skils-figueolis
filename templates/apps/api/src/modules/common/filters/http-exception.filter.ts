import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Request, Response } from "express";

interface IErrorBody {
  statusCode: number;
  path: string;
  timestamp: string;
  message: string;
  errors?: Array<{ field: string; message: string }>;
  /** Machine-readable reason ("SUBSCRIPTION_REQUIRED"). */
  code?: string;
  /** What is missing, when the reason is something to fill in. */
  missing?: string[];
}

/**
 * Formato unico de erro para toda a API.
 *
 * Trata tambem o codigo 11000 do Mongo, que e violacao de indice unico e chega
 * aqui como erro nativo do driver, nao como HttpException. Sem esse tratamento,
 * um e-mail duplicado devolveria 500 em vez de 409.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger("ExceptionFilter");

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const mongoDuplicate = exception as {
      code?: number;
      keyValue?: Record<string, unknown>;
      keyPattern?: Record<string, unknown>;
      message?: string;
      errmsg?: string;
    };

    if (mongoDuplicate?.code === 11000) {
      // keyValue/keyPattern come from MongoDB; some drivers and compatible
      // servers only say it in the text ("index: emailBlindIndex_1 dup key").
      const text = `${mongoDuplicate.errmsg ?? ""} ${mongoDuplicate.message ?? ""}`;
      const field =
        Object.keys(mongoDuplicate.keyValue ?? {})[0] ??
        Object.keys(mongoDuplicate.keyPattern ?? {})[0] ??
        /index:\s*([A-Za-z0-9_.]+?)_-?1\b/.exec(text)?.[1] ??
        /dup key:\s*\{\s*"?([A-Za-z0-9_.]+)"?\s*:/.exec(text)?.[1] ??
        "campo";

      response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        path: request.url,
        timestamp: new Date().toISOString(),
        // O valor do indice unico nunca vai na resposta: blind
        // index (HMAC) tambem seria informacao a mais.
        message: `O valor informado para "${field}" já está em uso`,
      } satisfies IErrorBody);
      return;
    }

    // Um id na URL que não é ObjectId ("/items/abc/status"): o driver lança
    // CastError, que é erro de quem chamou, não nosso.
    if ((exception as { name?: string })?.name === "CastError") {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        path: request.url,
        timestamp: new Date().toISOString(),
        message: "Identificador inválido",
      } satisfies IErrorBody);
      return;
    }

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload =
      exception instanceof HttpException ? exception.getResponse() : null;

    const detail =
      typeof payload === "object" && payload !== null
        ? (payload as Record<string, unknown>)
        : {};

    const body: IErrorBody = {
      statusCode: status,
      path: request.url,
      timestamp: new Date().toISOString(),
      message:
        typeof payload === "string"
          ? payload
          : ((detail.message as string) ??
            (process.env.NODE_ENV !== "production" && exception instanceof Error
              ? exception.message
              : "Erro interno no servidor")),
      ...(detail.errors ? { errors: detail.errors as IErrorBody["errors"] } : {}),
      ...(typeof detail.code === "string" ? { code: detail.code } : {}),
      ...(Array.isArray(detail.missing) ? { missing: detail.missing as string[] } : {}),
    };

    // 5xx recebe stack trace. 4xx e trafego esperado e fica quieto.
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url}`,
        (exception as Error)?.stack,
      );
    }

    response.status(status).json(body);
  }
}
