import { describe, expect, it } from "vitest";
import { createStellarConfig } from "./config";
import { getContractStatus } from "./contracts";
import { prepareStartRun } from "./tx";
import { createInitialShadowLedgerRun } from "@nft-dnd/shared";

describe("Stellar client config", () => {
  it("defaults to Stellar testnet and blocks contract actions when ids are missing", () => {
    const config = createStellarConfig({});
    const status = getContractStatus(config);

    expect(config.networkPassphrase).toBe("Test SDF Network ; September 2015");
    expect(status.ready).toBe(false);
    expect(status.missing).toEqual(["questRegistry", "verifier", "badge"]);
  });

  it("prepares start_run only when wallet and contracts are ready", () => {
    const config = createStellarConfig({
      VITE_STELLAR_QUEST_REGISTRY: "CDUMMYREGISTRY",
      VITE_STELLAR_VERIFIER: "CDUMMYVERIFIER",
      VITE_STELLAR_BADGE: "CDUMMYBADGE"
    });
    const run = createInitialShadowLedgerRun("shadow-ledger-001", "wallet");

    expect(prepareStartRun(config, { state: "missing", label: "Freighter not found" }, run).status).toBe("blocked");
    expect(prepareStartRun(config, { state: "connected", label: "G...TEST", address: "GTEST" }, run)).toMatchObject({
      status: "ready",
      questId: "shadow-ledger-001",
      contractId: "CDUMMYREGISTRY"
    });
  });
});
