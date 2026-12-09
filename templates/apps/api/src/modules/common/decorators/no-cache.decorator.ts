import { SetMetadata } from "@nestjs/common";

/** Exclui a rota do HttpCacheInterceptor (cache LRU em memória). */
export const NO_CACHE_KEY = "noCache";
export const NoCache = () => SetMetadata(NO_CACHE_KEY, true);
