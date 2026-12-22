import { describe, expect, it } from "vitest";
import { headIsFinal, inclusion, readView, reversibleDepth, showAsDone } from "./finality";

describe("finality", () => {
  it("keeps an in-head transaction off the success screen", () => {
    const view = readView("1000", "900");
    expect(view.ok).toBe(true);
    if (!view.ok) return;
    expect(reversibleDepth(view.view)).toBe(100n);

    const inHead = inclusion(view.view, "950");
    expect(inHead.ok).toBe(true);
    if (inHead.ok) {
      expect(inHead.status).toBe("reversible");
      expect(showAsDone(inHead.status)).toBe(false);
    }

    const done = inclusion(view.view, "900");
    expect(done.ok).toBe(true);
    if (done.ok) {
      expect(done.status).toBe("irreversible");
      expect(showAsDone(done.status)).toBe(true);
    }

    const ahead = inclusion(view.view, "1001");
    expect(ahead.ok).toBe(true);
    if (ahead.ok) expect(ahead.status).toBe("ahead-of-head");

    const wide = inclusion(view.view, "9007199254740993");
    expect(wide.ok).toBe(true);
    if (wide.ok) expect(wide.status).toBe("ahead-of-head");

    expect(readView("1000", "1001").ok).toBe(false);
    expect(readView("1000", "0").ok).toBe(false);
    expect(headIsFinal()).toBe(false);
  });
});
