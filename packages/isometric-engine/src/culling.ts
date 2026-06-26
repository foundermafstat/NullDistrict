import type { TileCoord, WorldMap } from "@nft-dnd/shared";
import { getVisibleChunkKeys } from "./chunkManager";

export const shouldRenderChunk = (chunkKey: string, center: TileCoord, world: WorldMap, renderDistance: number) =>
  getVisibleChunkKeys(center, world, renderDistance).has(chunkKey);
