export type WorldSeed = string;

export type TileType =
  | "Grass"
  | "Dirt"
  | "Shore"
  | "Stone"
  | "Water"
  | "Road"
  | "Ruins"
  | "TreeBlocker"
  | "Campfire"
  | "Chest"
  | "Door";

export type BiomeType = "meadow" | "forest" | "wetland" | "highlands" | "ruins";

export type SurfaceType =
  | "short-grass"
  | "tall-grass"
  | "flower"
  | "oak"
  | "pine"
  | "reed"
  | "stone"
  | "herb";

export type TileCoord = {
  x: number;
  y: number;
};

export type ChunkCoord = {
  x: number;
  y: number;
};

export type WorldTile = TileCoord & {
  type: TileType;
  biome: BiomeType;
  surface?: SurfaceType;
  elevation: number;
  walkable: boolean;
};

export type InteractiveObjectKind =
  | "campfire"
  | "chest"
  | "door"
  | "building"
  | "vehicle"
  | "resource"
  | "enemy";

export type VehicleDirection = "ne" | "nw" | "se" | "sw";

export type InteractiveObject = TileCoord & {
  id: string;
  kind: InteractiveObjectKind;
  label: string;
  blocking: boolean;
  footprint?: TileCoord[];
  vehicleDirection?: VehicleDirection;
  vehicleVariant?: number;
  action: "Inspect" | "Open" | "Talk" | "Attack";
  opened?: boolean;
  hp?: number;
  maxHp?: number;
};

export type WorldMap = {
  width: number;
  height: number;
  seed: WorldSeed;
  tiles: WorldTile[];
  spawnPoints: TileCoord[];
  objects: InteractiveObject[];
  npcs: import("./npc").NpcState[];
};

export const tileKey = (coord: TileCoord) => `${coord.x}:${coord.y}`;
