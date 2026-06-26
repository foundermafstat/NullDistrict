import type { TileCoord } from "@nft-dnd/shared";

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
export const TILE_WIDTH_HALF = TILE_WIDTH / 2;
export const TILE_HEIGHT_HALF = TILE_HEIGHT / 2;
export const TILE_ELEVATION_STEP = 14;

export type ScreenPoint = {
  x: number;
  y: number;
};

export const tileToScreen = (coord: TileCoord & { elevation?: number }): ScreenPoint => ({
  x: (coord.x - coord.y) * TILE_WIDTH_HALF,
  y: (coord.x + coord.y) * TILE_HEIGHT_HALF - (coord.elevation ?? 0) * TILE_ELEVATION_STEP
});

export const screenToTile = (point: ScreenPoint): TileCoord => {
  const x = point.x / TILE_WIDTH_HALF;
  const y = point.y / TILE_HEIGHT_HALF;
  return {
    x: Math.round((y + x) / 2),
    y: Math.round((y - x) / 2)
  };
};

export const diamondHitTest = (local: ScreenPoint) => {
  const normalizedX = Math.abs(local.x) / TILE_WIDTH_HALF;
  const normalizedY = Math.abs(local.y) / TILE_HEIGHT_HALF;
  return normalizedX + normalizedY <= 1;
};

export const tileCenterLocalPoint = (screen: ScreenPoint, tile: TileCoord): ScreenPoint => {
  const center = tileToScreen(tile);
  return {
    x: screen.x - center.x,
    y: screen.y - center.y
  };
};

export const screenToTileWithCamera = (screen: ScreenPoint, camera: ScreenPoint): TileCoord =>
  screenToTile({
    x: screen.x - camera.x,
    y: screen.y - camera.y
  });
