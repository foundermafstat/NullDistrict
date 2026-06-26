import type { TileCoord } from "@nft-dnd/shared";
import { Container, Graphics } from "pixi.js";
import { TILE_HEIGHT_HALF, TILE_WIDTH_HALF, tileToScreen } from "./isoMath";

export const drawPathPreview = (path: TileCoord[], getElevation: (tile: TileCoord) => number = () => 0) => {
  const container = new Container();
  for (const [index, tile] of path.entries()) {
    const screen = tileToScreen({ ...tile, elevation: getElevation(tile) });
    const dot = new Graphics();
    dot.position.set(screen.x, screen.y);
    if (index === path.length - 1) {
      dot
        .poly([0, -TILE_HEIGHT_HALF, TILE_WIDTH_HALF, 0, 0, TILE_HEIGHT_HALF, -TILE_WIDTH_HALF, 0])
        .stroke({ color: 0xffeb7a, width: 1, alpha: 0.95 })
        .fill({ color: 0xffeb7a, alpha: 0.045 });
      dot
        .poly([0, -TILE_HEIGHT_HALF + 6, TILE_WIDTH_HALF - 12, 0, 0, TILE_HEIGHT_HALF - 6, -TILE_WIDTH_HALF + 12, 0])
        .stroke({ color: 0x7df9ff, width: 1, alpha: 0.28 });
      dot.moveTo(-TILE_WIDTH_HALF + 9, 0).lineTo(-TILE_WIDTH_HALF + 20, -5).stroke({ color: 0x7df9ff, width: 1, alpha: 0.52 });
      dot.moveTo(TILE_WIDTH_HALF - 9, 0).lineTo(TILE_WIDTH_HALF - 20, 5).stroke({ color: 0x7df9ff, width: 1, alpha: 0.52 });
      dot.moveTo(-8, -TILE_HEIGHT_HALF + 8).lineTo(0, -TILE_HEIGHT_HALF + 4).lineTo(8, -TILE_HEIGHT_HALF + 8).stroke({ color: 0xffeb7a, width: 1, alpha: 0.42 });
      dot.moveTo(-7, 0).lineTo(0, -3).lineTo(7, 0).lineTo(0, 3).lineTo(-7, 0).stroke({ color: 0x7df9ff, width: 1, alpha: 0.34 });
    } else {
      dot.circle(0, 0, 4).fill({ color: 0xffeb7a, alpha: 0.94 });
    }
    container.addChild(dot);
  }
  return container;
};
