import { describe, expect, it } from "vitest";
import {
  DEFAULT_LIMITS,
  headerFields,
  normalizeLimits,
  tightCpuRisk,
  zeroMeansDefault,
  zeroMeansUnlimited,
} from "./trxLimits";

describe("trx limits", () => {
  it("treats zero as default not unlimited", () => {
    expect(zeroMeansDefault(DEFAULT_LIMITS)).toBe(true);
    expect(zeroMeansUnlimited()).toBe(false);
    expect(normalizeLimits({ maxCpuUsageMs: -1 }).ok).toBe(false);
    expect(normalizeLimits({ maxCpuUsageMs: 2_000 }).ok).toBe(true);
    expect(tightCpuRisk(1_000)).toBe("tight");
    expect(headerFields(DEFAULT_LIMITS)).toEqual({
      max_cpu_usage_ms: 0,
      max_net_usage_words: 0,
    });
  });
});
