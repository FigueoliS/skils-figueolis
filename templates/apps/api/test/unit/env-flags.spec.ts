import { isSeedEnabled, isThrottleDisabled } from "@config/env-flags";

describe("flags de ambiente só para desenvolvimento", () => {
  it("THROTTLE_DISABLED vale fora de produção", () => {
    expect(isThrottleDisabled({ NODE_ENV: "development", THROTTLE_DISABLED: "true" })).toBe(true);
    expect(isThrottleDisabled({ NODE_ENV: "development", THROTTLE_DISABLED: "false" })).toBe(false);
  });
  it("THROTTLE_DISABLED é ignorada em produção", () => {
    expect(isThrottleDisabled({ NODE_ENV: "production", THROTTLE_DISABLED: "true" })).toBe(false);
  });
  it("SEED_ENABLED vale fora de produção", () => {
    expect(isSeedEnabled({ NODE_ENV: "development", SEED_ENABLED: "true" })).toBe(true);
    expect(isSeedEnabled({ SEED_ENABLED: "false" })).toBe(false);
  });
  it("SEED_ENABLED é ignorada em produção", () => {
    expect(isSeedEnabled({ NODE_ENV: "production", SEED_ENABLED: "true" })).toBe(false);
  });
});
