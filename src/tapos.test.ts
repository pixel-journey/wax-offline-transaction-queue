import { describe, expect, it } from "vitest";
import {
  MAX_LIFETIME_SEC,
  MIN_LIFETIME_SEC,
  canPackLifetime,
  lifetimeSec,
  refBlockNum,
  refBlockPrefix,
  refIsStale,
  refusesFrozenPackedTxInQueue,
} from "./tapos";

describe("tapos", () => {
  it("bounds lifetime and forces a fresh ref at drain", () => {
    const life = lifetimeSec(1_700_000_000, 1_700_000_000 + 120);
    expect(life.ok).toBe(true);
    if (life.ok) {
      expect(life.value).toBe(120);
      expect(canPackLifetime(life.value)).toBe(true);
    }
    expect(lifetimeSec(100, 100).ok).toBe(false);
    expect(canPackLifetime(MIN_LIFETIME_SEC - 1)).toBe(false);
    expect(canPackLifetime(MAX_LIFETIME_SEC + 1)).toBe(false);
    expect(canPackLifetime(MAX_LIFETIME_SEC)).toBe(true);

    const num = refBlockNum(0x1_0005);
    expect(num.ok).toBe(true);
    if (num.ok) expect(num.value).toBe(5);

    const prefix = refBlockPrefix("01020304abcdef0123456789abcdef0123456789abcdef0123456789abcdef01");
    expect(prefix.ok).toBe(true);
    if (prefix.ok) expect(prefix.value).toBe(0x04030201);

    expect(refIsStale(1000, 1061)).toBe(true);
    expect(refIsStale(1000, 1050)).toBe(false);
    expect(refusesFrozenPackedTxInQueue()).toBe(true);
  });
});
