import { describe, expect, it } from "vitest";
import { mustNotReusePackedBody, planDrainHead } from "./drainPlan";

const info = {
  headBlockNum: 100,
  headBlockId: "a".repeat(64),
  headTimeSec: 1_700_000_000,
  takenAtSec: 1_700_000_000,
};

describe("drainPlan", () => {
  it("requires confirm and mayPush; refuses fee batch", () => {
    expect(
      planDrainHead({
        userConfirmed: false,
        originMayPush: true,
        info,
        nowSec: 1_700_000_005,
        feeBearing: true,
      }).ok
    ).toBe(false);

    expect(
      planDrainHead({
        userConfirmed: true,
        originMayPush: false,
        info,
        nowSec: 1_700_000_005,
        feeBearing: false,
      }).ok
    ).toBe(false);

    expect(
      planDrainHead({
        userConfirmed: true,
        originMayPush: true,
        info,
        nowSec: 1_700_000_005,
        feeBearing: true,
        batchSize: 5,
      }).ok
    ).toBe(false);

    const ok = planDrainHead({
      userConfirmed: true,
      originMayPush: true,
      info,
      nowSec: 1_700_000_005,
      feeBearing: true,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.batchSize).toBe(1);
      expect(ok.mustRefreshTapos).toBe(true);
      expect(ok.executed).toBe(false);
    }

    expect(mustNotReusePackedBody()).toBe(true);
  });
});
