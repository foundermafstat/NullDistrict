import { BottomSheet } from "@nft-dnd/game-ui";
import type { ShadowLedgerRunState } from "@nft-dnd/shared";

type WalletSheetProps = {
  run: ShadowLedgerRunState | null;
  onClose: () => void;
};

const shortHash = (value: string | undefined) => (value ? `${value.slice(0, 8)}...${value.slice(-6)}` : "pending");

export const WalletSheet = ({ run, onClose }: WalletSheetProps) => (
  <BottomSheet title="Stellar Anchor" onClose={onClose}>
    <div className="wallet-panel">
      <div>
        <strong>Network</strong>
        <span>Stellar Testnet</span>
      </div>
      <div>
        <strong>Freighter</strong>
        <span>not connected</span>
      </div>
      <div>
        <strong>Run commitment</strong>
        <span>{shortHash(run?.runCommitment)}</span>
      </div>
      <div>
        <strong>Contract</strong>
        <span>pending deployment</span>
      </div>
    </div>
  </BottomSheet>
);
