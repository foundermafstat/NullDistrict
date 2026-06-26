import type { ShadowLedgerRunState } from "@nft-dnd/shared";
import type { StellarConfig } from "./config";
import { getContractStatus } from "./contracts";
import type { WalletStatus } from "./freighter";

export type StartRunResult =
  | { status: "blocked"; reason: string }
  | { status: "ready"; questId: string; runCommitment: string; contractId: string };

export const prepareStartRun = (
  config: StellarConfig,
  wallet: WalletStatus,
  run: ShadowLedgerRunState | null
): StartRunResult => {
  const contractStatus = getContractStatus(config);
  if (!contractStatus.ready) return { status: "blocked", reason: contractStatus.label };
  if (wallet.state !== "connected") return { status: "blocked", reason: wallet.label };
  if (!run) return { status: "blocked", reason: "run not initialized" };

  return {
    status: "ready",
    questId: run.questId,
    runCommitment: run.runCommitment,
    contractId: config.questRegistry
  };
};
