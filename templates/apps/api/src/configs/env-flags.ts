/**
 * Flags de ambiente que só fazem sentido fora de produção. Em NODE_ENV=production
 * elas são ignoradas, mesmo que alguém as deixe ligadas por engano.
 */
type Env = Record<string, string | undefined>;

const isProduction = (env: Env) => env.NODE_ENV === "production";

/** THROTTLE_DISABLED=true só vale fora de produção. */
export function isThrottleDisabled(env: Env = process.env): boolean {
  return env.THROTTLE_DISABLED === "true" && !isProduction(env);
}

/** SEED_ENABLED=true só vale fora de produção. */
export function isSeedEnabled(env: Env = process.env): boolean {
  return env.SEED_ENABLED === "true" && !isProduction(env);
}
