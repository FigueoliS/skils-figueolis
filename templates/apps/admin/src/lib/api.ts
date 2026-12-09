import "server-only";
import type { AdminUser, Paginated } from "@{{SIGLA}}/shared";
import { getSession } from "./session";

const BASE_URL = process.env.API_INTERNAL_URL ?? "http://localhost:3333/api";
const API_KEY = process.env.API_KEY ?? "";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(API_KEY ? { "X-Api-Key": API_KEY } : {}),
    ...((init.headers as Record<string, string>) ?? {}),
  };

  if (authenticated) {
    const session = await getSession();
    if (!session) throw new ApiError("Sessão expirada", 401);
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("API indisponível", 503);
  }

  const text = await response.text();
  let body: any = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new ApiError(
      body?.message ??
        (response.status === 404 ? "Recurso não encontrado" : "Erro na requisição"),
      response.status,
    );
  }

  return body as T;
}

/** Toda chamada à API passa por aqui (server-only: token e API key nunca vão ao browser). */
export const api = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; refreshToken: string; user: AdminUser }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
      false,
    ),

  forgotPassword: (email: string) =>
    request<{ ok: true }>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }, false),

  resetPassword: (token: string, password: string) =>
    request<{ ok: true; email: string }>(
      "/auth/reset-password",
      { method: "POST", body: JSON.stringify({ token, password }) },
      false,
    ),

  listUsers: (page = 1) => request<Paginated<AdminUser>>(`/admin/users?page=${page}`),

  setUserActive: (id: string, active: boolean) =>
    request<AdminUser>(`/admin/users/${id}/active`, { method: "PATCH", body: JSON.stringify({ active }) }),

  // Um método por endpoint do domínio, sempre tipado com os contratos do shared.
};
