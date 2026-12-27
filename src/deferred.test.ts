import { describe, expect, it } from "vitest";
import {
  MAX_DELAY_SEC,
  canceldelayCanAbortBeforeExecute,
  deferredIsNotFinal,
  delayOk,
  isSchedule,
  preferExplicitLaterTransaction,
} from "./deferred";

describe("deferred", () => {
  it("treats a schedule as cancellable and not final", () => {
    expect(MAX_DELAY_SEC).toBe(3888000);
    expect(delayOk(0).ok).toBe(true);
    expect(isSchedule(0)).toBe(false);
    expect(isSchedule(60)).toBe(true);
    expect(delayOk(-1).ok).toBe(false);
    expect(delayOk(MAX_DELAY_SEC + 1).ok).toBe(false);
    expect(deferredIsNotFinal()).toBe(true);
    expect(canceldelayCanAbortBeforeExecute()).toBe(true);
    expect(preferExplicitLaterTransaction()).toBe(true);
  });
});
