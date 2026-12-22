/**
 * Whether a block number is still reversible on one node's get_info view.
 * Block numbers are decimal strings so a large id is not rounded by Number.
 * This file does not call a node.
 *
 * "Irreversible" here means last_irreversible_block_num on the node you asked.
 * A stuck or isolated node can report that early. It is not a vote you collected
 * from every producer yourself.
 */

export type Inclusion = "ahead-of-head" | "reversible" | "irreversible";

export type ChainView = {
  headBlockNum: bigint;
  lastIrreversibleBlockNum: bigint;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

function blockNum(raw: string, label: string): { ok: false; reason: string } | { ok: true; value: bigint } {
  if (!/^\d+$/.test(raw)) return fail(`${label} must be a decimal string`);
  const value = BigInt(raw);
  if (value < 1n) return fail(`${label} must be at least 1`);
  return { ok: true, value };
}

export function readView(
  headBlockNum: string,
  lastIrreversibleBlockNum: string
): { ok: false; reason: string } | { ok: true; view: ChainView } {
  const head = blockNum(headBlockNum, "head_block_num");
  if (!head.ok) return head;
  const lib = blockNum(lastIrreversibleBlockNum, "last_irreversible_block_num");
  if (!lib.ok) return lib;
  if (lib.value > head.value) return fail("last irreversible block cannot be above the head");
  return { ok: true, view: { headBlockNum: head.value, lastIrreversibleBlockNum: lib.value } };
}

/** How far the head is ahead of the irreversible block. Zero means this view says they match. */
export function reversibleDepth(view: ChainView): bigint {
  return view.headBlockNum - view.lastIrreversibleBlockNum;
}

export function inclusion(view: ChainView, txBlockNum: string): { ok: false; reason: string } | { ok: true; status: Inclusion } {
  const tx = blockNum(txBlockNum, "tx block");
  if (!tx.ok) return tx;
  if (tx.value > view.headBlockNum) return { ok: true, status: "ahead-of-head" };
  if (tx.value > view.lastIrreversibleBlockNum) return { ok: true, status: "reversible" };
  return { ok: true, status: "irreversible" };
}

/** A success screen is allowed only after this node's irreversible mark. */
export function showAsDone(status: Inclusion): boolean {
  return status === "irreversible";
}

/** In the head is not done. A fork can drop it. */
export function headIsFinal(): false {
  return false;
}
