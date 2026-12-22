# Push status vs irreversible

> **Trust:** `educational-reference`. `src/pushStatus.ts` does not broadcast.

A wallet or API saying **accepted** is not the same as **irreversible**. Credit, ship, or burn-confirm UI should wait for the irreversible mark from finality.ts (`showAsDone`).

## Phases

| Push / inclusion | UI phase | May treat as final? |
| --- | --- | --- |
| accepted, no block yet | `submitted` | no |
| reversible / ahead-of-head | `in-head` | no |
| irreversible | `irreversible` | **yes** |
| duplicate | `duplicate-ok` | yes (already known, not a second spend) |
| hard_fail / expired / soft_fail | `failed-rebuild` | no — fresh TAPOS |

## Resubmit

| Outcome | Same packed bytes | Rebuild |
| --- | --- | --- |
| accepted / duplicate / unknown | polling ok | — |
| hard_fail / expired / soft_fail | **no** | yes |

`buildGetTransaction` builds an unsent Hyperion or legacy history lookup by 64-hex id. Prefer Hyperion on WAX; many chain nodes disable history_plugin.

Related: [TAPOS.md](TAPOS.md) · finality.ts · endpoint family matrix on [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover).
