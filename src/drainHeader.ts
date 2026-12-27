/**
 * Compose transaction header fields at drain time from a fresh get_info snapshot.
 * Does not pack, sign, or broadcast. Host still serializes with WharfKit.
 */

import {
  canPackLifetime,
  lifetimeSec,
  MAX_LIFETIME_SEC,
  MIN_LIFETIME_SEC,
  refBlockNum,
  refBlockPrefix,
  refIsStale,
  REF_STALE_AFTER_SEC,
} from "./tapos";
import { DEFAULT_LIMITS, headerFields, normalizeLimits, type TrxLimits } from "./trxLimits";

export type GetInfoSnap = {
  /** head_block_num from get_info */
  headBlockNum: number;
  /** head_block_id — 64 hex chars */
  headBlockId: string;
  /** head_block_time as unix seconds (host parses ISO if needed) */
  headTimeSec: number;
  /** When this snapshot was taken (unix seconds) */
  takenAtSec: number;
};

export type DrainHeader = {
  ref_block_num: number;
  ref_block_prefix: number;
  /** Unix seconds expiration */
  expirationSec: number;
  max_cpu_usage_ms: number;
  max_net_usage_words: number;
  lifetimeSec: number;
};

/**
 * Build header fields for packing one confirmed draft.
 * Refuses a stale snapshot and out-of-range lifetime.
 */
export function buildDrainHeader(input: {
  info: GetInfoSnap;
  nowSec: number;
  /** Seconds after head time; default 120. */
  lifetimeSec?: number;
  limits?: Partial<TrxLimits>;
}): { ok: false; reason: string } | { ok: true; header: DrainHeader; executed: false } {
  if (refIsStale(input.info.takenAtSec, input.nowSec)) {
    return {
      ok: false,
      reason: `get_info snapshot is older than ${REF_STALE_AFTER_SEC}s — fetch a fresh head before packing`,
    };
  }
  const num = refBlockNum(input.info.headBlockNum);
  if (!num.ok) return num;
  const prefix = refBlockPrefix(input.info.headBlockId);
  if (!prefix.ok) return prefix;

  const life = input.lifetimeSec ?? 120;
  if (!canPackLifetime(life)) {
    return {
      ok: false,
      reason: `lifetime must be ${MIN_LIFETIME_SEC}..${MAX_LIFETIME_SEC} seconds`,
    };
  }
  const expire = input.info.headTimeSec + life;
  const span = lifetimeSec(input.info.headTimeSec, expire);
  if (!span.ok) return span;

  const limits = normalizeLimits(input.limits ?? DEFAULT_LIMITS);
  if (!limits.ok) return limits;
  const hdr = headerFields(limits.limits);

  return {
    ok: true,
    executed: false,
    header: {
      ref_block_num: num.value,
      ref_block_prefix: prefix.value,
      expirationSec: expire,
      max_cpu_usage_ms: hdr.max_cpu_usage_ms,
      max_net_usage_words: hdr.max_net_usage_words,
      lifetimeSec: life,
    },
  };
}

/** Queue stores drafts; packing always uses a header from buildDrainHeader. */
export function queueHoldsDraftsNotPackedHeaders(): true {
  return true;
}
