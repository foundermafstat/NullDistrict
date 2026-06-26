import { describe, expect, it } from "vitest";
import { generateWorld } from "./generateWorld";

const mapHash = (seed: string) =>
  generateWorld(seed, 32, 32)
    .tiles.map((tile) => tile.type[0])
    .join("");

describe("generateWorld", () => {
  it("is deterministic for the same seed", () => {
    expect(mapHash("same")).toEqual(mapHash("same"));
  });

  it("changes terrain for different seeds", () => {
    expect(mapHash("a")).not.toEqual(mapHash("b"));
  });

  it("places spawn on a walkable tile", () => {
    const world = generateWorld("spawn", 32, 32);
    const spawn = world.spawnPoints[0];
    const tile = world.tiles.find((item) => item.x === spawn.x && item.y === spawn.y);
    expect(tile?.walkable).toBe(true);
  });

  it("does not place objects in water", () => {
    const world = generateWorld("objects", 32, 32);
    for (const object of world.objects) {
      const tile = world.tiles.find((item) => item.x === object.x && item.y === object.y);
      expect(tile?.type).not.toBe("Water");
    }
  });

  it("places the ruin gate on a three-tile footprint", () => {
    const world = generateWorld("gate-footprint", 96, 96);
    const gate = world.objects.find((object) => object.kind === "door");

    expect(gate?.footprint).toEqual([
      { x: gate!.x - 1, y: gate!.y + 1 },
      { x: gate!.x, y: gate!.y },
      { x: gate!.x + 1, y: gate!.y - 1 }
    ]);
    expect(gate?.footprint?.every((coord) => world.tiles[coord.y * world.width + coord.x]?.walkable)).toBe(true);
  });

  it("keeps the data block footprint aligned with the visible building body", () => {
    const world = generateWorld("old-road-ruins", 96, 96);
    const building = world.objects.find((object) => object.kind === "building");
    const footprint = new Set(building?.footprint?.map((coord) => `${coord.x}:${coord.y}`));

    expect(footprint.has(`${building!.x - 15}:${building!.y - 4}`)).toBe(true);
    expect(footprint.has(`${building!.x + 2}:${building!.y - 2}`)).toBe(false);
    expect(footprint.has(`${building!.x + 2}:${building!.y - 1}`)).toBe(false);
  });

  it("adds biome and surface data for renderer chunks", () => {
    const world = generateWorld("surfaces", 48, 48);
    expect(world.tiles.every((tile) => tile.biome)).toBe(true);
    expect(world.tiles.some((tile) => tile.surface)).toBe(true);
  });

  it("keeps tree blocker tiles unavailable for movement", () => {
    const treeBlockers = Array.from({ length: 12 }, (_, index) => generateWorld(`tree-blockers-${index}`, 96, 96))
      .flatMap((world) => world.tiles)
      .filter((tile) => tile.type === "TreeBlocker");

    expect(treeBlockers.length).toBeGreaterThan(0);
    expect(treeBlockers.every((tile) => !tile.walkable)).toBe(true);
  });

  it("places vehicles with varied isometric directions on walkable footprints", () => {
    const world = generateWorld("vehicles", 96, 96);
    const vehicles = world.objects.filter((object) => object.kind === "vehicle");
    const directions = new Set(vehicles.map((vehicle) => vehicle.vehicleDirection));

    expect(vehicles.length).toBe(6);
    expect(directions.size).toBe(4);
    expect(vehicles.every((vehicle) => vehicle.blocking)).toBe(true);
    expect(vehicles.every((vehicle) =>
      vehicle.footprint?.every((coord) => world.tiles[coord.y * world.width + coord.x]?.walkable)
    )).toBe(true);
  });

  it("creates broad three-level slope bands around upland terrain", () => {
    const world = generateWorld("slopes", 96, 96);
    const landElevations = new Set(
      world.tiles
        .filter((tile) => tile.type !== "Water")
        .map((tile) => tile.elevation)
    );
    const levelOneTiles = world.tiles.filter((tile) => tile.elevation === 1);
    const levelTwoTiles = world.tiles.filter((tile) => tile.elevation === 2);
    const levelZeroTiles = world.tiles.filter((tile) => tile.type !== "Water" && tile.elevation === 0);

    expect([...landElevations].every((elevation) => [0, 1, 2].includes(elevation))).toBe(true);
    expect(levelOneTiles.length).toBeGreaterThan(0);
    expect(levelTwoTiles.length).toBeGreaterThan(0);
    expect(levelZeroTiles.length).toBeGreaterThan(levelOneTiles.length);
    expect(levelOneTiles.length).toBeGreaterThan(levelTwoTiles.length);
  });
});
