# Deferred transactions are not final

> **Trust:** `educational-reference`. `src/deferred.ts` does not schedule or broadcast.

| Idea | Teaching |
| --- | --- |
| `delay_sec` 0 | Immediate intent, not a schedule |
| `delay_sec` > 0 | Historical schedule. **Not** irreversible. |
| `canceldelay` | Could abort before execution while the feature existed |
| Max teaching delay | **3888000** seconds (45 days). Re-check chain limits. |
| Current WAX / Leap | Deferred transactions are **disabled** on many production chains. Do not design new flows on them. |
| Replacement | Sign a **new** transaction later, with fresh TAPOS ([TAPOS.md](TAPOS.md)). |

`deferredIsNotFinal`, `canceldelayCanAbortBeforeExecute`, and `preferExplicitLaterTransaction` are all true.

Push accepted is still not irreversible: [PUSH-STATUS.md](PUSH-STATUS.md).

## What this page will not claim

- That WAX mainnet still executes `eosio::send` delays today.
- A live deferred id or cancel window.
- A broadcast.
