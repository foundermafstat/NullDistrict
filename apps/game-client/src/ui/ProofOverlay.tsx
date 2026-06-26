import type { QuestPhase } from "@nft-dnd/shared";

type ProofOverlayProps = {
  phase: QuestPhase;
  onConfirm: () => void;
};

export const ProofOverlay = ({ phase, onConfirm }: ProofOverlayProps) => {
  if (phase !== "final_proof" && phase !== "badge_claim") return null;

  return (
    <section className="proof-overlay" aria-label="Proof status">
      <strong>{phase === "badge_claim" ? "PROOF VALID" : "GENERATING FINAL PROOF"}</strong>
      <span>witness: sealed</span>
      <span>route: private</span>
      <span>nullifier: prepared</span>
      {phase === "final_proof" && <button type="button" onClick={onConfirm}>Confirm on Soroban</button>}
    </section>
  );
};
