import { BottomSheet } from "@nft-dnd/game-ui";
import type { NpcState } from "@nft-dnd/shared";

type DialogueSheetProps = {
  npc: NpcState;
  onChoice: (choiceId: string) => void;
  onClose: () => void;
};

export const DialogueSheet = ({ npc, onChoice, onClose }: DialogueSheetProps) => (
  <BottomSheet title={npc.name} onClose={onClose}>
    <div className="sheet-person">
      <div className="portrait">NPC</div>
      <div>
        <h3>{npc.role}</h3>
        <p>{npc.dialogue}</p>
      </div>
    </div>
    <div className="choice-list">
      {npc.choices.map((choice) => (
        <button className="choice-button" key={choice.id} type="button" onClick={() => onChoice(choice.id)}>
          {choice.label}
        </button>
      ))}
    </div>
  </BottomSheet>
);
