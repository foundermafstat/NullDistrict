import { BottomSheet } from "@nft-dnd/game-ui";
import type { QuestState } from "@nft-dnd/shared";

type QuestSheetProps = {
  quest: QuestState;
  onAccept: () => void;
  onClose: () => void;
};

export const QuestSheet = ({ quest, onAccept, onClose }: QuestSheetProps) => (
  <BottomSheet title="Quest" onClose={onClose}>
    <div className="sheet-person">
      <div className="portrait">OM</div>
      <div>
        <h3>{quest.giver}</h3>
        <p>{quest.description}</p>
      </div>
    </div>
    <div className="objective-box">
      <strong>Objective</strong>
      <span>{quest.objective} ({quest.progress}/{quest.target})</span>
    </div>
    <button className="primary-button" type="button" onClick={onAccept}>
      {quest.status === "active" ? "Quest Active" : "Accept Quest"}
    </button>
  </BottomSheet>
);
