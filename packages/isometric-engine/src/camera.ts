import type { TileCoord } from "@nft-dnd/shared";
import type { ScreenPoint } from "./isoMath";
import { tileToScreen } from "./isoMath";

export const getCameraTarget = (
  player: TileCoord,
  viewport: { width: number; height: number },
  verticalBias = 0.6
): ScreenPoint => {
  const playerScreen = tileToScreen(player);
  return {
    x: viewport.width / 2 - playerScreen.x,
    y: viewport.height * verticalBias - playerScreen.y
  };
};

export const lerpPoint = (from: ScreenPoint, to: ScreenPoint, amount: number): ScreenPoint => ({
  x: from.x + (to.x - from.x) * amount,
  y: from.y + (to.y - from.y) * amount
});
