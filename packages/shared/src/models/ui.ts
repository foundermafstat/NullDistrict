export type BottomSheetKind =
  | "quest"
  | "inventory"
  | "combat"
  | "dialogue"
  | "object"
  | "wallet"
  | null;

export type HudStatus = {
  fps: number;
  selectedTile?: string;
  chunkCount: number;
  connection: "offline" | "connecting" | "online";
};
