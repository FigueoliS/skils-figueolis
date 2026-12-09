import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "./constants";

/** Schemas zod compartilhados: o mesmo contrato valida no form (front) e na API (ZodValidationPipe). */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});
export type LoginDto = z.infer<typeof loginSchema>;

export const passwordSchema = z.string().min(PASSWORD_MIN_LENGTH);
