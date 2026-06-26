import type { QuestPhase } from "@nft-dnd/shared";

type ChoiceModalProps = {
  phase: QuestPhase;
  onReveal: (exposureDelta: number) => void;
  onProve: () => void;
};

export const ChoiceModal = ({ phase, onReveal, onProve }: ChoiceModalProps) => {
  if (phase === "public_signal") {
    return (
      <section className="choice-modal" aria-label="Reveal choice">
        <strong>Gate K-9</strong>
        <span>Access method: Public reveal</span>
        <button type="button" onClick={() => onReveal(20)}>Reveal Key Fragment +20</button>
      </section>
    );
  }

  if (phase === "witness_gate") {
    return (
      <section className="choice-modal" aria-label="Witness choice">
        <strong>Witness Gate</strong>
        <span>Choose what becomes public.</span>
        <button type="button" onClick={() => onReveal(40)}>Reveal Witness +40</button>
        <button type="button" onClick={onProve}>Generate ZK Proof +5</button>
      </section>
    );
  }

  if (phase === "blind_vault") {
    return (
      <section className="choice-modal" aria-label="Vault choice">
        <strong>Blind Vault</strong>
        <span>Reward commitment is sealed.</span>
        <button type="button" onClick={() => onReveal(25)}>Reveal Reward Tier +25</button>
        <button type="button" onClick={onProve}>Prove Commitment +5</button>
      </section>
    );
  }

  return null;
};
