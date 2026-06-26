import type { SurfaceType, VehicleDirection } from "@nft-dnd/shared";
import { Rectangle, Texture } from "pixi.js";

export const ENVIRONMENT_SPRITE_ATLAS_SRC = "/assets/sprites/environment/dark-fantasy-nature-atlas.png";
export const CAMPFIRE_SPRITE_ATLAS_SRC = "/assets/sprites/environment/dark-fantasy-campfire-8.png";
export const ENVIRONMENT_OBJECT_SPRITE_SRCS = {
  chest: "/assets/sprites/environment/dark-fantasy-road-chest.png",
  door: "/assets/sprites/environment/dark-fantasy-ruin-gate.png",
  building: "/assets/sprites/environment/buildings/dark-cyberpunk-building-02-data-block.webp"
} as const;
export const VEHICLE_SPRITE_SRCS: Record<VehicleDirection, string> = {
  ne: "/assets/sprites/vehicles/isometric-vehicles-facing-ne.webp",
  nw: "/assets/sprites/vehicles/isometric-vehicles-facing-nw.webp",
  se: "/assets/sprites/vehicles/isometric-vehicles-facing-se.webp",
  sw: "/assets/sprites/vehicles/isometric-vehicles-facing-sw.webp"
};

export type EnvironmentObjectSpriteKind = keyof typeof ENVIRONMENT_OBJECT_SPRITE_SRCS;

export type EnvironmentSpritePack = {
  surfaces: Partial<Record<SurfaceType, Texture>>;
  campfire: Texture[];
  objects: Partial<Record<EnvironmentObjectSpriteKind, Texture>>;
  vehicles: Partial<Record<VehicleDirection, Texture[]>>;
};

const surfaceCells: Record<SurfaceType, { col: number; row: number }> = {
  "short-grass": { col: 0, row: 0 },
  "tall-grass": { col: 1, row: 0 },
  reed: { col: 2, row: 0 },
  herb: { col: 3, row: 0 },
  flower: { col: 0, row: 1 },
  stone: { col: 1, row: 1 },
  oak: { col: 2, row: 1 },
  pine: { col: 3, row: 1 }
};

const frameFromCell = (atlas: Texture, cellWidth: number, cellHeight: number, col: number, row: number) =>
  new Texture({
    source: atlas.source,
    frame: new Rectangle(col * cellWidth, row * cellHeight, cellWidth, cellHeight)
  });

const createCampfireFrames = (atlas: Texture) => {
  const cellWidth = Math.floor(atlas.width / 8);
  return Array.from({ length: 8 }, (_, col) =>
    new Texture({
      source: atlas.source,
      frame: new Rectangle(col * cellWidth, 0, cellWidth, atlas.height)
    })
  );
};

const createVehicleFrames = (sheet: Texture) => {
  const cellWidth = Math.floor(sheet.width / 3);
  const cellHeight = Math.floor(sheet.height / 2);
  return Array.from({ length: 6 }, (_, index) =>
    frameFromCell(sheet, cellWidth, cellHeight, index % 3, Math.floor(index / 3))
  );
};

export const createEnvironmentSpritePack = (
  atlas: Texture,
  campfireAtlas?: Texture,
  objectTextures: Partial<Record<EnvironmentObjectSpriteKind, Texture>> = {},
  vehicleSheets: Partial<Record<VehicleDirection, Texture>> = {}
): EnvironmentSpritePack => {
  const cellWidth = Math.floor(atlas.width / 4);
  const cellHeight = Math.floor(atlas.height / 3);
  const surfaces: EnvironmentSpritePack["surfaces"] = {};

  for (const [surface, cell] of Object.entries(surfaceCells) as Array<[SurfaceType, { col: number; row: number }]>) {
    surfaces[surface] = frameFromCell(atlas, cellWidth, cellHeight, cell.col, cell.row);
  }

  return {
    surfaces,
    campfire: campfireAtlas
      ? createCampfireFrames(campfireAtlas)
      : [0, 1, 2, 3].map((col) => frameFromCell(atlas, cellWidth, cellHeight, col, 2)),
    objects: objectTextures,
    vehicles: Object.fromEntries(
      Object.entries(vehicleSheets).map(([direction, sheet]) => [direction, sheet ? createVehicleFrames(sheet) : undefined])
    )
  };
};
