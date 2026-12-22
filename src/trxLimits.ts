/**
 * Educational rules for transaction header resource limits.
 * max_cpu_usage_ms and max_net_usage_words of 0 mean "use chain/account defaults",
 * not "this transaction is free" and not "unlimited on a full network".
 * This file does not pack or broadcast.
 */

export type TrxLimits = {
  /** 0 = default; positive = hard cap for this trx in milliseconds */
  maxCpuUsageMs: number;
  /** 0 = default; positive = hard cap in words (8-byte units) */
  maxNetUsageWords: number;
};

export const DEFAULT_LIMITS: TrxLimits = {
  maxCpuUsageMs: 0,
  maxNetUsageWords: 0,
};

/** Teaching upper bounds so a UI cannot claim infinite self-limits. */
export const MAX_CPU_MS_TEACHING = 150_000;
export const MAX_NET_WORDS_TEACHING = 1_000_000;

export function normalizeLimits(input: Partial<TrxLimits> | undefined): {
  ok: false;
  reason: string;
} | { ok: true; limits: TrxLimits } {
  const maxCpuUsageMs = input?.maxCpuUsageMs ?? 0;
  const maxNetUsageWords = input?.maxNetUsageWords ?? 0;
  if (!Number.isInteger(maxCpuUsageMs) || maxCpuUsageMs < 0 || maxCpuUsageMs > MAX_CPU_MS_TEACHING) {
    return { ok: false, reason: `max_cpu_usage_ms must be 0..${MAX_CPU_MS_TEACHING}` };
  }
  if (!Number.isInteger(maxNetUsageWords) || maxNetUsageWords < 0 || maxNetUsageWords > MAX_NET_WORDS_TEACHING) {
    return { ok: false, reason: `max_net_usage_words must be 0..${MAX_NET_WORDS_TEACHING}` };
  }
  return { ok: true, limits: { maxCpuUsageMs, maxNetUsageWords } };
}

/** Zero means default, not free. */
export function zeroMeansDefault(limits: TrxLimits): boolean {
  return limits.maxCpuUsageMs === 0 && limits.maxNetUsageWords === 0;
}

export function zeroMeansUnlimited(): false {
  return false;
}

/**
 * A tight positive cap can protect a hot key from a runaway contract,
 * but too tight causes false CPU/NET failures under load.
 */
export function tightCpuRisk(maxCpuUsageMs: number): "default" | "tight" | "teaching-max" {
  if (maxCpuUsageMs === 0) return "default";
  if (maxCpuUsageMs > 0 && maxCpuUsageMs < 5_000) return "tight";
  if (maxCpuUsageMs >= MAX_CPU_MS_TEACHING) return "teaching-max";
  return "default";
}

/** Header fields a packer would set; educational only. */
export function headerFields(limits: TrxLimits): {
  max_cpu_usage_ms: number;
  max_net_usage_words: number;
} {
  return {
    max_cpu_usage_ms: limits.maxCpuUsageMs,
    max_net_usage_words: limits.maxNetUsageWords,
  };
}
