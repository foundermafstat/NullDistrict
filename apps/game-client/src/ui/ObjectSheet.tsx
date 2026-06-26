import { BottomSheet } from "@nft-dnd/game-ui";
import type { InteractiveObject } from "@nft-dnd/shared";

type ObjectSheetProps = {
  object: InteractiveObject;
  onOpen: () => void;
  onClose: () => void;
};

export const ObjectSheet = ({ object, onOpen, onClose }: ObjectSheetProps) => (
  <BottomSheet title={object.label} onClose={onClose}>
    <p className="object-copy">
      {object.kind === "chest"
        ? "A brass-bound chest rests beside the old road."
        : object.kind === "campfire"
          ? "The fire cuts a warm hole through the ruin fog."
          : "The object reacts, but this prototype keeps the action local."}
    </p>
    <button className="primary-button" type="button" onClick={onOpen}>
      {object.opened ? "Opened" : object.action}
    </button>
  </BottomSheet>
);
