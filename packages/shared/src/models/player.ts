import type { TileCoord } from "./world";

export type PlayerDirection =
  | "north"
  | "north-east"
  | "east"
  | "south-east"
  | "south"
  | "south-west"
  | "west"
  | "north-west";

export type PlayerState = TileCoord & {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  level: number;
  direction: PlayerDirection;
};

export type RemotePlayerState = PlayerState & {
  color: string;
  updatedAt: number;
};
