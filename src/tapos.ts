/**
 * Educational TAPOS and expiration rules for offline action drafts.
 * This file does not pack a transaction and does not call a node.
 *
 * Offline queues store action drafts, not a frozen packed transaction.
 * When the host is ready to sign, it must take a fresh get_info for
 * ref_block and expiration. A ref taken hours earlier will fail TAPOS.
 *
 * MAX_LIFETIME_SEC 3600 matches the common chain max_transaction_lifetime
 * many WAX nodes publish. Re-check chain config before you ship the number.
 */

export const MAX_LIFETIME_SEC = 3600;
export const MIN_LIFETIME_SEC = 30;
/** After this many seconds, a saved ref_block from get_info is treated as too old to reuse. */
export const REF_STALE_AFTER_SEC = 60;

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

/** last 16 bits of the block number — the usual ref_block_num source. */
export function refBlockNum(blockNum: number): { ok: false; reason: string } | { ok: true; value: number } {
  if (!Number.isInteger(blockNum) || blockNum < 1) return fail("block_num must be a positive integer");
  return { ok: true, value: blockNum & 0xffff };
}

/**
 * First four bytes of the block id as a uint32 (little-endian word from the hex id).
 * Pass the 64-char hex block_id from get_info. This does not validate against a node.
 */
export function refBlockPrefix(blockIdHex: string): { ok: false; reason: string } | { ok: true; value: number } {
  const id = blockIdHex.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(id)) return fail("block_id must be 64 hex characters");
  // bytes 0..3 of the id as little-endian uint32 (Antelope convention for ref_block_prefix)
  const b0 = parseInt(id.slice(0, 2), 16);
  const b1 = parseInt(id.slice(2, 4), 16);
  const b2 = parseInt(id.slice(4, 6), 16);
  const b3 = parseInt(id.slice(6, 8), 16);
  return { ok: true, value: ((b3 << 24) | (b2 << 16) | (b1 << 8) | b0) >>> 0 };
}

export function lifetimeSec(
  headTimeSec: number,
  expireTimeSec: number
): { ok: false; reason: string } | { ok: true; value: number } {
  if (!Number.isInteger(headTimeSec) || !Number.isInteger(expireTimeSec)) {
    return fail("head and expire times must be unix seconds integers");
  }
  if (expireTimeSec <= headTimeSec) return fail("expiration must be after head_block_time");
  return { ok: true, value: expireTimeSec - headTimeSec };
}

export function canPackLifetime(lifetime: number): boolean {
  return Number.isInteger(lifetime) && lifetime >= MIN_LIFETIME_SEC && lifetime <= MAX_LIFETIME_SEC;
}

/** A draft may sit offline for hours. The ref_block must not. */
export function refIsStale(refTakenAtSec: number, nowSec: number): boolean {
  if (!Number.isInteger(refTakenAtSec) || !Number.isInteger(nowSec)) return true;
  if (nowSec < refTakenAtSec) return true;
  return nowSec - refTakenAtSec > REF_STALE_AFTER_SEC;
}

/** Offline queue items are action lists. Packing happens at drain time with a fresh get_info. */
export function refusesFrozenPackedTxInQueue(): true {
  return true;
}
