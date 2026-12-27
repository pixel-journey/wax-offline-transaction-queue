/**
 * Pure gates between an offline draft and a host WharfKit session.transact.
 * This file does not import @wharfkit/*, open a socket, or sign.
 *
 * A draft is never a broadcast. Confirm must be true for each drain.
 * Auto-loop of more than one fee-bearing action is refused here.
 */

import type { QueueItem } from "./types";

/**
 * Actions that spend value, change authority, or bind irreversible market/drop state.
 * One confirm each — do not auto-loop these in batchSize > 1.
 */
export const FEE_OR_AUTH_ACTIONS = new Set([
  // tokens / resources
  "transfer",
  "retire",
  "buyram",
  "buyrambytes",
  "sellram",
  "delegatebw",
  "undelegatebw",
  "powerup",
  "refund",
  // permissions
  "updateauth",
  "deleteauth",
  "linkauth",
  "unlinkauth",
  // governance
  "voteproducer",
  "regproxy",
  "claimrewards",
  // msig
  "propose",
  "approve",
  "unapprove",
  "cancel",
  "exec",
  // AtomicMarket
  "announcesale",
  "cancelsale",
  "purchasesale",
  "assertsale",
  // AtomicAssets
  "createoffer",
  "acceptoffer",
  "declineoffer",
  "canceloffer",
  "burnasset",
  // packs / drops
  "claimunboxed",
  "claimdrop",
]);

export type DrainIntent = {
  /** User explicitly confirmed this head in the UI. */
  confirmed: boolean;
  /** Host has a restored or logged-in session object. */
  hasSession: boolean;
  /** Actor string from the session (must be non-empty). */
  actor: string;
  /** Permission the session will use. Default in the sketch is active. */
  permission?: string;
  /** How many heads the host wants to drain in one call without per-item prompts. */
  batchSize?: number;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function isFeeOrAuthAction(item: QueueItem): boolean {
  return FEE_OR_AUTH_ACTIONS.has(item.name);
}

/** A draft is always preview-only until the host calls transact after confirm. */
export function isPreviewOnly(_item: QueueItem): true {
  return true;
}

/** Scan action data for private-key shaped strings. Never put a private key in a draft. */
export function draftLooksLikePrivateKey(item: QueueItem): boolean {
  const blob = JSON.stringify(item.data ?? {});
  if (/PVT_/i.test(blob)) return true;
  if (/"5[HJK][1-9A-HJ-NP-Za-km-z]{49}"/i.test(blob)) return true;
  if (/BEGIN (EC |RSA )?PRIVATE KEY/i.test(blob)) return true;
  return false;
}

/**
 * Preflight one queue head. Does not call session.transact.
 * batchSize > 1 is refused when the head is fee-or-auth, so a host cannot
 * silent-loop transfers, listings, or claims.
 */
export function canDrainHead(
  item: QueueItem | null,
  intent: DrainIntent
): { ok: false; reason: string } | { ok: true; permission: string } {
  if (!item) return fail("no active item");
  if (item.status !== "pending" && item.status !== "ready") {
    return fail(`item status is ${item.status}, not pending or ready`);
  }
  if (!intent.hasSession) return fail("host must supply a WharfKit session");
  if (!intent.actor || intent.actor.trim() === "") return fail("actor is empty");
  if (!intent.confirmed) return fail("user must confirm this draft before transact");
  if (draftLooksLikePrivateKey(item)) {
    return fail("draft data must not contain a private key");
  }
  const batch = intent.batchSize ?? 1;
  if (!Number.isInteger(batch) || batch < 1) return fail("batchSize must be a positive integer");
  if (batch > 1 && isFeeOrAuthAction(item)) {
    return fail("fee or authority actions require one confirm each; do not auto-loop");
  }
  const permission = intent.permission ?? "active";
  if (permission === "owner" && isFeeOrAuthAction(item)) {
    return fail("do not drain fee or authority actions with owner; use active or a linked permission");
  }
  return { ok: true, permission };
}

/** True when the host may map the draft to actions but must not call transact yet. */
export function mayPreviewActions(item: QueueItem | null): boolean {
  return Boolean(item && (item.status === "pending" || item.status === "ready"));
}
