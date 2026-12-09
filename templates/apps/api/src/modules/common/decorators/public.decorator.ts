import { SetMetadata } from "@nestjs/common";

/** Rota sem login (continua exigindo X-Api-Key, salvo @SkipApiKey). */
export const IS_PUBLIC_KEY = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
