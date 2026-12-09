"use server";

import { redirect } from "next/navigation";
import { loginSchema } from "@{{SIGLA}}/shared";
import { api } from "@/lib/api";
import { createSession } from "@/lib/session";

/** Server Action: o token nunca chega ao browser, só o cookie httpOnly assinado. */
export async function loginAction(formData: FormData) {
  const input = loginSchema.parse(Object.fromEntries(formData));
  const result = await api.login(input.email, input.password);
  await createSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, user: result.user });
  redirect("/");
}
