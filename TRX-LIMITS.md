# Transaction CPU and NET limits

> **Trust:** `educational-reference`. `src/trxLimits.ts` does not pack or broadcast.

Transaction headers may set:

- `max_cpu_usage_ms`
- `max_net_usage_words` (1 word = 8 bytes of billed NET)

| Value | Meaning |
| --- | --- |
| **0** | Use chain / account **defaults** |
| **0** | **Not** "free" and **not** "unlimited under congestion" |
| Positive | Cap **this** transaction; may fail early if the cap is too tight |

Teaching bounds in this lab: CPU **0–150000** ms, NET words **0–1000000**. Those are UI rails, not consensus constants.

## When to set a positive cap

- Hot / session keys calling unfamiliar contracts: a modest CPU cap limits damage from a runaway action.
- Do not set a few hundred ms on complex AtomicMarket or contract chains that need more under load — you will see false `tx_cpu_usage_exceeded` style failures.

Account-level CPU/NET (stake, PowerUp) is separate — [px-cpu-eosio-powerup-sponsor-pool](https://github.com/pixel-journey/px-cpu-eosio-powerup-sponsor-pool). Queue drain still requires confirm — `signGate.ts`.

## What this page will not claim

- Live billable CPU for a specific action.
- That every node reports the same error string for a tight cap.
- A broadcast.
