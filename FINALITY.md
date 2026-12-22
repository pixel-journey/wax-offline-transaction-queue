# When a transaction is done

> **Trust:** `educational-reference`. `src/finality.ts` compares three decimal strings. It does not call a node and it does not broadcast the queue.

A push that returns, or a row that shows up under the chain head, can still disappear in a fork. The number that matters on the node you asked is `last_irreversible_block_num` from `get_info`.

The stale-head rule (do not push to a node whose head is 180 seconds old) lives in [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover) `docs/PRODUCERS.md`. This page is the step after a transaction already has a block number.

## Locked scene

Head **1000**, last irreversible **900**.

| Transaction block | Status | Success screen |
| --- | --- | --- |
| 950 | `reversible` | No. It is in the head and a fork can drop it. |
| 900 | `irreversible` | Yes, on this node's view. |
| 1001 | `ahead-of-head` | No. This view has not seen that block. |
| `9007199254740993` | `ahead-of-head` | The id stays a string. `Number` would round it. |

`reversibleDepth` is **100**. `headIsFinal()` is false.

A last-irreversible value above the head is refused. So is `0`.

## What to tell the user

| Status | Copy |
| --- | --- |
| `reversible` | "In a block. Not final yet." |
| `irreversible` | "Final on the node you asked." |
| `ahead-of-head` | "Not in this node's head." Do not invent a retry. |

Do not dequeue the offline draft just because the status is `reversible`. A fork means the action may need to be signed again, and that still requires the confirm gate in `src/signGate.ts`.

## Limits of the word irreversible

- It is one node's `get_info`. A partitioned node can mark a block irreversible while the rest of the network does not.
- Prefer the same chain origin you pushed to, after `chain_id` matched WAX mainnet.
- Hyperion has its own irreversible flag. Do not mix that boolean with these two block numbers without saying which source it was.
- This is not a count of producer signatures you verified yourself.

## What this page will not claim

- A live head or LIB.
- That 100 blocks behind is normal or abnormal. The depth is reported. It is not scored.
- That the queue broadcast anything.
