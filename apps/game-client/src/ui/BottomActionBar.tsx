import { ActionButton } from "@nft-dnd/game-ui";
import type { BottomSheetKind } from "@nft-dnd/shared";

type BottomActionBarProps = {
  active: BottomSheetKind;
  onOpen: (sheet: BottomSheetKind) => void;
};

export const BottomActionBar = ({ active, onOpen }: BottomActionBarProps) => (
  <nav className="bottom-actions" aria-label="Game actions">
    <ActionButton icon="▤" label="Quest" active={active === "quest"} onClick={() => onOpen("quest")} />
    <ActionButton icon="▣" label="Bag" active={active === "inventory"} onClick={() => onOpen("inventory")} />
    <ActionButton icon="◇" label="Wallet" active={active === "wallet"} onClick={() => onOpen("wallet")} />
    <ActionButton icon="⚔" label="Attack" active={active === "combat"} onClick={() => onOpen("combat")} />
  </nav>
);
