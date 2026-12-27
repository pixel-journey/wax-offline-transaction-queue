/**
 * Educational deferred-transaction rules.
 * Does not broadcast. Does not schedule anything.
 *
 * Historical eosio::send with delay_sec could be cancelled with canceldelay
 * until it executed. A deferred id is not irreversible finality.
 *
 * Current Leap / WAX production: deferred transactions are disabled on many
 * chains. Re-check nodeos config (disable-deferred-trxs / subjective billing)
 * before you design around them. Prefer an explicit later transaction.
 */

export const MAX_DELAY_SEC = 3_888_000;

export function deferredIsNotFinal(): true {
  return true;
}

export function canceldelayCanAbortBeforeExecute(): true {
  return true;
}

/** Teaching default: do not ship new product flows on deferred trx. */
export function preferExplicitLaterTransaction(): true {
  return true;
}

export function delayOk(delaySec: number): { ok: true } | { ok: false; reason: string } {
  if (!Number.isInteger(delaySec) || delaySec < 0 || delaySec > MAX_DELAY_SEC) {
    return { ok: false, reason: `delay_sec must be an integer from 0 to ${MAX_DELAY_SEC}` };
  }
  return { ok: true };
}

/** delay 0 is an immediate send, not a schedule. */
export function isSchedule(delaySec: number): boolean {
  return delayOk(delaySec).ok === true && delaySec > 0;
}
