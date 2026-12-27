import { describe, expect, it } from "vitest";
import { canDrainHead, draftLooksLikePrivateKey, isFeeOrAuthAction, isPreviewOnly, mayPreviewActions } from "./signGate";
import type { QueueItem } from "./types";

const transfer: QueueItem = {
  id: "q1",
  account: "eosio.token",
  name: "transfer",
  data: { from: "alice", to: "bob", quantity: "1.00000000 WAX", memo: "" },
  status: "pending",
  createdAt: "2026-10-22T00:00:00.000Z",
};

const purchase: QueueItem = {
  id: "q2",
  account: "atomicmarket",
  name: "purchasesale",
  data: { buyer: "alice", sale_id: "42" },
  status: "pending",
  createdAt: "2026-10-22T00:00:00.000Z",
};

const claimdrop: QueueItem = {
  id: "q3",
  account: "atomicdropsx",
  name: "claimdrop",
  data: { claimer: "alice", drop_id: "1001", claim_amount: 1 },
  status: "ready",
  createdAt: "2026-10-22T00:00:00.000Z",
};

describe("signGate", () => {
  it("requires confirm and session, refuses auto-loop of transfers", () => {
    expect(isPreviewOnly(transfer)).toBe(true);
    expect(isFeeOrAuthAction(transfer)).toBe(true);
    expect(isFeeOrAuthAction(purchase)).toBe(true);
    expect(isFeeOrAuthAction(claimdrop)).toBe(true);
    expect(mayPreviewActions(transfer)).toBe(true);
    expect(mayPreviewActions(null)).toBe(false);

    expect(
      canDrainHead(transfer, {
        confirmed: true,
        hasSession: true,
        actor: "alice",
      }).ok
    ).toBe(true);

    expect(
      canDrainHead(transfer, {
        confirmed: false,
        hasSession: true,
        actor: "alice",
      }).ok
    ).toBe(false);

    expect(
      canDrainHead(transfer, {
        confirmed: true,
        hasSession: false,
        actor: "alice",
      }).ok
    ).toBe(false);

    expect(
      canDrainHead(transfer, {
        confirmed: true,
        hasSession: true,
        actor: "alice",
        batchSize: 5,
      }).ok
    ).toBe(false);

    expect(
      canDrainHead(purchase, {
        confirmed: true,
        hasSession: true,
        actor: "alice",
        batchSize: 3,
      }).ok
    ).toBe(false);

    expect(
      canDrainHead(claimdrop, {
        confirmed: true,
        hasSession: true,
        actor: "alice",
      }).ok
    ).toBe(true);

    expect(
      canDrainHead(transfer, {
        confirmed: true,
        hasSession: true,
        actor: "alice",
        permission: "owner",
      }).ok
    ).toBe(false);

    const poisoned = {
      ...transfer,
      data: { key: "PVT_K1_EXAMPLE" },
    };
    expect(draftLooksLikePrivateKey(poisoned)).toBe(true);
    expect(
      canDrainHead(poisoned, {
        confirmed: true,
        hasSession: true,
        actor: "alice",
      }).ok
    ).toBe(false);
  });
});
