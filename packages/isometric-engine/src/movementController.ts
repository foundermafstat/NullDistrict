import type { TileCoord } from "@nft-dnd/shared";

export type MovementSnapshot = {
  from: TileCoord;
  to: TileCoord;
  progress: number;
};

export const stepMovement = (snapshot: MovementSnapshot, deltaSeconds: number, speedTilesPerSecond = 3) => {
  const progress = Math.min(1, snapshot.progress + deltaSeconds * speedTilesPerSecond);
  return {
    ...snapshot,
    progress
  };
};

export const interpolateTile = ({ from, to, progress }: MovementSnapshot) => ({
  x: from.x + (to.x - from.x) * progress,
  y: from.y + (to.y - from.y) * progress
});
