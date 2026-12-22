import { describe, expect, it } from "vitest";
import {
  buildGetTransaction,
  mayResubmitSamePack,
  mayTreatAsFinal,
  mustRebuildPack,
  uiPhase,
} from "./pushStatus";

describe("push status", () => {
  it("maps outcomes to UI phases", () => {
    expect(uiPhase({ push: "accepted" })).toBe("submitted");
    expect(uiPhase({ push: "accepted", inclusion: "reversible" })).toBe("in-head");
    expect(uiPhase({ push: "accepted", inclusion: "irreversible" })).toBe("irreversible");
    expect(uiPhase({ push: "duplicate" })).toBe("duplicate-ok");
    expect(uiPhase({ push: "expired" })).toBe("failed-rebuild");

    expect(mayTreatAsFinal("irreversible")).toBe(true);
    expect(mayTreatAsFinal("in-head")).toBe(false);
    expect(mayResubmitSamePack("accepted")).toBe(true);
    expect(mayResubmitSamePack("expired")).toBe(false);
    expect(mustRebuildPack("hard_fail")).toBe(true);

    const req = buildGetTransaction(
      "https://wax.eosusa.io",
      "a".repeat(64),
      "hyperion"
    );
    expect(req.ok).toBe(true);
    if (req.ok) expect(req.request.executed).toBe(false);
  });
});
