import type { SurfaceType, TileType, WorldTile } from "@nft-dnd/shared";
import { AnimatedSprite, Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { EnvironmentSpritePack } from "./environmentSprites";
import { TILE_ELEVATION_STEP, TILE_HEIGHT_HALF, TILE_WIDTH_HALF, tileToScreen } from "./isoMath";

export const TERRAIN_TILE_PACK_SRC = "/assets/terrain/dark-cyberpunk-terrain-tile-pack-v5.webp";

const texturedTileTypes = ["Grass", "Dirt", "Shore", "Stone", "Water", "Road", "Ruins", "TreeBlocker"] as const satisfies readonly TileType[];
type TexturedTileType = (typeof texturedTileTypes)[number];
const blendDirections = ["west", "north", "east", "south", "northWest", "northEast", "southEast", "southWest"] as const;
type TerrainBlendDirection = (typeof blendDirections)[number];

export type TerrainTexturePack = {
  base: Partial<Record<TileType, Texture[]>>;
  overlays: Partial<Record<TexturedTileType, Partial<Record<TerrainBlendDirection, Texture[]>>>>;
};

const terrainAtlasCells: Record<TexturedTileType, { col: number }> = {
  Grass: { col: 0 },
  Dirt: { col: 1 },
  Shore: { col: 2 },
  Stone: { col: 3 },
  Water: { col: 4 },
  Road: { col: 5 },
  Ruins: { col: 6 },
  TreeBlocker: { col: 7 }
};

const isTexturedTileType = (type: TileType): type is TexturedTileType =>
  (texturedTileTypes as readonly TileType[]).includes(type);

export const createTerrainTexturePack = (atlas: Texture): TerrainTexturePack => {
  const rowCount = blendDirections.length + 1;
  const baseCellHeight = 64;
  const cellHeight = atlas.height % (rowCount * baseCellHeight) === 0
    ? baseCellHeight
    : Math.floor(atlas.height / rowCount);
  const cellWidth = cellHeight * 2;
  const variantColumns = Math.max(1, Math.floor(atlas.width / (texturedTileTypes.length * cellWidth)));
  const variantRows = Math.max(1, Math.floor(atlas.height / (rowCount * cellHeight)));
  const variantCount = variantColumns * variantRows;
  const textures: TerrainTexturePack = { base: {}, overlays: {} };

  for (const type of texturedTileTypes) {
    const cell = terrainAtlasCells[type];
    textures.base[type] = Array.from({ length: variantCount }, (_, variant) => {
      const variantCol = variant % variantColumns;
      const variantRow = Math.floor(variant / variantColumns);
      return new Texture({
        source: atlas.source,
        frame: new Rectangle((cell.col * variantColumns + variantCol) * cellWidth, variantRow * rowCount * cellHeight, cellWidth, cellHeight)
      });
    });
    textures.overlays[type] = {};
    for (const [rowIndex, direction] of blendDirections.entries()) {
      textures.overlays[type][direction] = Array.from({ length: variantCount }, (_, variant) => {
        const variantCol = variant % variantColumns;
        const variantRow = Math.floor(variant / variantColumns);
        return new Texture({
          source: atlas.source,
          frame: new Rectangle((cell.col * variantColumns + variantCol) * cellWidth, (variantRow * rowCount + rowIndex + 1) * cellHeight, cellWidth, cellHeight)
        });
      });
    }
  }

  return textures;
};

const tileColors: Record<TileType, { fill: number; stroke: number; detail: number }> = {
  Grass: { fill: 0x315f2c, stroke: 0x1c351b, detail: 0x8ccf6a },
  Dirt: { fill: 0x6c5336, stroke: 0x3b2d1c, detail: 0xb38a4f },
  Shore: { fill: 0x7a704d, stroke: 0x3d3422, detail: 0xd8c36f },
  Stone: { fill: 0x66706c, stroke: 0x313735, detail: 0xa7b0aa },
  Water: { fill: 0x0d3f29, stroke: 0x061f15, detail: 0xa6ff2f },
  Road: { fill: 0x81775b, stroke: 0x3b3527, detail: 0xd5c58c },
  Ruins: { fill: 0x535e57, stroke: 0x262d2a, detail: 0x9aa69c },
  TreeBlocker: { fill: 0x22481d, stroke: 0x12270f, detail: 0x6ba34c },
  Campfire: { fill: 0x5d4527, stroke: 0x2c2114, detail: 0xffb84d },
  Chest: { fill: 0x6b431c, stroke: 0x2e1c0d, detail: 0xffd66b },
  Door: { fill: 0x4a4035, stroke: 0x231d18, detail: 0xa3875b }
};

export const getTilePalette = (type: TileType) => tileColors[type];

const visibleElevation = (tile?: WorldTile) => Math.max(0, tile?.elevation ?? 0);

type TileNeighbors = {
  north?: WorldTile;
  northEast?: WorldTile;
  east?: WorldTile;
  southEast?: WorldTile;
  south?: WorldTile;
  southWest?: WorldTile;
  west?: WorldTile;
  northWest?: WorldTile;
};

const diamond = [0, -TILE_HEIGHT_HALF, TILE_WIDTH_HALF, 0, 0, TILE_HEIGHT_HALF, -TILE_WIDTH_HALF, 0];

const edgeBlendMasks: Array<{ neighbor: TerrainBlendDirection; alpha: number }> = [
  { neighbor: "west", alpha: 0.94 },
  { neighbor: "north", alpha: 0.94 },
  { neighbor: "east", alpha: 0.9 },
  { neighbor: "south", alpha: 0.9 },
  { neighbor: "northWest", alpha: 0.82 },
  { neighbor: "northEast", alpha: 0.82 },
  { neighbor: "southEast", alpha: 0.78 },
  { neighbor: "southWest", alpha: 0.78 }
];

const addTileSprite = (container: Container, texture: Texture, tint = 0xffffff, alpha = 1) => {
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.scale.set(0.515);
  sprite.tint = tint;
  sprite.alpha = alpha;
  container.addChild(sprite);
};

const terrainVariantFor = (tile: WorldTile, count: number, salt = 0) => {
  const hash = ((tile.x * 73856093) ^ (tile.y * 19349663) ^ (salt * 83492791)) >>> 0;
  return hash % count;
};

const pickTerrainTexture = (textures: Texture[] | undefined, tile: WorldTile, salt = 0) => {
  if (!textures?.length) return undefined;
  return textures[terrainVariantFor(tile, textures.length, salt)];
};

const addTerrainSprite = (container: Container, textures: Texture[], tile: WorldTile, tint = 0xffffff, alpha = 1) => {
  if (tile.type !== "Water" || textures.length < 2) {
    const texture = pickTerrainTexture(textures, tile);
    if (texture) addTileSprite(container, texture, tint, alpha);
    return;
  }

  const sprite = new AnimatedSprite(textures);
  sprite.anchor.set(0.5);
  sprite.scale.set(0.515);
  sprite.tint = tint;
  sprite.alpha = alpha;
  sprite.animationSpeed = 0.035;
  sprite.gotoAndPlay(terrainVariantFor(tile, textures.length));
  container.addChild(sprite);
};

const fillTilePolygon = (graphic: Graphics, points: number[], color: number, alpha = 1) => {
  graphic.poly(points).fill({ color, alpha });
};

const surfaceSpriteScale: Record<SurfaceType, number> = {
  "short-grass": 0.055,
  "tall-grass": 0.08,
  flower: 0.065,
  oak: 0.32,
  pine: 0.34,
  reed: 0.08,
  stone: 0.085,
  herb: 0.07
};

const surfaceSpriteOffset = (tile: WorldTile, surface: SurfaceType) => {
  if (surface === "oak" || surface === "pine") return { x: 0, y: 3 };
  const hash = (tile.x * 73856093) ^ (tile.y * 19349663);
  return {
    x: ((hash & 7) - 3) * 1.4,
    y: (((hash >> 3) & 5) - 2) * 1.2
  };
};

const isTreeSurface = (surface?: SurfaceType) => surface === "oak" || surface === "pine";

const drawTextureBlends = (container: Container, tile: WorldTile, neighbors: TileNeighbors, terrainTextures?: TerrainTexturePack) => {
  if (!terrainTextures || !isTexturedTileType(tile.type)) return;

  for (const [maskIndex, mask] of edgeBlendMasks.entries()) {
    const neighbor = neighbors[mask.neighbor];
    if (!neighbor || neighbor.type === tile.type || !isTexturedTileType(neighbor.type)) continue;
    if (visibleElevation(neighbor) !== visibleElevation(tile)) continue;

    const texture = pickTerrainTexture(terrainTextures.overlays[neighbor.type]?.[mask.neighbor], tile, maskIndex + 1);
    if (!texture) continue;

    addTileSprite(container, texture, 0xffffff, mask.alpha);
  }
};

const drawSurfaceSprite = (container: Container, tile: WorldTile, environmentSprites?: EnvironmentSpritePack) => {
  const texture = tile.surface ? environmentSprites?.surfaces[tile.surface] : undefined;
  if (!texture || !tile.surface) return false;

  const sprite = new Sprite(texture);
  const offset = surfaceSpriteOffset(tile, tile.surface);
  sprite.anchor.set(0.5, 0.88);
  sprite.scale.set(surfaceSpriteScale[tile.surface]);
  sprite.position.set(offset.x, offset.y);
  container.addChild(sprite);
  return true;
};

export const drawEnvironmentOverlay = (tile: WorldTile, environmentSprites?: EnvironmentSpritePack) => {
  if (!isTreeSurface(tile.surface)) return undefined;
  const texture = environmentSprites?.surfaces[tile.surface];
  if (!texture) return undefined;

  const container = new Container();
  const screen = tileToScreen(tile);
  const sprite = new Sprite(texture);
  const offset = surfaceSpriteOffset(tile, tile.surface);

  container.position.set(screen.x, screen.y);
  container.zIndex = tile.x + tile.y + 1000.45 + visibleElevation(tile) * 0.25;
  sprite.anchor.set(0.5, 0.9);
  sprite.scale.set(surfaceSpriteScale[tile.surface]);
  sprite.position.set(offset.x, offset.y);
  container.addChild(sprite);
  return container;
};

const drawSurfaceFallback = (graphic: Graphics, surface: SurfaceType) => {
  if (surface === "short-grass") {
    graphic.moveTo(-6, 0).lineTo(-8, -7).moveTo(1, 2).lineTo(3, -6).stroke({ color: 0xa8d86c, width: 2, alpha: 0.72 });
  } else if (surface === "tall-grass") {
    graphic.moveTo(-8, 2).lineTo(-13, -12).moveTo(0, 3).lineTo(1, -14).moveTo(8, 2).lineTo(13, -10).stroke({ color: 0x7fb94d, width: 2, alpha: 0.78 });
  } else if (surface === "flower") {
    graphic.circle(0, -8, 3).fill({ color: 0xf3d46a }).circle(5, -9, 2).fill({ color: 0xd87991 });
  } else if (surface === "reed") {
    graphic.moveTo(-7, 3).lineTo(-10, -13).moveTo(2, 3).lineTo(4, -16).stroke({ color: 0x96b86a, width: 2, alpha: 0.78 });
  } else if (surface === "stone") {
    graphic.ellipse(4, -3, 8, 4).fill({ color: 0x858c86, alpha: 0.82 }).stroke({ color: 0x343936, width: 1 });
  } else if (surface === "herb") {
    graphic.circle(-2, -8, 5).fill({ color: 0x54a45a }).circle(4, -12, 3).fill({ color: 0x9be073 });
  } else {
    const leaf = surface === "pine" ? 0x2c6b3c : 0x2f7d35;
    graphic
      .rect(-3, -12, 6, 15)
      .fill({ color: 0x5d3c20 })
      .circle(0, -20, 13)
      .fill({ color: leaf })
      .circle(-8, -15, 8)
      .fill({ color: leaf, alpha: 0.95 })
      .circle(8, -15, 8)
      .fill({ color: leaf, alpha: 0.95 });
  }
};

export const drawTile = (
  tile: WorldTile,
  neighbors: TileNeighbors = {},
  terrainTextures?: TerrainTexturePack,
  environmentSprites?: EnvironmentSpritePack
) => {
  const palette = getTilePalette(tile.type);
  const container = new Container();
  const screen = tileToScreen(tile);
  const terrainTexture = terrainTextures?.base[tile.type];
  const elevationDepth = visibleElevation(tile) * TILE_ELEVATION_STEP;
  const eastDrop = Math.max(0, visibleElevation(tile) - visibleElevation(neighbors.east)) * TILE_ELEVATION_STEP;
  const southDrop = Math.max(0, visibleElevation(tile) - visibleElevation(neighbors.south)) * TILE_ELEVATION_STEP;
  container.position.set(screen.x, screen.y);

  const sides = new Graphics();
  if (elevationDepth > 0) {
    sides
      .poly([TILE_WIDTH_HALF, 0, 0, TILE_HEIGHT_HALF, 0, TILE_HEIGHT_HALF + elevationDepth, TILE_WIDTH_HALF, elevationDepth])
      .fill({ color: palette.stroke, alpha: 0.82 })
      .stroke({ color: 0x11140f, width: 1, alpha: eastDrop > 0 ? 0.46 : 0.28 })
      .poly([-TILE_WIDTH_HALF, 0, 0, TILE_HEIGHT_HALF, 0, TILE_HEIGHT_HALF + elevationDepth, -TILE_WIDTH_HALF, elevationDepth])
      .fill({ color: palette.stroke, alpha: 0.62 })
      .stroke({ color: 0x11140f, width: 1, alpha: southDrop > 0 ? 0.4 : 0.24 });

    if (eastDrop > 0.35) {
      sides
        .moveTo(TILE_WIDTH_HALF, eastDrop)
        .lineTo(0, TILE_HEIGHT_HALF + eastDrop)
        .stroke({ color: 0x0b0f0b, width: 1, alpha: 0.32 });
    }
    if (southDrop > 0.35) {
      sides
        .moveTo(-TILE_WIDTH_HALF, southDrop)
        .lineTo(0, TILE_HEIGHT_HALF + southDrop)
        .stroke({ color: 0x0b0f0b, width: 1, alpha: 0.28 });
    }
  }
  container.addChild(sides);

  if (terrainTexture) {
    const elevation = visibleElevation(tile);
    const textureTint = elevation >= 2 ? 0xffffff : elevation === 1 ? 0xf0f0f0 : 0xffffff;
    addTerrainSprite(container, terrainTexture, tile, textureTint);
    drawTextureBlends(container, tile, neighbors, terrainTextures);
  } else {
    const fallback = new Graphics();
    fillTilePolygon(fallback, diamond, palette.fill);
    container.addChild(fallback);
  }

  const detail = new Graphics();

  if (tile.type === "Water") {
    const detailOffset = (tile.x * 13 + tile.y * 7) % 16;
    detail
      .moveTo(-18 + detailOffset, 0)
      .lineTo(-2 + detailOffset, -5)
      .stroke({ color: palette.detail, width: 1, alpha: 0.24 });
  }

  if (tile.surface && !isTreeSurface(tile.surface) && !drawSurfaceSprite(container, tile, environmentSprites)) {
    drawSurfaceFallback(detail, tile.surface);
  }

  container.addChild(detail);
  container.zIndex = tile.x + tile.y + visibleElevation(tile) * 1.1;
  return container;
};

export const drawChunkTiles = (
  tiles: WorldTile[],
  neighborTiles = tiles,
  terrainTextures?: TerrainTexturePack,
  environmentSprites?: EnvironmentSpritePack
) => {
  const chunk = new Container();
  chunk.sortableChildren = true;
  const tileByKey = new Map(neighborTiles.map((tile) => [`${tile.x}:${tile.y}`, tile]));
  for (const tile of tiles) {
    chunk.addChild(drawTile(tile, {
      north: tileByKey.get(`${tile.x}:${tile.y - 1}`),
      northEast: tileByKey.get(`${tile.x + 1}:${tile.y - 1}`),
      east: tileByKey.get(`${tile.x + 1}:${tile.y}`),
      southEast: tileByKey.get(`${tile.x + 1}:${tile.y + 1}`),
      south: tileByKey.get(`${tile.x}:${tile.y + 1}`),
      southWest: tileByKey.get(`${tile.x - 1}:${tile.y + 1}`),
      west: tileByKey.get(`${tile.x - 1}:${tile.y}`),
      northWest: tileByKey.get(`${tile.x - 1}:${tile.y - 1}`)
    }, terrainTextures, environmentSprites));
  }
  return chunk;
};
