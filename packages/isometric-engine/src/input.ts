import type { TileCoord } from "@nft-dnd/shared";
import type { Container, FederatedPointerEvent } from "pixi.js";
import { screenToTile } from "./isoMath";

export const pointerToTile = (event: FederatedPointerEvent, root: Container): TileCoord => {
  const local = root.toLocal(event.global);
  return screenToTile({ x: local.x, y: local.y });
};
