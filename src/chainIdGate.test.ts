import { describe, expect, it } from "vitest";
import {
  MAX_HEAD_AGE_SEC,
  WAX_MAINNET_CHAIN_ID,
  planOriginMayPush,
  wrongChainMustNotPack,
} from "./chainIdGate";

describe("chainIdGate", () => {
  it("allows a fresh correct chain and refuses wrong or stale", () => {
    expect(WAX_MAINNET_CHAIN_ID).toBe(
      "1064487b3cd1a897ce03ae5b6a865651747e2e152090f99c1d19d44e01aea5a4"
    );

    const ok = planOriginMayPush({
      chainId: WAX_MAINNET_CHAIN_ID,
      headAgeSec: 10,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.originMayPush).toBe(true);
      expect(ok.executed).toBe(false);
    }

    expect(
      planOriginMayPush({
        chainId: "00".repeat(32),
        headAgeSec: 1,
      }).originMayPush
    ).toBe(false);

    expect(
      planOriginMayPush({
        chainId: WAX_MAINNET_CHAIN_ID,
        headAgeSec: MAX_HEAD_AGE_SEC + 1,
      }).originMayPush
    ).toBe(false);

    expect(
      planOriginMayPush({
        chainId: WAX_MAINNET_CHAIN_ID,
        headAgeSec: 1,
        inCooldown: true,
      }).originMayPush
    ).toBe(false);

    expect(wrongChainMustNotPack()).toBe(true);
  });
});
