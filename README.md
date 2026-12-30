# wax-offline-transaction-queue

> **Trust label:** `educational-reference`  
> **Status:** Course-format upgrade (2026-11-26) · signGate · finality · TAPOS · push-status · trx-limits · deferred · drain plan 2026-12-27 · chain_id gate 2026-12-30  
> **Catalog:** `wax-ecosystem-blueprint-catalog` (private index; not this public course)

**One-sentence goal:** Teach a **client-side FIFO of action drafts** — plan offline, confirm later — without silent auto-broadcast, without freezing TAPOS in the queue, and without calling a reversible block "done."

## Locked scene

| Call | Result |
| --- | --- |
| Five names (`transfer` → `undelegate`), then `buyram` | sixth refused |
| Dequeue after five | head is `transfer` |
| Mark next failed | peek is null |
| Same account+name twice while active | warn-level conflict hint |
| `canDrainHead` without confirm | refused |
| `batchSize: 5` on a transfer | refused |
| Private key in draft `data` | refused |
| Head 1000, LIB 900, tx in block 950 | `reversible`. Not a success screen. |
| Same view, tx in block 900 | `irreversible` on that node's view |
| Lifetime **3601** s or **29** s | cannot pack |
| Ref taken **61** s ago | stale — fresh `get_info` required |
| Packed tx stored in the queue | refused |
| Push `expired` | must rebuild pack — not resubmit |
| Push `accepted` + irreversible inclusion | only then `mayTreatAsFinal` |
| `max_cpu_usage_ms: 0` | means **default**, not free / unlimited |
| Deferred `delay_sec` > 0 | **not** final; prefer a later explicit transaction |
| Drain without `originMayPush` | refused — [docs/DRAIN-PLAN.md](docs/DRAIN-PLAN.md) |
| Wrong `chain_id` / head > 180s / cooldown | `originMayPush` false — [docs/CHAIN-ID-GATE.md](docs/CHAIN-ID-GATE.md) |

```bash
npm install && npm test && npm run dev
```

## Layers

| Layer | Role |
| --- | --- |
| Pure core | Queue, storage, TTL, export — never silent-broadcast |
| Sign gate | `src/signGate.ts` — confirm, session, no key material, no fee auto-loop |
| Drain plan | `src/drainPlan.ts` — health + confirm + fresh TAPOS. Course: [docs/DRAIN-PLAN.md](docs/DRAIN-PLAN.md) |
| Chain id gate | `src/chainIdGate.ts` — WAX mainnet + head age before pack. Course: [docs/CHAIN-ID-GATE.md](docs/CHAIN-ID-GATE.md) |
| Finality | `src/finality.ts` — head versus `last_irreversible_block_num`. Course: [FINALITY.md](FINALITY.md) |
| Push status | `src/pushStatus.ts` — accepted ≠ done; resubmit rules. Course: [PUSH-STATUS.md](PUSH-STATUS.md) |
| Trx limits | `src/trxLimits.ts` — zero = default. Course: [TRX-LIMITS.md](TRX-LIMITS.md) |
| TAPOS | `src/tapos.ts` — lifetime **30–3600** s, fresh ref at drain. Course: [TAPOS.md](TAPOS.md) |
| Deferred | `src/deferred.ts` — schedule ≠ final. Course: [DEFERRED.md](DEFERRED.md) |
| Optional RPC probe | `get_info` soft-fail |
| Live drain sketch | `drainNextWithSession` → your WharfKit `session.transact` only when **you** pass a session |

This package does **not** import `@wharfkit/session`. The host app installs SessionKit + wallet plugins and supplies the session.

## Capacity

`setMaxPending` accepts integers **1–50**. You cannot lower the cap below the current active count. Default string FIFO in the beginner scene is five.

## Boundaries

- Pure core never opens a socket or signs
- Live drain is host-supplied session only — no auto-loop of fee-bearing actions
- Conflict hints are **warn**, not hard refuse
- A draft is always preview-only until confirm + `transact`
- A transaction in the head is not done. `showAsDone` is true only for `irreversible`
- The queue stores actions, not a frozen packed transaction
- Do not design new flows on deferred transactions

## Docs

| File | Role |
| --- | --- |
| [EDUCATION.md](EDUCATION.md) | Beginner → Intermediate → Masterclass course |
| [docs/DRAIN-PLAN.md](docs/DRAIN-PLAN.md) | Confirm + health + TAPOS before pack |
| [docs/CHAIN-ID-GATE.md](docs/CHAIN-ID-GATE.md) | Mainnet chain_id + head age before pack |
| [FINALITY.md](FINALITY.md) | When the success screen is allowed |
| [PUSH-STATUS.md](PUSH-STATUS.md) | accepted / duplicate / rebuild |
| [TRX-LIMITS.md](TRX-LIMITS.md) | max_cpu / max_net header semantics |
| [TAPOS.md](TAPOS.md) | Expiration and ref_block at drain time |
| [DEFERRED.md](DEFERRED.md) | delay_sec is not finality |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Layer diagram |
| [POLICY.md](POLICY.md) · [WHARFKIT-AND-OFFLINE-FLOW.md](WHARFKIT-AND-OFFLINE-FLOW.md) | Honesty + host integration |

## Related

- WharfKit session patterns in host dApps (not bundled here)
- [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover) — stale head before you push
- [wax-hardware-wallet-integration-patterns](https://github.com/pixel-journey/wax-hardware-wallet-integration-patterns) — same chain_id gate before device prompt
- [px-cpu-eosio-powerup-sponsor-pool](https://github.com/pixel-journey/px-cpu-eosio-powerup-sponsor-pool) — account CPU vs trx header caps
- [wax-reduced-motion-dashboard](https://github.com/pixel-journey/wax-reduced-motion-dashboard) — offline UX flags

## License

MIT — Pixel Journey
