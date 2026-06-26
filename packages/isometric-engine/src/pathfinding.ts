import type { InteractiveObject, TileCoord, WorldMap, WorldTile } from "@nft-dnd/shared";
import { tileKey } from "@nft-dnd/shared";

const neighbors = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
  { x: 1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: -1, y: -1 }
];

const heuristic = (a: TileCoord, b: TileCoord) => {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
};

export const createWalkableSet = (world: WorldMap, objects: InteractiveObject[] = world.objects) => {
  const set = new Set(
    world.tiles.filter((tile) => tile.walkable).map((tile) => tileKey(tile))
  );
  for (const object of objects) {
    if (isObjectBlocking(object)) {
      for (const tile of getObjectFootprint(object)) {
        set.delete(tileKey(tile));
      }
    }
  }
  return set;
};

export const getObjectFootprint = (object: InteractiveObject): TileCoord[] =>
  object.footprint?.length ? object.footprint : [{ x: object.x, y: object.y }];

export const isObjectBlocking = (object: InteractiveObject) => object.blocking && object.hp !== 0;

export const findPath = (
  world: WorldMap,
  start: TileCoord,
  goal: TileCoord,
  objects: InteractiveObject[] = world.objects
): TileCoord[] => {
  const walkable = createWalkableSet(world, objects);
  if (!walkable.has(tileKey(goal))) return [];

  const open = new Set([tileKey(start)]);
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>([[tileKey(start), 0]]);
  const fScore = new Map<string, number>([[tileKey(start), heuristic(start, goal)]]);
  const coordByKey = new Map<string, TileCoord>([[tileKey(start), start]]);

  while (open.size > 0) {
    const currentKey = [...open].sort((a, b) => (fScore.get(a) ?? Infinity) - (fScore.get(b) ?? Infinity))[0];
    const current = coordByKey.get(currentKey);
    if (!current) break;
    if (currentKey === tileKey(goal)) {
      const path = [current];
      let trace = currentKey;
      while (cameFrom.has(trace)) {
        trace = cameFrom.get(trace)!;
        path.unshift(coordByKey.get(trace)!);
      }
      return path;
    }

    open.delete(currentKey);
    for (const offset of neighbors) {
      const next = { x: current.x + offset.x, y: current.y + offset.y };
      const nextKey = tileKey(next);
      if (!walkable.has(nextKey)) continue;
      const diagonal = offset.x !== 0 && offset.y !== 0;
      if (
        diagonal &&
        (
          !walkable.has(tileKey({ x: current.x + offset.x, y: current.y })) ||
          !walkable.has(tileKey({ x: current.x, y: current.y + offset.y }))
        )
      ) continue;

      const tentative = (gScore.get(currentKey) ?? Infinity) + (diagonal ? Math.SQRT2 : 1);
      if (tentative < (gScore.get(nextKey) ?? Infinity)) {
        coordByKey.set(nextKey, next);
        cameFrom.set(nextKey, currentKey);
        gScore.set(nextKey, tentative);
        fScore.set(nextKey, tentative + heuristic(next, goal));
        open.add(nextKey);
      }
    }
  }

  return [];
};

export const nearestAdjacentWalkable = (
  world: WorldMap,
  from: TileCoord,
  target: TileCoord,
  objects: InteractiveObject[] = world.objects
) => {
  const candidates = neighbors.map((offset) => ({ x: target.x + offset.x, y: target.y + offset.y }));
  return candidates
    .map((candidate) => ({
      candidate,
      path: findPath(world, from, candidate, objects)
    }))
    .filter((item) => item.path.length > 0)
    .sort((a, b) => a.path.length - b.path.length)[0];
};

export const getTile = (world: WorldMap, coord: TileCoord): WorldTile | undefined =>
  world.tiles[coord.y * world.width + coord.x];
