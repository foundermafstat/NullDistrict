export type CombatState = {
  enemyId: string;
  enemyName: string;
  enemyHp: number;
  enemyMaxHp: number;
  playerHp: number;
  floatingDamage?: number;
};

export type InventoryItem = {
  id: string;
  name: string;
  rarity: "common" | "uncommon" | "rare";
  icon: string;
  equipped: boolean;
  description: string;
};
