import type { ChunkCoord, TileCoord, WorldMap, WorldTile } from "@nft-dnd/shared";

export const CHUNK_SIZE = 16;

export const getChunkCoord = (coord: TileCoord): ChunkCoord => ({
  x: Math.floor(coord.x / CHUNK_SIZE),
  y: Math.floor(coord.y / CHUNK_SIZE)
});

export const chunkKey = (coord: ChunkCoord) => `${coord.x}:${coord.y}`;

export const getChunkTiles = (world: WorldMap, chunk: ChunkCoord): WorldTile[] => {
  const minX = chunk.x * CHUNK_SIZE;
  const minY = chunk.y * CHUNK_SIZE;
  return world.tiles.filter(
    (tile) =>
      tile.x >= minX &&
      tile.x < minX + CHUNK_SIZE &&
      tile.y >= minY &&
      tile.y < minY + CHUNK_SIZE
  );
};

export const getVisibleChunkKeys = (
  center: TileCoord,
  world: Pick<WorldMap, "width" | "height">,
  renderDistance = 2
) => {
  const centerChunk = getChunkCoord(center);
  const maxChunkX = Math.ceil(world.width / CHUNK_SIZE) - 1;
  const maxChunkY = Math.ceil(world.height / CHUNK_SIZE) - 1;
  const keys = new Set<string>();

  for (let y = centerChunk.y - renderDistance; y <= centerChunk.y + renderDistance; y += 1) {
    for (let x = centerChunk.x - renderDistance; x <= centerChunk.x + renderDistance; x += 1) {
      if (x >= 0 && y >= 0 && x <= maxChunkX && y <= maxChunkY) {
        keys.add(chunkKey({ x, y }));
      }
    }
  }

  return keys;
};
