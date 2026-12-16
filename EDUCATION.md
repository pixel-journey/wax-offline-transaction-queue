# Education — offline FIFO of action drafts

> **Rung:** `npm test` passes. The pure queue never broadcasts.  
> **The test is the rule.** A host app can pass a WharfKit session to `drainNextWithSession` only after `canDrainHead` accepts a confirmed intent. This file does not call either.

Offline queues exist so a player can **plan** actions while disconnected, then confirm each one when online. They are not silent auto-broadcasters.

## Learning outcomes

| Level | After this file |
| --- | --- |
| Beginner | Five drafts fill the default string FIFO; the sixth is refused |
| Intermediate | Peek is FIFO; mark failed removes the head from peek; duplicate active pairs warn |
| Masterclass | Capacity 1–50; live drain is host-supplied session only; confirm required; never auto-loop fee actions |

---

## Beginner — predict, then run

| Call | Locked result |
| --- | --- |
| five names (`transfer` → `undelegate`), then `buyram` | the sixth is refused |
| dequeue after those five | the first name is `transfer` |
| two items, peek | the first name is `transfer` |
| mark the next failed | peek is null |
| two active pairs with the same account and name | a warn-level conflict hint |
| serialize then parse | the item count is 1 |

```bash
npm test
```

---

## Intermediate — layers

| Layer | Role |
| --- | --- |
| Pure core | Queue, storage, TTL, export — never silent-broadcast |
| Optional RPC probe | `get_info` soft-fail |
| Sign gate | `canDrainHead` — confirm, session, no private key, no fee auto-loop |
| Live drain sketch | `drainNextWithSession` → real `session.transact` only when **you** pass a WharfKit session |

### Capacity

`setMaxPending` accepts integers **1–50**. You cannot lower the cap below the current active count.

### Conflict hints

Two pending items with the same `account` + `name` produce a **warn** (not a hard refuse). The student decides whether that is intentional double-spend planning or a mistake.

### Serialize

`serializeQueue` / `parseQueue` round-trip for offline storage. Corrupt JSON fails closed.

---

## Masterclass — live drain honesty

Order of operations:

1. Peek the FIFO head.
2. `canDrainHead` with `{ confirmed, hasSession, actor }`. Fail closed if the user did not confirm, if there is no session, if the draft looks like a private key, if `batchSize > 1` on a fee-or-auth action, or if `permission` is `owner` on those actions.
3. `draftToActions` builds the action object.
4. **Your** `session.transact`.
5. Mark success as terminal handled, or failure as `failed`.

This repository does **not** import `@wharfkit/session`. The sketch is typed for a host that already has SessionKit + wallet plugins. See [WHARFKIT-AND-OFFLINE-FLOW.md](WHARFKIT-AND-OFFLINE-FLOW.md).

### Attack → lab behavior

| Attack | Lab behavior |
| --- | --- |
| Sixth draft beyond default string FIFO | refused |
| Auto-broadcast on enqueue | never — pure core has no network |
| Drain without confirm | `canDrainHead` refused |
| Drain without a session | refused |
| `batchSize: 5` on a transfer | refused |
| `permission: "owner"` on a transfer | refused |
| Private key in `data` | refused |
| Lower maxPending below active count | refused |

### Exercises

1. After five enqueues, is `buyram` accepted? (**No**.)  
2. After mark failed, what does peek return? (**null**.)  
3. Does this repo call `orng.wax` or `eosio.token`? (**No**.)  
4. Who provides the WharfKit session for live drain? (**The host app.**)  
5. Can you drain a transfer with `confirmed: false`? (**No**.)  
6. Can you auto-loop five transfers with one confirm? (**No**.)

---

## What this course will not teach

- Silent background broadcast of queued actions
- A bundled WharfKit login flow inside this package
- That queue status "cancelled" always means on-chain success in every product fork
- That a green `canDrainHead` already paid CPU or moved tokens
