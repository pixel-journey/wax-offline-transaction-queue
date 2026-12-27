# TAPOS and expiration for offline drafts

> **Trust:** `educational-reference`. `src/tapos.ts` does pure math on numbers you pass. It does not pack or broadcast.

An offline queue holds **action drafts**. It must not hold a packed transaction whose `ref_block_num` / `ref_block_prefix` / `expiration` were fixed when the user went offline. Those fields go stale. At drain time the host takes a **fresh** `get_info`, then packs, confirms, and signs.

`src/drainHeader.ts` composes those fields (plus optional CPU/NET caps) from a snapshot — still no network call and no broadcast.

Draft **TTL** (24h in `src/ttl.ts`) is a product policy: how long the *intent* stays in the list. TAPOS is a chain rule: how long a *packed* transaction may live relative to the block it cites.

## Locked numbers

| Rule | Result |
| --- | --- |
| Lifetime 120s | `canPackLifetime` true |
| Lifetime **29** s | Refused (lab min **30**) |
| Lifetime **3601** s | Refused (lab max **3600**) |
| Expire ≤ head time | Refused |
| `refBlockNum(0x10005)` | **5** (low 16 bits) |
| Ref taken 61s ago | `refIsStale` true — get a new `get_info` |
| Ref taken 50s ago | Still usable by this lab's cutoff |
| Frozen packed tx in the queue | `refusesFrozenPackedTxInQueue` is true |
| `buildDrainHeader` on stale snap | **Refused** |

**3600** seconds matches the common `max_transaction_lifetime` many WAX nodes publish. Re-check chain config before you ship that constant. **60** seconds for a stale ref is a teaching cutoff so a drain after a long offline wait always refreshes TAPOS.

## Drain order

1. User confirms (`signGate`) — one confirm per fee/auth/market/drop action; no batch auto-loop.
2. Host calls `get_info` on a live, non-stale chain origin ([PRODUCERS.md](https://github.com/pixel-journey/wax-public-endpoint-failover/blob/main/docs/PRODUCERS.md)).
3. `buildDrainHeader({ info, nowSec, lifetimeSec })` → `ref_block_*`, `expirationSec`, optional limits.
4. Pack, sign, push.
5. Treat inclusion as reversible until the last irreversible block ([FINALITY.md](FINALITY.md)).

## What goes wrong if you freeze TAPOS offline

| Mistake | Symptom |
| --- | --- |
| Pack at queue time, push hours later | `tx_reference_block_not_found` / expired |
| Expire in the past relative to the node | Immediate rejection |
| Expire more than the chain max lifetime | Rejection |
| Reuse a ref after a long pause | TAPOS check fails |

## What this page will not claim

- A live head block or block id.
- That every WAX node uses max lifetime 3600 without checking.
- That WharfKit is imported here — the host still supplies the session.
