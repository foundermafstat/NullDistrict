import { BottomSheet } from "@nft-dnd/game-ui";
import type { InventoryItem } from "@nft-dnd/shared";

type InventorySheetProps = {
  items: InventoryItem[];
  onEquip: (id: string) => void;
  onClose: () => void;
};

export const InventorySheet = ({ items, onEquip, onClose }: InventorySheetProps) => (
  <BottomSheet title="Inventory" onClose={onClose}>
    <div className="inventory-grid">
      {items.map((item) => (
        <button className={`item-card item-card--${item.rarity}`} key={item.id} type="button" onClick={() => onEquip(item.id)}>
          <span className="item-card__icon">{item.icon}</span>
          <span>{item.name}</span>
          <small>{item.equipped ? "Equipped" : "Tap to equip"}</small>
        </button>
      ))}
    </div>
    <div className="item-note">Iron Charm increases defense by 2.</div>
  </BottomSheet>
);
