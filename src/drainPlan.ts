/**
 * Educational drain plan for one queue head.
 * Does not sign. Does not broadcast. Does not auto-loop fee actions.
 */

import { buildDrainHeader, type DrainHeader, type GetInfoSnap } from "./drainHeader";

export type DrainPlanInput = {
  /** User explicitly confirmed this head */
  userConfirmed: boolean;
  /** From origin health / switcher — false if stale or wrong chain */
  originMayPush: boolean;
  /** Fresh get_info snapshot for TAPOS */
  info: GetInfoSnap;
  nowSec: number;
  lifetimeSec?: number;
  /** Fee-bearing actions must not auto-batch */
  feeBearing: boolean;
  batchSize?: number;
};

export type DrainPlan =
  | { ok: false; reason: string }
  | {
      ok: true;
      header: DrainHeader;
      batchSize: 1;
      executed: false;
      /** Host must call session.transact with a fresh pack of this header */
      mustRefreshTapos: true;
    };

export function planDrainHead(input: DrainPlanInput): DrainPlan {
  if (!input.userConfirmed) {
    return { ok: false, reason: "user must confirm the head draft before drain" };
  }
  if (!input.originMayPush) {
    return {
      ok: false,
      reason: "chain origin is not push-safe (stale head, wrong chain, or cooldown)",
    };
  }
  const batch = input.batchSize ?? 1;
  if (input.feeBearing && batch !== 1) {
    return { ok: false, reason: "fee-bearing actions drain one at a time" };
  }
  if (batch !== 1) {
    return { ok: false, reason: "this educational plan only drains one head at a time" };
  }
  const header = buildDrainHeader({
    info: input.info,
    nowSec: input.nowSec,
    lifetimeSec: input.lifetimeSec,
  });
  if (!header.ok) return header;
  return {
    ok: true,
    header: header.header,
    batchSize: 1,
    executed: false,
    mustRefreshTapos: true,
  };
}

/** Never reuse a packed tx stored with the draft. */
export function mustNotReusePackedBody(): true {
  return true;
}
