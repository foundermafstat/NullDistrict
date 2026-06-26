import { describe, expect, it } from "vitest";
import type { WorldMap, WorldTile } from "@nft-dnd/shared";
import { createWalkableSet, findPath } from "./pathfinding";

const makeWorld = (blocked: Array<[number, number]> = []): WorldMap => {
  const blockedSet = new Set(blocked.map(([x, y]) => `${x}:${y}`));
  const tiles: WorldTile[] = [];
  for (let y = 0; y < 5; y += 1) {
    for (let x = 0; x < 5; x += 1) {
      tiles.push({
        x,
        y,
        type: blockedSet.has(`${x}:${y}`) ? "Water" : "Grass",
        biome: "meadow",
        elevation: 0,
        walkable: !blockedSet.has(`${x}:${y}`)
      });
    }
  }
  return { width: 5, height: 5, seed: "test", tiles, spawnPoints: [{ x: 0, y: 0 }], objects: [], npcs: [] };
};

describe("pathfinding", () => {
  it("finds a straight path", () => {
    expect(findPath(makeWorld(), { x: 0, y: 0 }, { x: 2, y: 0 })).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 }
    ]);
  });

  it("uses diagonal steps when clear", () => {
    expect(findPath(makeWorld(), { x: 0, y: 0 }, { x: 2, y: 2 })).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 2 }
    ]);
  });

  it("routes around blockers", () => {
    const path = findPath(makeWorld([[1, 0]]), { x: 0, y: 0 }, { x: 2, y: 0 });
    expect(path.map((tile) => `${tile.x}:${tile.y}`)).not.toContain("1:0");
    expect(path.at(-1)).toEqual({ x: 2, y: 0 });
  });

  it("blocks every occupied footprint tile", () => {
    const world = makeWorld();
    world.objects = [
      {
        id: "gate",
        kind: "door",
        label: "Ruin Gate",
        blocking: true,
        action: "Inspect",
        x: 2,
        y: 2,
        footprint: [
          { x: 1, y: 3 },
          { x: 2, y: 2 },
          { x: 3, y: 1 }
        ]
      }
    ];

    const walkable = createWalkableSet(world);
    expect(walkable.has("1:3")).toBe(false);
    expect(walkable.has("2:2")).toBe(false);
    expect(walkable.has("3:1")).toBe(false);
  });

  it("keeps opened blocking objects unavailable for movement", () => {
    const world = makeWorld();
    world.objects = [
      {
        id: "chest",
        kind: "chest",
        label: "Old Road Chest",
        blocking: true,
        action: "Open",
        opened: true,
        x: 1,
        y: 0
      }
    ];

    expect(findPath(world, { x: 0, y: 0 }, { x: 1, y: 0 })).toEqual([]);
  });
});
