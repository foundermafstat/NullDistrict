import { BottomSheet } from "@nft-dnd/game-ui";
import type { ShadowLedgerRunState } from "@nft-dnd/shared";
import type { ContractStatus } from "../stellar/contracts";
import type { WalletStatus } from "../stellar/freighter";
import type { StartRunResult } from "../stellar/tx";

type WalletSheetProps = {
  run: ShadowLedgerRunState | null;
  wallet: WalletStatus;
  contractStatus: ContractStatus;
  startRunResult: StartRunResult | null;
  onConnect: () => void;
  onStartRun: () => void;
  onClose: () => void;
};

const shortHash = (value: string | undefined) => (value ? `${value.slice(0, 8)}...${value.slice(-6)}` : "pending");

export const WalletSheet = ({ run, wallet, contractStatus, startRunResult, onConnect, onStartRun, onClose }: WalletSheetProps) => (
  <BottomSheet title="Stellar Anchor" onClose={onClose}>
    <div className="wallet-panel">
      <div>
        <strong>Network</strong>
        <span>Stellar Testnet</span>
      </div>
      <div>
        <strong>Freighter</strong>
        <span>{wallet.label}</span>
      </div>
      <div>
        <strong>Run commitment</strong>
        <span>{shortHash(run?.runCommitment)}</span>
      </div>
      <div>
        <strong>Contract</strong>
        <span>{contractStatus.label}</span>
      </div>
      {startRunResult && (
        <div>
          <strong>start_run</strong>
          <span>{startRunResult.status === "ready" ? shortHash(startRunResult.runCommitment) : startRunResult.reason}</span>
        </div>
      )}
    </div>
    <div className="wallet-actions">
      <button className="primary-button" type="button" onClick={onConnect}>Connect Freighter</button>
      <button className="primary-button" type="button" onClick={onStartRun}>Start Run</button>
    </div>
  </BottomSheet>
);
