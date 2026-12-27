import { describe, expect, it } from "vitest";
import { buildDrainHeader, queueHoldsDraftsNotPackedHeaders } from "./drainHeader";

const id =
  "0000000a00000000000000000000000000000000000000000000000000000000";

describe("drainHeader", () => {
  it("builds header from fresh get_info and refuses stale snap", () => {
    const now = 1_700_000_100;
    const ok = buildDrainHeader({
      info: {
        headBlockNum: 0x10005,
        headBlockId: id,
        headTimeSec: now - 2,
        takenAtSec: now - 10,
      },
      nowSec: now,
      lifetimeSec: 120,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.header.ref_block_num).toBe(5);
      expect(ok.header.lifetimeSec).toBe(120);
      expect(ok.header.expirationSec).toBe(now - 2 + 120);
      expect(ok.header.max_cpu_usage_ms).toBe(0);
    }

    expect(
      buildDrainHeader({
        info: {
          headBlockNum: 100,
          headBlockId: id,
          headTimeSec: now - 70,
          takenAtSec: now - 70,
        },
        nowSec: now,
        lifetimeSec: 120,
      }).ok
    ).toBe(false);

    expect(
      buildDrainHeader({
        info: {
          headBlockNum: 100,
          headBlockId: id,
          headTimeSec: now - 2,
          takenAtSec: now - 5,
        },
        nowSec: now,
        lifetimeSec: 29,
      }).ok
    ).toBe(false);

    expect(queueHoldsDraftsNotPackedHeaders()).toBe(true);
  });
});
