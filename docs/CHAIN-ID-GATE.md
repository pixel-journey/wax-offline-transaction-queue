# Chain id before pack

> **Trust:** `educational-reference`. `src/chainIdGate.ts` does not open a socket.

`planDrainHead` already requires `originMayPush`. Compute that flag with this gate:

| Check | Refuse when |
| --- | --- |
| `chain_id` | Not WAX mainnet (or host override) |
| Head age | Older than **180** s |
| Cooldown | 429 / host backoff still active |

Verified constant (2026-12-30, `wax.greymass.com`):

`1064487b3cd1a897ce03ae5b6a865651747e2e152090f99c1d19d44e01aea5a4`

```ts
const gate = planOriginMayPush({
  chainId: info.chain_id,
  headAgeSec: secondsSince(info.head_block_time),
});
if (!gate.ok) throw new Error(gate.reason);

planDrainHead({
  userConfirmed: true,
  originMayPush: gate.originMayPush,
  info,
  nowSec,
  feeBearing: true,
});
```

Pairs with [docs/DRAIN-PLAN.md](DRAIN-PLAN.md), hardware [SIGN-PREFLIGHT](https://github.com/pixel-journey/wax-hardware-wallet-integration-patterns/blob/main/docs/SIGN-PREFLIGHT.md), and [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover).

## What this page will not claim

- Today's live head age on a specific guild.
- That every WAX testnet shares mainnet's chain_id.
- A broadcast from this repository.
