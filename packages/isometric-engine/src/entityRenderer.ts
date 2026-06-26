import type { InteractiveObject, NpcState, PlayerState, RemotePlayerState } from "@nft-dnd/shared";
import { AnimatedSprite, Container, Graphics, Rectangle, Sprite, Text, Texture, type Ticker } from "pixi.js";
import type { EnvironmentSpritePack } from "./environmentSprites";
import { TILE_HEIGHT_HALF, tileToScreen } from "./isoMath";

const HERO_FRAME_SIZE = 96;
const HERO_FRAMES_PER_DIRECTION = 8;
const HERO_DIRECTIONS = 8;
const HERO_ROWS_BY_SCREEN_OCTANT = [6, 7, 0, 1, 2, 3, 4, 5];
const HERO_IDLE_SPEED = 0.08;
const HERO_WALK_SPEED = 0.16;
const NPC_FRAME_SIZE = 80;
const NPC_FRAMES_PER_DIRECTION = 8;
const NPC_DIRECTIONS = 8;
const NPC_ROWS_BY_SCREEN_OCTANT = [6, 7, 0, 1, 2, 3, 4, 5];
const OBJECT_SPRITE_CONFIG = {
  chest: { scale: 0.075, yOffset: 10, labelY: -36 },
  door: { scale: 0.28, yOffset: 16, labelY: -166 },
  building: { scale: 0.7, yOffset: 8, labelY: -760, showLabel: false }
} as const;
const VEHICLE_SPRITE_CONFIG = { scale: 0.36, yOffset: 20 };
const BUILDING_DEPTH_BAND_COUNT = 36;
const BUILDING_DEPTH_BAND_BIAS = 0.5;
type ObjectSpriteKind = keyof typeof OBJECT_SPRITE_CONFIG;

type PlayerView = Container & {
  heroSprite?: AnimatedSprite;
  heroIdleFrames?: Texture[][];
  heroWalkFrames?: Texture[][];
  heroDirectionRow?: number;
  heroAnimationMode?: "idle" | "walk";
};

type HeroTextures = {
  idleTexture?: Texture;
  walkTexture?: Texture;
};

const isObjectSpriteKind = (kind: InteractiveObject["kind"]): kind is ObjectSpriteKind => kind in OBJECT_SPRITE_CONFIG;

type NpcView = Container & {
  npcSprite?: AnimatedSprite;
  npcIdleFrames?: Texture[][];
  npcWalkFrames?: Texture[][];
  npcDirectionRow?: number;
  npcAnimationMode?: "idle" | "walk";
};

export type NpcSpriteConfig = {
  idleTexture?: Texture;
  walkTexture?: Texture;
  frameSize?: number;
  scale?: number;
  anchorY?: number;
  yOffset?: number;
  labelY?: number;
  shadowX?: number;
  shadowY?: number;
};

const withLabel = (container: Container, label: string, color = 0xf4e9c7, y = -42) => {
  const text = new Text({
    text: label,
    style: {
      fill: color,
      fontFamily: "monospace",
      fontSize: 9,
      fontWeight: "700",
      stroke: { color: 0x050908, width: 3 }
    }
  });
  text.anchor.set(0.5, 1);
  text.position.set(0, y);
  container.addChild(text);
};

export const positionEntity = (container: Container, coord: { x: number; y: number; elevation?: number }) => {
  const screen = tileToScreen(coord);
  container.position.set(screen.x, screen.y - 10);
  container.zIndex = coord.x + coord.y + 1000 + (coord.elevation ?? 0) * 0.25;
};

const objectFootprintDepth = (object: InteractiveObject & { elevation?: number }) => {
  const footprint = object.footprint?.length ? object.footprint : [object];
  const depths = footprint.map((tile) => tile.x + tile.y);
  const footprintDepth = object.kind === "building" ? Math.min(...depths) : Math.max(...depths);
  return footprintDepth + 1000 + (object.elevation ?? 0) * 0.25;
};

const positionObject = (container: Container, object: InteractiveObject & { elevation?: number }) => {
  positionEntity(container, object);
  container.zIndex = objectFootprintDepth(object);
};

const buildingBandDepth = (object: InteractiveObject & { elevation?: number }, localY: number) =>
  object.x + object.y + localY / TILE_HEIGHT_HALF + 1000 + (object.elevation ?? 0) * 0.25 - BUILDING_DEPTH_BAND_BIAS;

const drawBuilding = (
  object: InteractiveObject & { elevation?: number },
  texture: Texture,
  config: (typeof OBJECT_SPRITE_CONFIG)["building"]
) => {
  const views: Container[] = [];
  const sourceFrame = texture.frame;
  const fullWidth = sourceFrame.width;
  const fullHeight = sourceFrame.height;

  const shadow = new Container();
  shadow.label = `${object.id}:shadow`;
  shadow.addChild(new Graphics().ellipse(0, 13, 14, 6).fill({ color: 0x020404, alpha: 0.32 }));
  positionEntity(shadow, object);
  shadow.zIndex = buildingBandDepth(object, 13) - 0.5;
  views.push(shadow);

  for (let index = 0; index < BUILDING_DEPTH_BAND_COUNT; index += 1) {
    const top = Math.floor((fullHeight * index) / BUILDING_DEPTH_BAND_COUNT);
    const bottom = index === BUILDING_DEPTH_BAND_COUNT - 1
      ? fullHeight
      : Math.floor((fullHeight * (index + 1)) / BUILDING_DEPTH_BAND_COUNT);
    const height = Math.max(1, bottom - top);
    const sliceTexture = new Texture({
      source: texture.source,
      frame: new Rectangle(sourceFrame.x, sourceFrame.y + top, fullWidth, height)
    });
    const localBottomY = config.yOffset + (bottom - fullHeight) * config.scale;
    const sprite = new Sprite(sliceTexture);
    sprite.anchor.set(0.5, 1);
    sprite.scale.set(config.scale);
    sprite.position.set(0, localBottomY);

    const slice = new Container();
    slice.label = `${object.id}:band-${index}`;
    slice.addChild(sprite);
    positionEntity(slice, object);
    slice.zIndex = buildingBandDepth(object, localBottomY);
    views.push(slice);
  }

  return views;
};
const createHeroFrames = (texture: Texture) => {
  const frames: Texture[][] = [];
  for (let row = 0; row < HERO_DIRECTIONS; row += 1) {
    frames[row] = [];
    for (let column = 0; column < HERO_FRAMES_PER_DIRECTION; column += 1) {
      frames[row].push(new Texture({
        source: texture.source,
        frame: new Rectangle(
          column * HERO_FRAME_SIZE,
          row * HERO_FRAME_SIZE,
          HERO_FRAME_SIZE,
          HERO_FRAME_SIZE
        )
      }));
    }
  }
  return frames;
};

const createNpcFrames = (texture: Texture, frameSize = NPC_FRAME_SIZE) => {
  const frames: Texture[][] = [];
  for (let row = 0; row < NPC_DIRECTIONS; row += 1) {
    frames[row] = [];
    for (let column = 0; column < NPC_FRAMES_PER_DIRECTION; column += 1) {
      frames[row].push(new Texture({
        source: texture.source,
        frame: new Rectangle(
          column * frameSize,
          row * frameSize,
          frameSize,
          frameSize
        )
      }));
    }
  }
  return frames;
};

const getDirectionRow = (from: { x: number; y: number }, to: { x: number; y: number }, rowsByOctant: number[]) => {
  const fromScreen = tileToScreen(from);
  const toScreen = tileToScreen(to);
  const dx = toScreen.x - fromScreen.x;
  const dy = toScreen.y - fromScreen.y;
  if (dx === 0 && dy === 0) return undefined;
  const octant = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  return rowsByOctant[octant];
};

export const setPlayerWalkDirection = (container: Container | undefined, from: { x: number; y: number }, to: { x: number; y: number }) => {
  const view = container as PlayerView | undefined;
  if (!view?.heroSprite || !view.heroWalkFrames) return;
  const row = getDirectionRow(from, to, HERO_ROWS_BY_SCREEN_OCTANT);
  if (row === undefined) return;
  if (view.heroDirectionRow !== row || view.heroAnimationMode !== "walk") {
    view.heroDirectionRow = row;
    view.heroAnimationMode = "walk";
    view.heroSprite.textures = view.heroWalkFrames[row];
    view.heroSprite.animationSpeed = HERO_WALK_SPEED;
  }
  view.heroSprite.gotoAndPlay(0);
};

export const setNpcWalkDirection = (container: Container | undefined, from: { x: number; y: number }, to: { x: number; y: number }) => {
  const view = container as NpcView | undefined;
  if (!view?.npcSprite) return;
  const frames = view.npcWalkFrames ?? view.npcIdleFrames;
  if (!frames) return;
  const row = getDirectionRow(from, to, NPC_ROWS_BY_SCREEN_OCTANT);
  if (row === undefined) return;
  const mode = view.npcWalkFrames ? "walk" : "idle";
  if (view.npcDirectionRow !== row || view.npcAnimationMode !== mode) {
    view.npcDirectionRow = row;
    view.npcAnimationMode = mode;
    view.npcSprite.textures = frames[row];
    view.npcSprite.animationSpeed = view.npcWalkFrames ? 0.16 : 0.08;
  }
  view.npcSprite.gotoAndPlay(0);
};

export const updatePlayerWalkAnimation = (container: Container | undefined, ticker: Ticker, moving: boolean) => {
  const view = container as PlayerView | undefined;
  const sprite = view?.heroSprite;
  if (!sprite) return;
  if (moving) {
    if (!sprite.playing) sprite.play();
    sprite.update(ticker);
    return;
  }

  if (view.heroIdleFrames) {
    const row = view.heroDirectionRow ?? 0;
    if (view.heroAnimationMode !== "idle") {
      view.heroAnimationMode = "idle";
      sprite.textures = view.heroIdleFrames[row];
      sprite.animationSpeed = HERO_IDLE_SPEED;
      sprite.gotoAndPlay(0);
    } else if (!sprite.playing) {
      sprite.play();
    }
    sprite.update(ticker);
  } else if (sprite.playing || sprite.currentFrame !== 0) {
    sprite.gotoAndStop(0);
  }
};

export const updateNpcWalkAnimation = (container: Container | undefined, ticker: Ticker, moving: boolean) => {
  const view = container as NpcView | undefined;
  const sprite = view?.npcSprite;
  if (!sprite) return;
  if (moving) {
    if (!sprite.playing) sprite.play();
    sprite.update(ticker);
    return;
  }

  if (view.npcIdleFrames) {
    const row = view.npcDirectionRow ?? 0;
    if (view.npcAnimationMode !== "idle") {
      view.npcAnimationMode = "idle";
      sprite.textures = view.npcIdleFrames[row];
      sprite.animationSpeed = 0.08;
      sprite.gotoAndPlay(0);
    } else if (!sprite.playing) {
      sprite.play();
    }
    sprite.update(ticker);
  } else if (sprite.playing || sprite.currentFrame !== 0) {
    sprite.gotoAndStop(0);
  }
};

export const drawPlayer = (player: PlayerState & { elevation?: number }, heroTextures?: HeroTextures) => {
  const container = new Container() as PlayerView;
  container.label = "player";
  const shadow = new Graphics().ellipse(0, 12, 15, 6).fill({ color: 0x030504, alpha: 0.42 });
  const walkFrames = heroTextures?.walkTexture ? createHeroFrames(heroTextures.walkTexture) : undefined;
  const idleFrames = heroTextures?.idleTexture ? createHeroFrames(heroTextures.idleTexture) : undefined;
  const initialFrames = idleFrames ?? walkFrames;
  if (initialFrames) {
    const sprite = new AnimatedSprite({
      textures: initialFrames[0],
      animationSpeed: idleFrames ? HERO_IDLE_SPEED : HERO_WALK_SPEED,
      autoPlay: true,
      autoUpdate: false
    });
    sprite.anchor.set(0.5, 0.9);
    sprite.scale.set(0.92);
    sprite.position.set(0, 14);
    sprite.gotoAndPlay(0);
    container.heroSprite = sprite;
    container.heroIdleFrames = idleFrames;
    container.heroWalkFrames = walkFrames;
    container.heroDirectionRow = 0;
    container.heroAnimationMode = idleFrames ? "idle" : "walk";
    container.addChild(shadow, sprite);
  } else {
    const body = new Graphics()
      .rect(-8, -18, 16, 22)
      .fill({ color: 0x1f5d82 })
      .stroke({ color: 0x0b1a22, width: 2 })
      .circle(0, -24, 8)
      .fill({ color: 0xf0c18c })
      .stroke({ color: 0x2b1710, width: 2 })
      .rect(-13, -10, 6, 18)
      .fill({ color: 0x9ca3ad })
      .rect(8, -10, 5, 18)
      .fill({ color: 0xd2b366 });
    container.addChild(shadow, body);
  }
  positionEntity(container, player);
  return container;
};

export const drawRemotePlayer = (player: RemotePlayerState & { elevation?: number }) => {
  const container = new Container();
  container.label = player.id;
  const color = Number.parseInt(player.color.replace("#", ""), 16);
  container.addChild(
    new Graphics()
      .ellipse(0, 11, 12, 5)
      .fill({ color: 0x030504, alpha: 0.32 })
      .rect(-7, -16, 14, 19)
      .fill({ color })
      .stroke({ color: 0x071013, width: 2 })
      .circle(0, -22, 7)
      .fill({ color: 0xdcc198 })
  );
  withLabel(container, player.name, 0x9eeaff);
  positionEntity(container, player);
  return container;
};

export const drawNpc = (npc: NpcState & { elevation?: number }, spriteConfig?: NpcSpriteConfig) => {
  const container = new Container() as NpcView;
  container.label = npc.id;
  const frameSize = spriteConfig?.frameSize ?? NPC_FRAME_SIZE;
  const idleFrames = spriteConfig?.idleTexture ? createNpcFrames(spriteConfig.idleTexture, frameSize) : undefined;
  const walkFrames = spriteConfig?.walkTexture ? createNpcFrames(spriteConfig.walkTexture, frameSize) : undefined;
  const initialFrames = idleFrames ?? walkFrames;
  if (initialFrames) {
    const shadow = new Graphics()
      .ellipse(0, 12, spriteConfig?.shadowX ?? 12, spriteConfig?.shadowY ?? 5)
      .fill({ color: 0x030504, alpha: 0.32 });
    const sprite = new AnimatedSprite({
      textures: initialFrames[0],
      animationSpeed: idleFrames ? 0.08 : 0.16,
      autoPlay: true,
      autoUpdate: false
    });
    sprite.anchor.set(0.5, spriteConfig?.anchorY ?? 0.88);
    sprite.scale.set(spriteConfig?.scale ?? 1);
    sprite.position.set(0, spriteConfig?.yOffset ?? 14);
    sprite.gotoAndPlay(0);
    container.npcSprite = sprite;
    container.npcIdleFrames = idleFrames;
    container.npcWalkFrames = walkFrames;
    container.npcDirectionRow = 0;
    container.npcAnimationMode = idleFrames ? "idle" : "walk";
    container.addChild(shadow, sprite);
    withLabel(container, npc.name, 0xf4e9c7, spriteConfig?.labelY ?? -62);
  } else {
    const sprite = new Graphics()
      .ellipse(0, 11, 12, 5)
      .fill({ color: 0x030504, alpha: 0.32 })
      .rect(-8, -18, 16, 22)
      .fill({ color: 0x4a6b34 })
      .stroke({ color: 0x17220f, width: 2 })
      .circle(0, -25, 8)
      .fill({ color: 0xd0b08b })
      .rect(-3, -32, 6, 5)
      .fill({ color: 0xdddddd });
    const bubble = new Graphics().roundRect(-12, -48, 24, 15, 4).fill({ color: 0xf3e7cf }).stroke({ color: 0x21160c, width: 2 });
    bubble.circle(-5, -41, 1.4).fill(0x21160c).circle(0, -41, 1.4).fill(0x21160c).circle(5, -41, 1.4).fill(0x21160c);
    container.addChild(sprite, bubble);
    withLabel(container, npc.name);
  }
  positionEntity(container, npc);
  return container;
};

export const drawObject = (object: InteractiveObject & { elevation?: number }, environmentSprites?: EnvironmentSpritePack) => {
  const container = new Container();
  container.label = object.id;
  const graphic = new Graphics().ellipse(0, 13, 14, 6).fill({ color: 0x020404, alpha: 0.32 });

  if (object.kind === "building" && environmentSprites?.objects.building) {
    return drawBuilding(object, environmentSprites.objects.building, OBJECT_SPRITE_CONFIG.building);
  }

  if (isObjectSpriteKind(object.kind) && environmentSprites?.objects[object.kind]) {
    const config = OBJECT_SPRITE_CONFIG[object.kind];
    const sprite = new Sprite(environmentSprites.objects[object.kind]);
    sprite.anchor.set(0.5, 1);
    sprite.scale.set(config.scale);
    sprite.position.set(0, config.yOffset);
    if (object.kind === "chest" && object.opened) {
      sprite.tint = 0x8f806f;
      sprite.alpha = 0.76;
    }
    container.addChild(graphic, sprite);
    if (!("showLabel" in config) || config.showLabel !== false) {
      withLabel(container, object.label, 0xf4e9c7, config.labelY);
    }
    positionObject(container, object);
    return container;
  } else if (object.kind === "vehicle") {
    const textures = object.vehicleDirection ? environmentSprites?.vehicles[object.vehicleDirection] : undefined;
    const texture = textures?.[object.vehicleVariant ?? 0];
    if (texture) {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5, 1);
      sprite.scale.set(VEHICLE_SPRITE_CONFIG.scale);
      sprite.position.set(0, VEHICLE_SPRITE_CONFIG.yOffset);
      container.addChild(graphic, sprite);
      positionObject(container, object);
      return container;
    }
  } else if (object.kind === "chest") {
    graphic
      .roundRect(-17, -16, 34, 24, 4)
      .fill({ color: object.opened ? 0x4a3720 : 0x9b5d22 })
      .stroke({ color: 0x2c1808, width: 3 })
      .rect(-15, -21, 30, 12)
      .fill({ color: object.opened ? 0x33281d : 0xc4862b })
      .stroke({ color: 0x2c1808, width: 2 })
      .rect(-3, -12, 6, 7)
      .fill({ color: 0xffd66b });
  } else if (object.kind === "campfire" && environmentSprites?.campfire.length) {
    const fire = new AnimatedSprite({
      textures: environmentSprites.campfire,
      animationSpeed: 0.12,
      autoPlay: true,
      loop: true
    });
    fire.anchor.set(0.5, 0.86);
    fire.scale.set(0.22);
    fire.position.set(0, 9);
    fire.gotoAndPlay(Math.abs((object.x * 13 + object.y * 17) % environmentSprites.campfire.length));
    container.addChild(graphic, fire);
    withLabel(container, object.label);
    positionObject(container, object);
    return container;
  } else if (object.kind === "campfire") {
    graphic
      .rect(-14, 3, 28, 5)
      .fill({ color: 0x5a371a })
      .circle(0, -10, 13)
      .fill({ color: 0xffb84d, alpha: 0.32 })
      .poly([0, -27, 9, -6, 0, 3, -8, -6])
      .fill({ color: 0xff7b2a })
      .poly([0, -18, 5, -4, 0, 2, -4, -4])
      .fill({ color: 0xfff0a3 });
  } else if (object.kind === "enemy") {
    graphic
      .rect(-10, -19, 20, 24)
      .fill({ color: object.hp === 0 ? 0x273022 : 0x4b8d31 })
      .stroke({ color: 0x14230e, width: 2 })
      .circle(0, -27, 9)
      .fill({ color: object.hp === 0 ? 0x394033 : 0x67a344 })
      .rect(-17, -12, 7, 4)
      .fill({ color: 0xd8d8d8 });
    if ((object.hp ?? 0) > 0) {
      graphic.rect(-17, -36, 34, 4).fill({ color: 0x340909 }).rect(-17, -36, 34 * ((object.hp ?? 1) / (object.maxHp ?? 1)), 4).fill({ color: 0xc64242 });
    }
  } else if (object.kind === "door") {
    graphic
      .rect(-15, -36, 30, 42)
      .fill({ color: 0x554536 })
      .stroke({ color: 0x211811, width: 3 })
      .circle(7, -14, 2)
      .fill({ color: 0xe0b95f });
  } else {
    graphic
      .circle(0, -9, 10)
      .fill({ color: 0x3f8f45 })
      .circle(5, -16, 5)
      .fill({ color: 0x91d26a });
  }

  container.addChild(graphic);
  withLabel(container, object.label);
  positionObject(container, object);
  return container;
};
