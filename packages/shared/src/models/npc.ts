import type { TileCoord } from "./world";

export type DialogueChoice = {
  id: string;
  label: string;
  effect?: "acceptQuest" | "leave" | "ask";
};

export type NpcState = TileCoord & {
  id: string;
  name: string;
  role: string;
  dialogue: string;
  choices: DialogueChoice[];
};
