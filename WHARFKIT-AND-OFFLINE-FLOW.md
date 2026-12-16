# WharfKit and the offline → online flow

**Trust label:** educational-reference

## Intent

1. **Offline / deferred:** queue action **drafts** in the client (this package). A draft is preview-only. `isPreviewOnly` is always true until the host calls `transact`.
2. **Preflight:** `canDrainHead` in `src/signGate.ts`. Confirm, session, actor, no private key in data, no auto-loop of fee actions.
3. **Online:** user confirms → **WharfKit** `session.transact` → update queue status.

Pure helpers never auto-broadcast. Live drain is expected in a real dApp **only after confirm**.

## Recommended stack

- `@wharfkit/session` (+ wallet plugins you support: Anchor, Cloud Wallet, …)
- Not: greenfield eosjs / UAL-only / Anchor Link as the only path
- Official: [WharfKit](https://wharfkit.com/)

## Preflight (`canDrainHead`)

| Condition | Result |
| --- | --- |
| No queue head | refused |
| Status not `pending` or `ready` | refused |
| `hasSession` false | refused — host must restore or login |
| Empty `actor` | refused |
| `confirmed` false | refused — the UI must ask |
| Draft data looks like a private key (`PVT_`, PEM, legacy WIF-shaped) | refused |
| `batchSize` > 1 on transfer, buyram, powerup, updateauth, … | refused — one confirm each |
| `permission: "owner"` on those same actions | refused — use `active` or a linked permission |

Fee-or-auth action names are listed in `FEE_OR_AUTH_ACTIONS`. A custom game action that is not in the set is not blocked by the batch rule; still show a confirm for anything that spends inventory.

## Drain

See `src/liveDrain.sketch.ts`:

1. Run `canDrainHead` with the user's confirm flag.
2. `draftToActions` maps a `QueueItem` → transact actions.
3. `drainNextWithSession(state, session, actor)` calls `session.transact` and marks success/fail.

Host app installs WharfKit, logs in, then drains **one** confirmed head at a time for fee-bearing actions.

```ts
const intent = { confirmed: true, hasSession: true, actor: session.actor.toString() };
const gate = canDrainHead(peekNext(state), intent);
if (!gate.ok) throw new Error(gate.reason);
const r = await drainNextWithSession(state, session, intent.actor, gate.permission);
```

## What not to do

- Enqueue and immediately `transact` without a confirm screen.
- Loop `drainNextWithSession` on a timer when the head is a transfer.
- Store a private key in `data` so the page can "sign offline". Signing belongs in the wallet.
- Pass `owner` for everyday transfers. Owner is for permission changes the user explicitly plans.

## Related

- [POLICY.md](./POLICY.md)
- [EDUCATION.md](./EDUCATION.md)
- Permissions: [wax-permission-visualizer-and-editor](https://github.com/pixel-journey/wax-permission-visualizer-and-editor)
- Session keys: [wax-wharfkit-session-keys-and-linked-permissions](https://github.com/pixel-journey/wax-wharfkit-session-keys-and-linked-permissions)
