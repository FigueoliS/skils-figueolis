import { z } from "zod";

const hexKey = (bytes: number, name: string) =>
  z
    .string()
    .regex(
      new RegExp(`^[0-9a-fA-F]{${bytes * 2}}$`),
      `${name} deve ter ${bytes} bytes em hexadecimal (${bytes * 2} caracteres)`,
    );

const envSchema = z.object({
  MONGODB_URI: z.string().min(1, "MONGODB_URI é obrigatória"),
  client_secret: z
    .string()
    .min(24, "client_secret precisa de ao menos 24 caracteres"),
  REFRESH_SECRET: z
    .string()
    .min(24, "REFRESH_SECRET precisa de ao menos 24 caracteres"),
  ENCRYPTION_KEY: hexKey(32, "ENCRYPTION_KEY"),
  BLIND_INDEX_KEY: hexKey(32, "BLIND_INDEX_KEY"),
  SMTP_HOST: z.string().min(1, "SMTP_HOST é obrigatório"),
  APP_API_KEY: z.string().min(16, "APP_API_KEY é obrigatória"),
});

/**
 * Falha no boot em vez de falhar em produção.
 *
 * Uma ENCRYPTION_KEY errada não gera erro visível: a aplicação sobe e começa a
 * gravar dado cifrado com a chave nova, ilegível para o que já estava no banco.
 * O prejuízo só aparece na primeira leitura, possivelmente dias depois. Por isso
 * a validação acontece antes de qualquer coisa subir.
 */
export function validateEnv(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const result = envSchema.safeParse(raw);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Configuração de ambiente inválida:\n${details}`);
  }

  // Chave de exemplo em produção é erro fatal, não aviso.
  if (raw.NODE_ENV === "production") {
    const placeholders = ["change-me", "0123456789abcdef", "fedcba9876543210"];
    const leaked = [
      "client_secret",
      "REFRESH_SECRET",
      "ENCRYPTION_KEY",
      "BLIND_INDEX_KEY",
      "SESSION_SECRET",
    ].filter((key) =>
      placeholders.some((placeholder) =>
        String(raw[key] ?? "").includes(placeholder),
      ),
    );

    if (leaked.length > 0) {
      throw new Error(
        `Chaves de exemplo detectadas em produção: ${leaked.join(", ")}. ` +
          `Gere novas com: openssl rand -hex 32`,
      );
    }
  }

  return raw;
}
