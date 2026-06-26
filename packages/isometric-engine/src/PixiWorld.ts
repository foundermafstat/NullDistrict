import type {
  InteractiveObject,
  NpcState,
  PlayerDirection,
  PlayerState,
  RemotePlayerState,
  TileCoord,
  WorldMap
} from "@nft-dnd/shared";
import { tileKey } from "@nft-dnd/shared";
import { Application, Container, Graphics, Rectangle, Text, Texture, type Ticker } from "pixi.js";
import { getCameraTarget, lerpPoint } from "./camera";
import { chunkKey, getChunkCoord, getChunkTiles, getVisibleChunkKeys } from "./chunkManager";
import {
  drawObject,
  drawNpc,
  drawPlayer,
  drawRemotePlayer,
  positionEntity,
  setNpcWalkDirection,
  setPlayerWalkDirection,
  type NpcSpriteConfig,
  updateNpcWalkAnimation,
  updatePlayerWalkAnimation
} from "./entityRenderer";
import { pointerToTile } from "./input";
import { createLayerGroup, type LayerGroup } from "./layers";
import { interpolateTile, type MovementSnapshot, stepMovement } from "./movementController";
import { findPath, getObjectFootprint, isObjectBlocking } from "./pathfinding";
import { drawPathPreview } from "./pathPreview";
import { TILE_HEIGHT_HALF, TILE_WIDTH_HALF, tileToScreen } from "./isoMath";
import {
  CAMPFIRE_SPRITE_ATLAS_SRC,
  createEnvironmentSpritePack,
  ENVIRONMENT_OBJECT_SPRITE_SRCS,
  ENVIRONMENT_SPRITE_ATLAS_SRC,
  VEHICLE_SPRITE_SRCS,
  type EnvironmentObjectSpriteKind,
  type EnvironmentSpritePack
} from "./environmentSprites";
import {
  createTerrainTexturePack,
  drawChunkTiles,
  drawEnvironmentOverlay,
  TERRAIN_TILE_PACK_SRC,
  type TerrainTexturePack
} from "./tileRenderer";

const HERO_IDLE_SPRITE_SRC = "/assets/sprites/hero-assassin-idle.png";
const HERO_WALK_SPRITE_SRC = "/assets/sprites/hero-assassin-walk.png";
const SCOUT_NPC_ID = "rune-scout";
type NpcSpriteDef = NpcSpriteConfig & { idleSrc?: string; walkSrc?: string };
const NPC_SPRITE_DEFS: Record<string, NpcSpriteDef> = {
  "old-mason": {
    idleSrc: "/assets/sprites/npc-old-mason-v2-idle.png",
    walkSrc: "/assets/sprites/npc-old-mason-v2-walk.png",
    frameSize: 80,
    labelY: -62,
    shadowX: 12,
    shadowY: 5
  },
  [SCOUT_NPC_ID]: {
    idleSrc: "/assets/sprites/npc-natalya-idle.png",
    walkSrc: "/assets/sprites/npc-natalya-walk.png",
    frameSize: 80,
    labelY: -64,
    shadowX: 11,
    shadowY: 4
  },
  "camp-warden": {
    idleSrc: "/assets/sprites/npc-guard-idle.png",
    walkSrc: "/assets/sprites/npc-guard-walk.png",
    frameSize: 80,
    labelY: -66,
    shadowX: 13,
    shadowY: 5
  },
  "river-hermit": {
    idleSrc: "/assets/sprites/npc-river-hermit-v2-idle.png",
    walkSrc: "/assets/sprites/npc-river-hermit-v2-walk.png",
    frameSize: 80,
    labelY: -62,
    shadowX: 12,
    shadowY: 5
  },
  "ash-apprentice": {
    idleSrc: "/assets/sprites/npc-ash-apprentice-v2-idle.png",
    walkSrc: "/assets/sprites/npc-ash-apprentice-v2-walk.png",
    frameSize: 80,
    labelY: -62,
    shadowX: 12,
    shadowY: 5
  },
  "dark-wanderer": {
    idleSrc: "/assets/sprites/npc-dark-wanderer-anya-v1-idle.png",
    walkSrc: "/assets/sprites/npc-dark-wanderer-anya-v1-walk.png",
    frameSize: 80,
    labelY: -62
  },
  "animal-camel": {
    idleSrc: "/assets/sprites/npc-animal-camel-idle.png",
    walkSrc: "/assets/sprites/npc-animal-camel-walk.png",
    frameSize: 128,
    anchorY: 0.95,
    labelY: -82,
    shadowX: 22,
    shadowY: 8
  },
  "animal-cow": {
    idleSrc: "/assets/sprites/npc-animal-cow-idle.png",
    walkSrc: "/assets/sprites/npc-animal-cow-walk.png",
    frameSize: 128,
    anchorY: 0.95,
    labelY: -74,
    shadowX: 21,
    shadowY: 8
  },
  "animal-chicken": {
    idleSrc: "/assets/sprites/npc-animal-chicken-idle.png",
    walkSrc: "/assets/sprites/npc-animal-chicken-walk.png",
    frameSize: 128,
    anchorY: 0.95,
    labelY: -34,
    shadowX: 8,
    shadowY: 3
  },
  "animal-spider": {
    idleSrc: "/assets/sprites/npc-animal-spider-idle.png",
    walkSrc: "/assets/sprites/npc-animal-spider-walk.png",
    frameSize: 128,
    anchorY: 0.95,
    labelY: -34,
    shadowX: 9,
    shadowY: 3
  }
};
const PATROL_NPC_IDS = new Set(Object.keys(NPC_SPRITE_DEFS));
const DEFAULT_NPC_PATROL_RADIUS = 4;
const NPC_PATROL_RADIUS: Record<string, number> = {
  "animal-camel": 5,
  "animal-chicken": 3,
  "animal-cow": 4,
  "animal-spider": 4,
  "dark-wanderer": 3
};
const NPC_PATROL_DIRECTIONS = [
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
  { x: -1, y: 1 },
  { x: -1, y: 0 },
  { x: -1, y: -1 },
  { x: 0, y: -1 },
  { x: 1, y: -1 }
];

const loadOptionalTexture = async (src: string, timeoutMs = 1800) => {
  const image = new Image();
  image.decoding = "async";

  return new Promise<Texture | undefined>((resolve) => {
    let settled = false;
    const finish = (texture?: Texture) => {
      if (settled) return;
      settled = true;
      resolve(texture);
    };

    const timeout = window.setTimeout(() => finish(undefined), timeoutMs);
    image.onload = () => {
      window.clearTimeout(timeout);
      finish(Texture.from(image));
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      finish(undefined);
    };
    image.src = src;
  });
};

type NpcPatrol = {
  home: TileCoord;
  position: TileCoord;
  movement?: MovementSnapshot;
  pause: number;
  heading: number;
  radius: number;
  stepsRemaining: number;
};

export type JoystickVector = {
  x: number;
  y: number;
  magnitude: number;
};

export type PixiWorldSelection = {
  tile: TileCoord;
  object?: InteractiveObject;
  npc?: NpcState;
};

export type PixiWorldOptions = {
  container: HTMLElement;
  world: WorldMap;
  player: PlayerState;
  objects: InteractiveObject[];
  remotePlayers?: RemotePlayerState[];
  onTileHover?: (tile: TileCoord) => void;
  onTileSelect?: (selection: PixiWorldSelection) => void;
  onPlayerStep?: (tile: TileCoord) => void;
  onStats?: (stats: { fps: number; chunkCount: number }) => void;
};

export class PixiWorld {
  private app?: Application;
  private readonly container: HTMLElement;
  private readonly world: WorldMap;
  private player: PlayerState;
  private objects: InteractiveObject[];
  private remotes: RemotePlayerState[];
  private layers?: LayerGroup;
  private renderedChunks = new Map<string, Container>();
  private renderedEnvironmentOverlays = new Map<string, Container[]>();
  private objectLayer = new Container();
  private remoteLayer = new Container();
  private objectViews: Container[] = [];
  private remoteViews: Container[] = [];
  private npcViews = new Map<string, Container>();
  private npcPositions = new Map<string, TileCoord>();
  private tileElevations = new Map<string, number>();
  private terrainTextures?: TerrainTexturePack;
  private environmentSprites?: EnvironmentSpritePack;
  private playerView?: Container;
  private npcSpriteConfigs = new Map<string, NpcSpriteConfig>();
  private npcPatrols = new Map<string, NpcPatrol>();
  private hoverView?: Graphics;
  private selectedView?: Graphics;
  private pathView?: Container;
  private movementPath: TileCoord[] = [];
  private movement?: MovementSnapshot;
  private onMovementComplete?: () => void;
  private joystickVector?: JoystickVector;
  private walkableKeys = new Set<string>();
  private blockingKeys = new Set<string>();
  private treeBlockingKeys = new Set<string>();
  private lastReportedTileKey: string;
  private suppressTapUntil = 0;
  private lastFpsEmit = 0;
  private renderDistance = 2;
  private readonly options: PixiWorldOptions;

  constructor(options: PixiWorldOptions) {
    this.options = options;
    this.container = options.container;
    this.world = options.world;
    this.player = { ...options.player };
    this.objects = options.objects;
    this.remotes = options.remotePlayers ?? [];
    this.walkableKeys = new Set(this.world.tiles.filter((tile) => tile.walkable).map((tile) => tileKey(tile)));
    this.treeBlockingKeys = new Set(
      this.world.tiles
        .filter((tile) => tile.surface === "oak" || tile.surface === "pine")
        .map((tile) => tileKey(tile))
    );
    this.tileElevations = new Map(this.world.tiles.map((tile) => [tileKey(tile), tile.elevation]));
    this.rebuildBlockingKeys();
    this.lastReportedTileKey = this.roundedPlayerKey();
  }

  async init() {
    this.app = new Application();
    await this.app.init({
      resizeTo: this.container,
      backgroundAlpha: 0,
      antialias: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      preserveDrawingBuffer: true
    });
    this.app.canvas.dataset.testid = "pixi-canvas";
    this.container.appendChild(this.app.canvas);

    this.layers = createLayerGroup();
    this.app.stage.addChild(this.layers.root);
    this.objectLayer.sortableChildren = true;
    this.layers.stackLayer.addChild(this.objectLayer, this.remoteLayer);

    const npcTextureLoads = Object.entries(NPC_SPRITE_DEFS).map(async ([npcId, { idleSrc, walkSrc, ...config }]) => {
      const [idleTexture, walkTexture] = await Promise.all([
        idleSrc ? loadOptionalTexture(idleSrc) : undefined,
        walkSrc ? loadOptionalTexture(walkSrc) : undefined
      ]);
      return [npcId, { ...config, idleTexture, walkTexture }] as const;
    });
    const objectTextureLoads = Object.entries(ENVIRONMENT_OBJECT_SPRITE_SRCS).map(async ([kind, src]) =>
      [kind as EnvironmentObjectSpriteKind, await loadOptionalTexture(src)] as const
    );
    const vehicleTextureLoads = Object.entries(VEHICLE_SPRITE_SRCS).map(async ([direction, src]) =>
      [direction, await loadOptionalTexture(src)] as const
    );
    const [
      terrainAtlas,
      environmentAtlas,
      campfireAtlas,
      heroIdleTexture,
      heroWalkTexture,
      npcSpriteConfigs,
      objectSpriteEntries,
      vehicleSpriteEntries
    ] = await Promise.all([
      loadOptionalTexture(TERRAIN_TILE_PACK_SRC, 6000),
      loadOptionalTexture(ENVIRONMENT_SPRITE_ATLAS_SRC),
      loadOptionalTexture(CAMPFIRE_SPRITE_ATLAS_SRC),
      loadOptionalTexture(HERO_IDLE_SPRITE_SRC),
      loadOptionalTexture(HERO_WALK_SPRITE_SRC),
      Promise.all(npcTextureLoads),
      Promise.all(objectTextureLoads),
      Promise.all(vehicleTextureLoads)
    ]);

    this.terrainTextures = terrainAtlas ? createTerrainTexturePack(terrainAtlas) : undefined;
    const objectSprites = Object.fromEntries(objectSpriteEntries.filter((entry): entry is [EnvironmentObjectSpriteKind, Texture] => Boolean(entry[1])));
    const vehicleSprites = Object.fromEntries(vehicleSpriteEntries.filter((entry): entry is [keyof typeof VEHICLE_SPRITE_SRCS, Texture] => Boolean(entry[1])));
    this.environmentSprites = environmentAtlas ? createEnvironmentSpritePack(environmentAtlas, campfireAtlas, objectSprites, vehicleSprites) : undefined;
    this.npcSpriteConfigs.clear();
    for (const [npcId, config] of npcSpriteConfigs) {
      this.npcSpriteConfigs.set(npcId, config);
    }
    this.playerView = drawPlayer(this.withElevation(this.player), {
      idleTexture: heroIdleTexture,
      walkTexture: heroWalkTexture
    });
    this.objectLayer.addChild(this.playerView);

    this.app.stage.eventMode = "static";
    this.app.stage.hitArea = new Rectangle(0, 0, this.app.screen.width, this.app.screen.height);
    this.app.stage.on("pointermove", (event) => {
      const tile = this.selectableTileFor(pointerToTile(event, this.layers!.root));
      this.drawHover(tile);
      this.options.onTileHover?.(tile);
    });
    this.app.stage.on("pointertap", (event) => {
      if (performance.now() < this.suppressTapUntil) return;
      const rawTile = pointerToTile(event, this.layers!.root);
      const object = this.objectAtTile(rawTile);
      const tile = object ? { x: object.x, y: object.y } : rawTile;
      this.drawSelected(tile);
      const npc = this.npcAtTile(tile);
      this.options.onTileSelect?.({ tile, object, npc });
    });

    this.renderVisibleChunks();
    this.renderObjects();
    this.renderRemotes();
    this.updateCamera(true);

    this.app.ticker.add((ticker) => this.tick(ticker));
  }

  destroy() {
    const app = this.app;
    this.app = undefined;
    if (!app) return;
    try {
      app.stop();
      app.stage.removeChildren();
      app.destroy({ removeView: true }, { children: true });
    } catch {
      app.canvas?.remove();
    }
  }

  setObjects(objects: InteractiveObject[]) {
    this.objects = objects;
    this.rebuildBlockingKeys();
    this.renderObjects();
  }

  setRemotePlayers(remotes: RemotePlayerState[]) {
    this.remotes = remotes.filter((remote) => remote.id !== this.player.id);
    this.renderRemotes();
  }

  setPath(path: TileCoord[]) {
    this.movementPath = path;
    this.drawPath(path);
  }

  setJoystickVector(vector?: JoystickVector) {
    this.joystickVector = vector && vector.magnitude > 0.05 ? vector : undefined;
    this.suppressTapUntil = performance.now() + 220;

    if (this.joystickVector && (this.movement || this.movementPath.length > 0)) {
      this.movement = undefined;
      this.movementPath = [];
      this.onMovementComplete = undefined;
      this.drawPath([]);
    }
  }

  moveAlong(path: TileCoord[], onComplete?: () => void) {
    if (path.length < 2) {
      if (!this.movement) {
        this.setPath([]);
        onComplete?.();
      }
      return;
    }

    if (this.movement) {
      const target = path[path.length - 1];
      const rebasedPath = findPath(this.world, this.movement.to, target, this.objects);
      if (rebasedPath.length > 0) {
        this.movementPath = rebasedPath;
        this.onMovementComplete = onComplete;
        this.drawPath([interpolateTile(this.movement), ...rebasedPath]);
      }
      return;
    }

    this.movementPath = path.slice(1);
    this.movement = { from: path[0], to: path[1], progress: 0 };
    setPlayerWalkDirection(this.playerView, path[0], path[1]);
    this.onMovementComplete = onComplete;
    this.drawPath(path);
  }

  showFloatingDamage(tile: TileCoord, amount: number) {
    if (!this.layers || !this.app) return;
    const text = new Text({
      text: `-${amount}`,
      style: {
        fill: 0xffe069,
        fontFamily: "monospace",
        fontSize: 18,
        fontWeight: "900",
        stroke: { color: 0x320909, width: 4 }
      }
    });
      const screen = tileToScreen(this.withElevation(tile));
    text.anchor.set(0.5, 0.5);
    text.position.set(screen.x, screen.y - 45);
    this.layers.effectLayer.addChild(text);
    let life = 0;
    const animate = (ticker: { deltaMS: number }) => {
      life += ticker.deltaMS / 1000;
      text.y -= ticker.deltaMS * 0.035;
      text.alpha = Math.max(0, 1 - life / 0.75);
      if (life > 0.75) {
        this.app?.ticker.remove(animate);
        text.destroy();
      }
    };
    this.app.ticker.add(animate);
  }

  private tick(ticker: Ticker) {
    if (!this.app || !this.layers || !this.playerView) return;
    const deltaSeconds = ticker.deltaMS / 1000;
    const movingAtStart = !!this.joystickVector || !!this.movement;

    if (this.joystickVector) {
      this.moveWithJoystick(deltaSeconds);
    } else if (this.movement) {
      this.movement = stepMovement(this.movement, deltaSeconds, 3.4);
      const interpolated = interpolateTile(this.movement);
      positionEntity(this.playerView, this.withElevation(interpolated));
      this.updateCamera(false, interpolated);

      if (this.movement.progress >= 1) {
        this.player.x = this.movement.to.x;
        this.player.y = this.movement.to.y;
        this.lastReportedTileKey = this.roundedPlayerKey();
        this.options.onPlayerStep?.({ x: this.player.x, y: this.player.y });
        this.movementPath.shift();
        if (this.movementPath.length > 0) {
          this.movement = { from: { x: this.player.x, y: this.player.y }, to: this.movementPath[0], progress: 0 };
          setPlayerWalkDirection(this.playerView, this.movement.from, this.movement.to);
          this.drawPath([{ x: this.player.x, y: this.player.y }, ...this.movementPath]);
        } else {
          this.movement = undefined;
          this.drawPath([]);
          this.onMovementComplete?.();
          this.onMovementComplete = undefined;
        }
      }
    } else {
      this.updateCamera(false);
    }

    updatePlayerWalkAnimation(this.playerView, ticker, movingAtStart);
    this.updateNpcPatrols(deltaSeconds, ticker);
    this.renderVisibleChunks();
    this.lastFpsEmit += deltaSeconds;
    if (this.lastFpsEmit > 0.5) {
      this.options.onStats?.({
        fps: Math.round(this.app.ticker.FPS),
        chunkCount: this.renderedChunks.size
      });
      this.lastFpsEmit = 0;
    }
  }

  private moveWithJoystick(deltaSeconds: number) {
    if (!this.joystickVector || !this.playerView) return;
    const speedPixelsPerSecond = 128;
    const screenDelta = {
      x: this.joystickVector.x * this.joystickVector.magnitude * speedPixelsPerSecond * deltaSeconds,
      y: this.joystickVector.y * this.joystickVector.magnitude * speedPixelsPerSecond * deltaSeconds
    };
    const desired = {
      x: this.player.x + (screenDelta.x / TILE_WIDTH_HALF + screenDelta.y / TILE_HEIGHT_HALF) / 2,
      y: this.player.y + (screenDelta.y / TILE_HEIGHT_HALF - screenDelta.x / TILE_WIDTH_HALF) / 2
    };
    const resolved = this.resolveMove(desired);

    if (resolved.x === this.player.x && resolved.y === this.player.y) return;
    setPlayerWalkDirection(this.playerView, this.player, resolved);
    this.player = {
      ...this.player,
      ...resolved,
      direction: this.directionFromVector(this.joystickVector)
    };
    positionEntity(this.playerView, this.withElevation(this.player));
    this.updateCamera(false, this.player);
    this.emitPlayerStepIfNeeded();
  }

  private resolveMove(desired: TileCoord): TileCoord {
    if (this.canOccupy(desired)) return desired;

    const horizontal = { x: desired.x, y: this.player.y };
    if (this.canOccupy(horizontal)) return horizontal;

    const vertical = { x: this.player.x, y: desired.y };
    if (this.canOccupy(vertical)) return vertical;

    return { x: this.player.x, y: this.player.y };
  }

  private canOccupy(coord: TileCoord) {
    const rounded = { x: Math.round(coord.x), y: Math.round(coord.y) };
    if (rounded.x < 0 || rounded.y < 0 || rounded.x >= this.world.width || rounded.y >= this.world.height) return false;
    const key = tileKey(rounded);
    return this.walkableKeys.has(key) && !this.isBlockedKey(key);
  }

  private directionFromVector(vector: JoystickVector): PlayerDirection {
    const sector = (Math.round(Math.atan2(vector.y, vector.x) / (Math.PI / 4)) + 8) % 8;
    return ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"][sector] as PlayerDirection;
  }

  private tileElevation(coord: TileCoord) {
    return this.tileElevations.get(tileKey({ x: Math.round(coord.x), y: Math.round(coord.y) })) ?? 0;
  }

  private withElevation<T extends TileCoord>(coord: T): T & { elevation: number } {
    return { ...coord, elevation: this.tileElevation(coord) };
  }

  private roundedPlayerKey() {
    return tileKey({ x: Math.round(this.player.x), y: Math.round(this.player.y) });
  }

  private emitPlayerStepIfNeeded() {
    const key = this.roundedPlayerKey();
    if (key === this.lastReportedTileKey) return;
    this.lastReportedTileKey = key;
    this.options.onPlayerStep?.({ x: this.player.x, y: this.player.y });
  }

  private npcAtTile(tile: TileCoord) {
    const key = tileKey(tile);
    for (const npc of this.world.npcs) {
      const position = this.npcPositions.get(npc.id) ?? npc;
      const rounded = { x: Math.round(position.x), y: Math.round(position.y) };
      if (tileKey(rounded) === key) return { ...npc, ...rounded };
    }
    return undefined;
  }

  private objectAtTile(tile: TileCoord) {
    const key = tileKey(tile);
    return this.objects.find((object) => object.hp !== 0 && getObjectFootprint(object).some((coord) => tileKey(coord) === key));
  }

  private selectableTileFor(tile: TileCoord) {
    const object = this.objectAtTile(tile);
    return object ? { x: object.x, y: object.y } : tile;
  }

  private updateNpcPatrols(deltaSeconds: number, ticker: Ticker) {
    for (const [npcId, patrol] of this.npcPatrols) {
      const view = this.npcViews.get(npcId);
      if (view) this.updateNpcPatrol(npcId, patrol, view, deltaSeconds, ticker);
    }
  }

  private updateNpcPatrol(npcId: string, patrol: NpcPatrol, view: Container, deltaSeconds: number, ticker: Ticker) {
    if (!patrol.movement) {
      patrol.pause -= deltaSeconds;
      if (patrol.pause <= 0) {
        this.startNextNpcStep(npcId, patrol, view);
      }
      updateNpcWalkAnimation(view, ticker, !!patrol.movement);
      return;
    }

    patrol.movement = stepMovement(patrol.movement, deltaSeconds, 1.35);
    const interpolated = interpolateTile(patrol.movement);
    patrol.position = interpolated;
    this.npcPositions.set(npcId, interpolated);
    positionEntity(view, this.withElevation(interpolated));
    updateNpcWalkAnimation(view, ticker, true);

    if (patrol.movement.progress < 1) return;
    patrol.position = { x: patrol.movement.to.x, y: patrol.movement.to.y };
    this.npcPositions.set(npcId, patrol.position);
    patrol.stepsRemaining -= 1;
    patrol.movement = undefined;

    if (patrol.stepsRemaining > 0) {
      this.startNextNpcStep(npcId, patrol, view);
    } else {
      patrol.pause = 0.5 + Math.random() * 1.3;
    }
  }

  private startNextNpcStep(npcId: string, patrol: NpcPatrol, view: Container) {
    if (patrol.stepsRemaining <= 0 || Math.random() < 0.28) {
      patrol.heading = Math.floor(Math.random() * NPC_PATROL_DIRECTIONS.length);
      patrol.stepsRemaining = 4 + Math.floor(Math.random() * 6);
    } else if (Math.random() < 0.35) {
      patrol.heading = (patrol.heading + (Math.random() < 0.5 ? -1 : 1) + NPC_PATROL_DIRECTIONS.length) % NPC_PATROL_DIRECTIONS.length;
    }

    const from = { x: Math.round(patrol.position.x), y: Math.round(patrol.position.y) };
    for (let attempt = 0; attempt < NPC_PATROL_DIRECTIONS.length; attempt += 1) {
      const direction = NPC_PATROL_DIRECTIONS[(patrol.heading + attempt) % NPC_PATROL_DIRECTIONS.length];
      const to = { x: from.x + direction.x, y: from.y + direction.y };
      if (!this.isWithinPatrolRadius(to, patrol)) continue;
      if (!this.canNpcOccupy(to, from, npcId)) continue;
      patrol.movement = { from, to, progress: 0 };
      setNpcWalkDirection(view, from, to);
      return;
    }

    patrol.stepsRemaining = 0;
    patrol.pause = 0.8 + Math.random() * 1.6;
  }

  private canNpcOccupy(coord: TileCoord, from: TileCoord, movingNpcId: string) {
    const rounded = { x: Math.round(coord.x), y: Math.round(coord.y) };
    if (rounded.x < 0 || rounded.y < 0 || rounded.x >= this.world.width || rounded.y >= this.world.height) return false;
    const key = tileKey(rounded);
    if (!this.walkableKeys.has(key) || this.isBlockedKey(key)) return false;
    if (key === tileKey({ x: Math.round(this.player.x), y: Math.round(this.player.y) })) return false;

    const dx = rounded.x - from.x;
    const dy = rounded.y - from.y;
    if (dx !== 0 && dy !== 0) {
      const sideA = tileKey({ x: from.x + dx, y: from.y });
      const sideB = tileKey({ x: from.x, y: from.y + dy });
      if (!this.walkableKeys.has(sideA) || !this.walkableKeys.has(sideB) || this.isBlockedKey(sideA) || this.isBlockedKey(sideB)) return false;
    }

    for (const [id, position] of this.npcPositions) {
      if (id !== movingNpcId && tileKey({ x: Math.round(position.x), y: Math.round(position.y) }) === key) return false;
    }
    return true;
  }

  private isWithinPatrolRadius(coord: TileCoord, patrol: NpcPatrol) {
    return Math.max(Math.abs(coord.x - patrol.home.x), Math.abs(coord.y - patrol.home.y)) <= patrol.radius;
  }

  private isBlockedKey(key: string) {
    return this.blockingKeys.has(key) || this.treeBlockingKeys.has(key);
  }

  private rebuildBlockingKeys() {
    this.blockingKeys = new Set();
    for (const object of this.objects) {
      if (!isObjectBlocking(object)) continue;
      for (const tile of getObjectFootprint(object)) {
        this.blockingKeys.add(tileKey(tile));
      }
    }
  }

  private updateCamera(immediate: boolean, coord: TileCoord = this.player) {
    if (!this.app || !this.layers) return;
    const target = getCameraTarget(this.withElevation(coord), {
      width: this.app.screen.width,
      height: this.app.screen.height
    });
    const next = immediate ? target : lerpPoint(this.layers.root.position, target, 0.14);
    this.layers.root.position.set(next.x, next.y);
  }

  private renderVisibleChunks() {
    if (!this.layers) return;
    const center = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
    const visible = getVisibleChunkKeys(center, this.world, this.renderDistance);

    for (const [key, chunk] of this.renderedChunks.entries()) {
      if (!visible.has(key)) {
        chunk.destroy({ children: true });
        this.renderedChunks.delete(key);
        const overlays = this.renderedEnvironmentOverlays.get(key) ?? [];
        for (const overlay of overlays) overlay.destroy({ children: true });
        this.renderedEnvironmentOverlays.delete(key);
      }
    }

    const queue = [...visible].filter((key) => !this.renderedChunks.has(key)).slice(0, 2);
    for (const key of queue) {
      const [x, y] = key.split(":").map(Number);
      const tiles = getChunkTiles(this.world, { x, y });
      const chunk = drawChunkTiles(tiles, this.world.tiles, this.terrainTextures, this.environmentSprites);
      const overlays = tiles
        .map((tile) => drawEnvironmentOverlay(tile, this.environmentSprites))
        .filter((overlay): overlay is Container => Boolean(overlay));
      this.renderedChunks.set(key, chunk);
      this.renderedEnvironmentOverlays.set(key, overlays);
      this.layers.staticLayer.addChild(chunk);
      if (overlays.length > 0) {
        this.objectLayer.addChild(...overlays);
      }
    }
  }

  private renderObjects() {
    const previousNpcPositions = this.npcPositions;
    for (const view of this.objectViews) view.destroy({ children: true });
    this.objectViews = [];
    this.npcViews.clear();
    this.npcPositions = new Map();
    for (const object of this.objects) {
      if (object.hp === 0) continue;
      const view = drawObject(this.withElevation(object), this.environmentSprites);
      const views = Array.isArray(view) ? view : [view];
      this.objectViews.push(...views);
      this.objectLayer.addChild(...views);
    }
    for (const npc of this.world.npcs) {
      const position = previousNpcPositions.get(npc.id) ?? { x: npc.x, y: npc.y };
      if (PATROL_NPC_IDS.has(npc.id) && !this.npcPatrols.has(npc.id)) {
        this.npcPatrols.set(npc.id, {
          home: { x: npc.x, y: npc.y },
          position,
          pause: 0.4,
          heading: Math.floor(Math.random() * NPC_PATROL_DIRECTIONS.length),
          radius: NPC_PATROL_RADIUS[npc.id] ?? DEFAULT_NPC_PATROL_RADIUS,
          stepsRemaining: 5
        });
      }
      const patrol = this.npcPatrols.get(npc.id);
      const current = patrol ? patrol.position : position;
      const view = drawNpc(this.withElevation({ ...npc, ...current }), this.npcSpriteConfigs.get(npc.id));
      this.npcViews.set(npc.id, view);
      this.npcPositions.set(npc.id, current);
      this.objectViews.push(view);
      this.objectLayer.addChild(view);
    }
  }

  private renderRemotes() {
    for (const view of this.remoteViews) view.destroy({ children: true });
    this.remoteViews = [];
    for (const remote of this.remotes) {
      const view = drawRemotePlayer(this.withElevation(remote));
      this.remoteViews.push(view);
      this.objectLayer.addChild(view);
    }
  }

  private drawHover(tile: TileCoord) {
    if (!this.layers) return;
    this.hoverView?.destroy();
    this.hoverView = this.drawTileMarker(tile, "hover");
    this.layers.pathLayer.addChild(this.hoverView);
  }

  private drawSelected(tile: TileCoord) {
    if (!this.layers) return;
    this.selectedView?.destroy();
    this.selectedView = this.drawTileMarker(tile, "target");
    this.layers.pathLayer.addChild(this.selectedView);
  }

  private drawPath(path: TileCoord[]) {
    if (!this.layers) return;
    this.pathView?.destroy({ children: true });
    this.pathView = drawPathPreview(path, (tile) => this.tileElevation(tile));
    this.layers.pathLayer.addChild(this.pathView);
  }

  private drawTileMarker(tile: TileCoord, variant: "hover" | "target") {
    const screen = tileToScreen(this.withElevation(tile));
    const marker = new Graphics();
    const color = variant === "hover" ? 0x66d9ff : 0xf4d35e;
    const accent = variant === "hover" ? 0xb9f7ff : 0x7df9ff;
    const alpha = variant === "hover" ? 0.54 : 0.72;
    const fillAlpha = variant === "hover" ? 0.035 : 0.045;
    marker.position.set(screen.x, screen.y);

    marker
      .poly([0, -TILE_HEIGHT_HALF, TILE_WIDTH_HALF, 0, 0, TILE_HEIGHT_HALF, -TILE_WIDTH_HALF, 0])
      .fill({ color, alpha: fillAlpha })
      .stroke({ color, width: 1, alpha });
    marker
      .poly([0, -TILE_HEIGHT_HALF + 6, TILE_WIDTH_HALF - 12, 0, 0, TILE_HEIGHT_HALF - 6, -TILE_WIDTH_HALF + 12, 0])
      .stroke({ color: accent, width: 1, alpha: variant === "hover" ? 0.2 : 0.28 });

    marker.moveTo(-TILE_WIDTH_HALF + 9, 0).lineTo(-TILE_WIDTH_HALF + 20, -5).stroke({ color: accent, width: 1, alpha: 0.52 });
    marker.moveTo(TILE_WIDTH_HALF - 9, 0).lineTo(TILE_WIDTH_HALF - 20, 5).stroke({ color: accent, width: 1, alpha: 0.52 });
    marker.moveTo(-8, -TILE_HEIGHT_HALF + 8).lineTo(0, -TILE_HEIGHT_HALF + 4).lineTo(8, -TILE_HEIGHT_HALF + 8).stroke({ color, width: 1, alpha: 0.42 });
    marker.moveTo(-7, 0).lineTo(0, -3).lineTo(7, 0).lineTo(0, 3).lineTo(-7, 0).stroke({ color: accent, width: 1, alpha: variant === "hover" ? 0.22 : 0.34 });

    return marker;
  }
}
