import type {
  BiomeType,
  InteractiveObject,
  NpcState,
  SurfaceType,
  TileCoord,
  TileType,
  VehicleDirection,
  WorldMap,
  WorldTile
} from "@nft-dnd/shared";
import { createRandom, fractalNoise, hashNoise } from "./terrainNoise";

type TerrainSample = {
  type: TileType;
  biome: BiomeType;
  surface?: SurfaceType;
  height: number;
};

const SLOPE_WIDTH_CELLS = 64;
const SLOPE_RADIUS_CELLS = SLOPE_WIDTH_CELLS / 2;
const UPLAND_HEIGHT = 0.68;
const MID_LEVEL_THRESHOLD = 0.02;
const TOP_LEVEL_THRESHOLD = 0.55;

const roadDistance = (x: number, y: number, width: number) =>
  Math.min(Math.abs(x - y), Math.abs(x + y - Math.floor(width * 0.92)));

const biomeFor = (height: number, moisture: number, x: number, y: number, width: number, heightLimit: number): BiomeType => {
  const ruinZone = x > width * 0.58 && y < heightLimit * 0.45;
  if (ruinZone) return "ruins";
  if (height < 0.31) return "wetland";
  if (height > UPLAND_HEIGHT) return "highlands";
  if (moisture > 0.58) return "forest";
  return "meadow";
};

const surfaceFor = (
  seed: string,
  x: number,
  y: number,
  type: TileType,
  biome: BiomeType,
  vegetation: number
): SurfaceType | undefined => {
  if (type === "Water" || type === "Road" || type === "Ruins") return undefined;
  const density = hashNoise(`${seed}:density`, x, y);

  if (type === "TreeBlocker") return biome === "highlands" ? "pine" : "oak";
  if (type === "Stone") return density < 0.2 ? "stone" : undefined;
  if (biome === "wetland") return vegetation > 0.58 && density < 0.42 ? "reed" : undefined;
  if (biome === "forest") {
    if (vegetation > 0.62 && density < 0.22) return "tall-grass";
    if (vegetation > 0.54 && density < 0.12) return "herb";
    return undefined;
  }
  if (biome === "meadow") {
    if (vegetation > 0.6 && density < 0.24) return "flower";
    if (vegetation > 0.46 && density < 0.34) return "short-grass";
  }
  return vegetation > 0.66 && density < 0.18 ? "stone" : undefined;
};

const terrainFor = (seed: string, x: number, y: number, width: number, heightLimit: number): TerrainSample => {
  const edgeWater = x < 2 || y < 2 || x > width - 3 || y > heightLimit - 3;
  const height = fractalNoise(`${seed}:height`, x, y, 42, 5);
  const moisture = fractalNoise(`${seed}:moisture`, x + 1517, y - 913, 34, 4);
  const vegetation = fractalNoise(`${seed}:vegetation`, x - 419, y + 827, 18, 4);
  const detail = hashNoise(`${seed}:detail`, x, y);
  const road = roadDistance(x, y, width) <= 1 && height > 0.28;
  const biome = biomeFor(height, moisture, x, y, width, heightLimit);

  let type: TileType = "Grass";
  if (edgeWater || height < 0.24) type = "Water";
  else if (height < 0.31) type = "Shore";
  else if (road) type = "Road";
  else if (biome === "ruins" && detail > 0.38) type = "Ruins";
  else if (height > 0.74 && detail > 0.42) type = "Stone";
  else if (biome === "forest" && vegetation > 0.64 && detail < 0.22) type = "TreeBlocker";
  else if (moisture < 0.32) type = "Dirt";

  return {
    type,
    biome,
    surface: surfaceFor(seed, x, y, type, biome, vegetation),
    height
  };
};

const isLandElevationType = (type: TileType) => type !== "Water" && type !== "Shore";

const isLocalMountainPeak = (samples: Array<TerrainSample & TileCoord>, sample: TerrainSample & TileCoord, width: number, height: number) => {
  const minX = Math.max(0, sample.x - 1);
  const maxX = Math.min(width - 1, sample.x + 1);
  const minY = Math.max(0, sample.y - 1);
  const maxY = Math.min(height - 1, sample.y + 1);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (x === sample.x && y === sample.y) continue;
      if (samples[y * width + x].height > sample.height) return false;
    }
  }

  return true;
};

const mountainCentersFor = (samples: Array<TerrainSample & TileCoord>, width: number, height: number) => {
  const candidates = samples
    .filter((sample) => isLandElevationType(sample.type) && sample.height >= UPLAND_HEIGHT && isLocalMountainPeak(samples, sample, width, height))
    .sort((a, b) => b.height - a.height);
  const centers: TileCoord[] = [];

  for (const candidate of candidates) {
    const farEnough = centers.every((center) => Math.hypot(candidate.x - center.x, candidate.y - center.y) >= SLOPE_RADIUS_CELLS);
    if (farEnough) centers.push({ x: candidate.x, y: candidate.y });
  }

  return centers;
};

const mountainScoreAt = (seed: string, sample: TerrainSample & TileCoord, centers: TileCoord[]) => {
  let score = 0;

  for (const center of centers) {
    const distance = Math.hypot(sample.x - center.x, sample.y - center.y);
    const edgeNoise = (fractalNoise(`${seed}:mountain-edge`, sample.x + center.x, sample.y - center.y, 16, 3) - 0.5) * 0.12;
    score = Math.max(score, 1 - distance / SLOPE_RADIUS_CELLS + edgeNoise);
  }

  return score;
};

const assignElevations = (seed: string, samples: Array<TerrainSample & TileCoord>, width: number, height: number) => {
  const elevations: number[] = samples.map((sample) => (sample.type === "Water" ? -1 : 0));
  const centers = mountainCentersFor(samples, width, height);

  for (const [index, sample] of samples.entries()) {
    if (!isLandElevationType(sample.type)) continue;
    const score = mountainScoreAt(seed, sample, centers);
    if (score >= TOP_LEVEL_THRESHOLD) elevations[index] = 2;
    else if (score >= MID_LEVEL_THRESHOLD) elevations[index] = 1;
  }

  return elevations;
};

const isWalkableType = (type: TileType) => !["Water", "TreeBlocker"].includes(type);
const GATE_FOOTPRINT_OFFSETS: TileCoord[] = [
  { x: -1, y: 1 },
  { x: 0, y: 0 },
  { x: 1, y: -1 }
];
const DATA_BLOCK_PLACEMENT_OFFSETS: TileCoord[] = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: 8 }, (_, col) => ({ x: col - 3, y: row - 7 }))
).flat();
const DATA_BLOCK_FOOTPRINT_ROWS: Array<[number, number, number]> = [
  [-14, -22, -3],
  [-13, -22, -2],
  [-12, -21, -1],
  [-11, -20, 1],
  [-10, -19, 2],
  [-9, -18, 2],
  [-8, -17, 2],
  [-7, -16, 2],
  [-6, -16, 2],
  [-5, -16, 2],
  [-4, -15, 0],
  [-3, -14, 0],
  [-2, -13, 0],
  [-1, -13, 0],
  [0, -8, -2]
];
const DATA_BLOCK_FOOTPRINT_OFFSETS: TileCoord[] = DATA_BLOCK_FOOTPRINT_ROWS.flatMap(([y, fromX, toX]) =>
  Array.from({ length: toX - fromX + 1 }, (_, index) => ({ x: fromX + index, y }))
);
const VEHICLE_DIRECTIONS: VehicleDirection[] = ["ne", "nw", "se", "sw"];
const VEHICLE_NAMES = ["Runner", "Courier", "Ranger", "Night Coupe", "Utility Rig", "Police Interceptor"];
const vehicleFootprintFor = (origin: TileCoord, direction: VehicleDirection): TileCoord[] => {
  const offsets = direction === "ne" || direction === "sw"
    ? [
        { x: 0, y: 0 },
        { x: 1, y: -1 },
        { x: 2, y: -2 },
        { x: 0, y: 1 },
        { x: 1, y: 0 },
        { x: 2, y: -1 }
      ]
    : [
        { x: 0, y: 0 },
        { x: -1, y: -1 },
        { x: -2, y: -2 },
        { x: 1, y: 0 },
        { x: 0, y: -1 },
        { x: -1, y: -2 }
      ];
  return offsets.map((offset) => ({ x: origin.x + offset.x, y: origin.y + offset.y }));
};

const hasVisibleSlopeNear = (tile: WorldTile, tileByKey: Map<string, WorldTile>, radius = 18) => {
  const counts: Record<number, number> = {};

  for (let y = tile.y - radius; y <= tile.y + radius; y += 1) {
    for (let x = tile.x - radius; x <= tile.x + radius; x += 1) {
      const nearby = tileByKey.get(`${x}:${y}`);
      if (nearby && nearby.type !== "Water") counts[nearby.elevation] = (counts[nearby.elevation] ?? 0) + 1;
    }
  }

  return (counts[0] ?? 0) >= 80 && (counts[1] ?? 0) >= 80 && (counts[2] ?? 0) >= 20;
};

const findSpawn = (tiles: WorldTile[], width: number, height: number): TileCoord => {
  const center = { x: Math.floor(width / 2), y: Math.floor(height / 2) };
  const tileByKey = new Map(tiles.map((tile) => [`${tile.x}:${tile.y}`, tile]));
  const sorted = [...tiles].sort(
    (a, b) =>
      Math.abs(a.x - center.x) +
      Math.abs(a.y - center.y) -
      (Math.abs(b.x - center.x) + Math.abs(b.y - center.y))
  );
  const tile =
    sorted.find((item) => item.walkable && item.type !== "Stone" && hasVisibleSlopeNear(item, tileByKey)) ??
    sorted.find((item) => item.walkable && item.type !== "Stone") ??
    sorted[0];
  return { x: tile.x, y: tile.y };
};

const nearestOpen = (tiles: WorldTile[], desired: TileCoord, canUse: (tile: WorldTile) => boolean = () => true) =>
  [...tiles]
    .filter((tile) => tile.walkable && canUse(tile))
    .sort(
      (a, b) =>
        Math.abs(a.x - desired.x) +
        Math.abs(a.y - desired.y) -
        (Math.abs(b.x - desired.x) + Math.abs(b.y - desired.y))
    )[0];

const createNpcs = (tiles: WorldTile[], spawn: TileCoord): NpcState[] => {
  const defaultChoices: NpcState["choices"] = [
    { id: "ask", label: "Ask", effect: "ask" },
    { id: "accept", label: "Accept Quest", effect: "acceptQuest" },
    { id: "leave", label: "Leave", effect: "leave" }
  ];
  const animalChoices: NpcState["choices"] = [
    { id: "observe", label: "Observe", effect: "ask" },
    { id: "leave", label: "Leave", effect: "leave" }
  ];
  const seeds = [
    {
      id: "old-mason",
      name: "Old Mason",
      role: "Road Keeper",
      dialogue: "The old road to the ruins is unsafe. Clear the goblins and I will mark a safer path.",
      offset: { x: 2, y: -4 },
      choices: defaultChoices
    },
    {
      id: "rune-scout",
      name: "Rune Scout",
      role: "Cartographer",
      dialogue: "The stones still remember where the gate used to be.",
      offset: { x: 5, y: 0 },
      choices: defaultChoices
    },
    {
      id: "camp-warden",
      name: "Camp Warden",
      role: "Quartermaster",
      dialogue: "Keep your pack light and your blade close.",
      offset: { x: 8, y: 4 },
      choices: defaultChoices
    },
    {
      id: "river-hermit",
      name: "River Hermit",
      role: "Guide",
      dialogue: "Water splits the ruins into lies and truth.",
      offset: { x: 11, y: -4 },
      choices: defaultChoices
    },
    {
      id: "ash-apprentice",
      name: "Ash Apprentice",
      role: "Novice Mage",
      dialogue: "The campfire listens when the fog gets close.",
      offset: { x: 14, y: 0 },
      choices: defaultChoices
    },
    {
      id: "dark-wanderer",
      name: "Dark Wanderer",
      role: "Stranger",
      dialogue: "The old roads are safer when no one remembers your name.",
      offset: { x: 4, y: 8 },
      choices: defaultChoices
    },
    {
      id: "animal-camel",
      name: "Camel",
      role: "Animal",
      dialogue: "The camel watches the road and shifts its weight.",
      offset: { x: -5, y: -5 },
      choices: animalChoices
    },
    {
      id: "animal-chicken",
      name: "Chicken",
      role: "Animal",
      dialogue: "The chicken pecks at the dust.",
      offset: { x: -3, y: 3 },
      choices: animalChoices
    },
    {
      id: "animal-cow",
      name: "Cow",
      role: "Animal",
      dialogue: "The cow grazes near the old road.",
      offset: { x: -7, y: 5 },
      choices: animalChoices
    },
    {
      id: "animal-spider",
      name: "Spider",
      role: "Animal",
      dialogue: "The spider waits low against the grass.",
      offset: { x: 6, y: 7 },
      choices: animalChoices
    }
  ];

  return seeds.map(({ id, name, role, dialogue, offset, choices }) => {
    const tile = nearestOpen(tiles, { x: spawn.x + offset.x, y: spawn.y + offset.y });
    return {
      id,
      name,
      role,
      dialogue,
      x: tile.x,
      y: tile.y,
      choices
    };
  });
};

const createObjects = (tiles: WorldTile[], spawn: TileCoord, seed: string): InteractiveObject[] => {
  const random = createRandom(`${seed}:objects`);
  const tileByKey = new Map(tiles.map((tile) => [`${tile.x}:${tile.y}`, tile]));
  const fixed: Array<Omit<InteractiveObject, "x" | "y" | "footprint"> & { desired: TileCoord; footprintOffsets?: TileCoord[]; placementOffsets?: TileCoord[] }> = [
    {
      id: "campfire-1",
      kind: "campfire",
      label: "Warm Campfire",
      blocking: false,
      action: "Inspect",
      desired: { x: spawn.x - 2, y: spawn.y - 2 }
    },
    {
      id: "chest-1",
      kind: "chest",
      label: "Old Road Chest",
      blocking: true,
      action: "Open",
      opened: false,
      desired: { x: spawn.x + 5, y: spawn.y + 1 }
    },
    {
      id: "door-1",
      kind: "door",
      label: "Ruin Gate",
      blocking: true,
      action: "Inspect",
      footprintOffsets: GATE_FOOTPRINT_OFFSETS,
      desired: { x: spawn.x + 8, y: spawn.y - 8 }
    },
    {
      id: "building-data-block-1",
      kind: "building",
      label: "Data Block",
      blocking: true,
      action: "Inspect",
      footprintOffsets: DATA_BLOCK_FOOTPRINT_OFFSETS,
      placementOffsets: DATA_BLOCK_PLACEMENT_OFFSETS,
      desired: { x: spawn.x - 15, y: spawn.y - 11 }
    },
    {
      id: "enemy-1",
      kind: "enemy",
      label: "Goblin Scout",
      blocking: true,
      action: "Attack",
      hp: 36,
      maxHp: 36,
      desired: { x: spawn.x - 8, y: spawn.y + 8 }
    }
  ];

  const objects = fixed.map(({ desired, footprintOffsets, placementOffsets, ...item }) => {
    const requiredOffsets = placementOffsets ?? footprintOffsets;
    const tile = nearestOpen(tiles, desired, (candidate) =>
      !requiredOffsets?.some((offset) => !tileByKey.get(`${candidate.x + offset.x}:${candidate.y + offset.y}`)?.walkable)
    );
    const footprint = footprintOffsets?.map((offset) => ({ x: tile.x + offset.x, y: tile.y + offset.y }));
    return { ...item, x: tile.x, y: tile.y, ...(footprint ? { footprint } : {}) };
  });
  while (objects.length < 10) {
    const tile = nearestOpen(tiles, {
      x: Math.floor(random() * 54) + 5,
      y: Math.floor(random() * 54) + 5
    });
    objects.push({
      id: `resource-${objects.length}`,
      kind: "resource",
      label: "Moon Herb",
      blocking: false,
      action: "Inspect",
      x: tile.x,
      y: tile.y
    });
  }

  const occupied = new Set(objects.flatMap((object) => (object.footprint?.length ? object.footprint : [object]).map((coord) => `${coord.x}:${coord.y}`)));
  const vehicleCount = 6;

  for (let index = 0; index < vehicleCount; index += 1) {
    const direction = VEHICLE_DIRECTIONS[index % VEHICLE_DIRECTIONS.length];
    const desired = {
      x: spawn.x + Math.floor(random() * 22) - 9,
      y: spawn.y + Math.floor(random() * 22) - 9
    };
    const tile = nearestOpen(tiles, desired, (candidate) => {
      const footprint = vehicleFootprintFor(candidate, direction);
      return footprint.every((coord) => {
        const footprintTile = tileByKey.get(`${coord.x}:${coord.y}`);
        return footprintTile?.walkable && !occupied.has(`${coord.x}:${coord.y}`);
      });
    });
    const footprint = vehicleFootprintFor(tile, direction);

    for (const coord of footprint) occupied.add(`${coord.x}:${coord.y}`);
    objects.push({
      id: `vehicle-${index + 1}`,
      kind: "vehicle",
      label: VEHICLE_NAMES[index],
      blocking: true,
      action: "Inspect",
      x: tile.x,
      y: tile.y,
      footprint,
      vehicleDirection: direction,
      vehicleVariant: index
    });
  }

  return objects;
};

export const generateWorld = (seed = "nft-dnd-prototype", width = 96, height = 96): WorldMap => {
  const samples: Array<TerrainSample & TileCoord> = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      samples.push({
        x,
        y,
        ...terrainFor(seed, x, y, width, height)
      });
    }
  }

  const elevations = assignElevations(seed, samples, width, height);
  const tiles: WorldTile[] = samples.map((sample, index) => ({
    x: sample.x,
    y: sample.y,
    type: sample.type,
    biome: sample.biome,
    surface: sample.surface,
    elevation: elevations[index],
    walkable: isWalkableType(sample.type)
  }));

  const spawn = findSpawn(tiles, width, height);
  const objects = createObjects(tiles, spawn, seed);
  const npcs = createNpcs(tiles, spawn);

  return {
    width,
    height,
    seed,
    tiles,
    spawnPoints: [spawn],
    objects,
    npcs
  };
};
