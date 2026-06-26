import { BottomSheet } from "@nft-dnd/game-ui";
import type { CombatState } from "@nft-dnd/shared";

type CombatSheetProps = {
  combat: CombatState;
  onAttack: () => void;
  onClose: () => void;
};

export const CombatSheet = ({ combat, onAttack, onClose }: CombatSheetProps) => (
  <BottomSheet title="Combat" onClose={onClose}>
    <div className="combat-row">
      <div className="combatant">
        <span className="combatant__sprite">🛡</span>
        <strong>HP {combat.playerHp}</strong>
      </div>
      <span className="versus">VS</span>
      <div className="combatant">
        <span className="combatant__sprite">☠</span>
        <strong>HP {combat.enemyHp}</strong>
      </div>
    </div>
    <button className="danger-button" type="button" onClick={onAttack} disabled={combat.enemyHp <= 0}>
      ⚔ Strike
    </button>
    <div className="combat-actions">
      <button type="button">Defend</button>
      <button type="button">Item</button>
      <button type="button" onClick={onClose}>Flee</button>
    </div>
  </BottomSheet>
);
