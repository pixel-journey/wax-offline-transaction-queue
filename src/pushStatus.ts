/**
 * What a UI may conclude after push_transaction / send_transaction.
 * Combined with finality.ts: irreversible is the only "done" for money movement.
 * This file does not call a node.
 *
 * Typical API outcomes (educational labels, not every node string):
 * - accepted: node took the packed tx; not yet a block number you can trust as final
 * - duplicate: same packed tx already known; do not treat as a second spend
 * - soft_fail: executed in a speculative path but would not change state as hoped
 * - hard_fail / expired / unresolvable: must rebuild with fresh TAPOS, not resubmit blindly
 */

import { type Inclusion, showAsDone } from "./finality";

export type PushOutcome =
  | "accepted"
  | "duplicate"
  | "soft_fail"
  | "hard_fail"
  | "expired"
  | "unknown";

export type UiPhase =
  | "submitted"
  | "in-head"
  | "irreversible"
  | "failed-rebuild"
  | "duplicate-ok";

export function uiPhase(input: {
  push: PushOutcome;
  inclusion?: Inclusion;
}): UiPhase {
  if (input.push === "duplicate") return "duplicate-ok";
  if (input.push === "hard_fail" || input.push === "expired" || input.push === "soft_fail") {
    return "failed-rebuild";
  }
  if (input.inclusion && showAsDone(input.inclusion)) return "irreversible";
  if (input.inclusion === "reversible" || input.inclusion === "ahead-of-head") return "in-head";
  if (input.push === "accepted") return "submitted";
  return "submitted";
}

/** Only irreversible may unlock irreversible side effects (credit, ship, burn confirm). */
export function mayTreatAsFinal(phase: UiPhase): boolean {
  return phase === "irreversible" || phase === "duplicate-ok";
}

/**
 * Resubmit the exact same packed bytes only when the node said duplicate
 * (already known) or you are polling. Never resubmit the same pack after hard_fail/expired.
 */
export function mayResubmitSamePack(push: PushOutcome): boolean {
  return push === "accepted" || push === "duplicate" || push === "unknown";
}

export function mustRebuildPack(push: PushOutcome): boolean {
  return push === "hard_fail" || push === "expired" || push === "soft_fail";
}

/** Unsent Hyperion/chain lookup by id — family is caller's choice; id is 64 hex. */
export function buildGetTransaction(
  origin: string,
  id: string,
  family: "hyperion" | "chain" = "hyperion"
): { ok: false; reason: string } | { ok: true; request: { method: "GET" | "POST"; url: string; body?: Record<string, unknown>; executed: false } } {
  if (!/^[0-9a-fA-F]{64}$/.test(id)) {
    return { ok: false, reason: "transaction id must be 64 hex characters" };
  }
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return { ok: false, reason: "origin must be an https URL" };
  }
  if (base.protocol !== "https:" || base.pathname !== "/") {
    return { ok: false, reason: "origin must be https with no path" };
  }
  if (family === "hyperion") {
    const url = new URL("/v2/history/get_transaction", base);
    url.searchParams.set("id", id.toLowerCase());
    return {
      ok: true,
      request: { method: "GET", url: url.toString(), executed: false },
    };
  }
  return {
    ok: true,
    request: {
      method: "POST",
      url: new URL("/v1/history/get_transaction", base).toString(),
      body: { id: id.toLowerCase() },
      executed: false,
    },
  };
}
