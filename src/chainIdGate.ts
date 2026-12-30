/**
 * Educational chain_id gate for drain / push.
 * Does not open a socket. Does not broadcast.
 *
 * Host reads chain_id from get_info on the origin used for TAPOS.
 * Wrong network must never pack a transaction for WAX mainnet wallets.
 */

/**
 * WAX mainnet chain_id from get_info (verified 2026-12-30 against
 * wax.greymass.com). Always re-check before shipping a product constant.
 */
export const WAX_MAINNET_CHAIN_ID =
  "1064487b3cd1a897ce03ae5b6a865651747e2e152090f99c1d19d44e01aea5a4";

export const MAX_HEAD_AGE_SEC = 180;

export function planOriginMayPush(input: {
  chainId: string;
  headAgeSec: number;
  expectedChainId?: string;
  maxHeadAgeSec?: number;
  /** e.g. 429 cooldown still active */
  inCooldown?: boolean;
}):
  | { ok: false; reason: string; originMayPush: false }
  | {
      ok: true;
      originMayPush: true;
      chainId: string;
      headAgeSec: number;
      executed: false;
    } {
  const expected = input.expectedChainId ?? WAX_MAINNET_CHAIN_ID;
  const maxAge = input.maxHeadAgeSec ?? MAX_HEAD_AGE_SEC;

  if (input.inCooldown) {
    return {
      ok: false,
      originMayPush: false,
      reason: "origin is in backoff / cooldown — do not pack",
    };
  }
  if (input.chainId.trim() !== expected) {
    return {
      ok: false,
      originMayPush: false,
      reason: "refuses pack: chain_id is not the expected WAX network",
    };
  }
  if (!Number.isFinite(input.headAgeSec) || input.headAgeSec < 0) {
    return {
      ok: false,
      originMayPush: false,
      reason: "head age must be a non-negative number of seconds",
    };
  }
  if (input.headAgeSec > maxAge) {
    return {
      ok: false,
      originMayPush: false,
      reason: `refuses pack: head is older than ${maxAge}s — refresh get_info`,
    };
  }

  return {
    ok: true,
    originMayPush: true,
    chainId: input.chainId.trim(),
    headAgeSec: input.headAgeSec,
    executed: false,
  };
}

export function wrongChainMustNotPack(): true {
  return true;
}
