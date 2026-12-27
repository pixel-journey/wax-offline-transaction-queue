# Drain plan (one confirmed head)

> **Trust:** `educational-reference`. `src/drainPlan.ts` does not broadcast.

| Gate | Refuse when |
| --- | --- |
| User confirm | `userConfirmed` is false |
| Origin health | `originMayPush` is false (see [endpoint origin health](https://github.com/pixel-journey/wax-public-endpoint-failover/blob/main/docs/ORIGIN-HEALTH.md)) |
| Fee batch | `feeBearing` and `batchSize !== 1` |
| TAPOS | Stale `get_info` snapshot ([TAPOS.md](../TAPOS.md)) |

Success returns `mustRefreshTapos: true` and `executed: false`. The host packs with `header`, then `session.transact` — never a packed body stored in the queue.

```ts
const plan = planDrainHead({
  userConfirmed: true,
  originMayPush: health.mayPush,
  info: snap,
  nowSec: Math.floor(Date.now() / 1000),
  feeBearing: true,
});
if (!plan.ok) throw new Error(plan.reason);
// pack with plan.header → session.transact
```

## What this page will not claim

- Auto-drain of the whole queue.
- That `accepted` is irreversible ([FINALITY.md](../FINALITY.md)).
- A broadcast from this repository.
