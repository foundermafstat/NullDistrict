import type {
  InteractiveObject,
  PlayerState,
  RemotePlayerState,
  TileCoord,
  WorldMap
} from "@nft-dnd/shared";
import { PixiWorld, type JoystickVector, type PixiWorldSelection } from "@nft-dnd/isometric-engine";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type PixiWorldHandle = {
  moveAlong: (path: TileCoord[], onComplete?: () => void) => void;
  setObjects: (objects: InteractiveObject[]) => void;
  setRemotePlayers: (players: RemotePlayerState[]) => void;
  setPath: (path: TileCoord[]) => void;
  setJoystickVector: (vector?: JoystickVector) => void;
  showFloatingDamage: (tile: TileCoord, amount: number) => void;
};

type PixiWorldViewProps = {
  world: WorldMap;
  player: PlayerState;
  objects: InteractiveObject[];
  remotePlayers: RemotePlayerState[];
  onSelection: (selection: PixiWorldSelection) => void;
  onHover: (tile: TileCoord) => void;
  onPlayerStep: (tile: TileCoord) => void;
  onStats: (stats: { fps: number; chunkCount: number }) => void;
};

export const PixiWorldView = forwardRef<PixiWorldHandle, PixiWorldViewProps>(
  ({ world, player, objects, remotePlayers, onSelection, onHover, onPlayerStep, onStats }, ref) => {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const worldRef = useRef<PixiWorld | null>(null);

    useImperativeHandle(ref, () => ({
      moveAlong: (path, onComplete) => worldRef.current?.moveAlong(path, onComplete),
      setObjects: (nextObjects) => worldRef.current?.setObjects(nextObjects),
      setRemotePlayers: (players) => worldRef.current?.setRemotePlayers(players),
      setPath: (path) => worldRef.current?.setPath(path),
      setJoystickVector: (vector) => worldRef.current?.setJoystickVector(vector),
      showFloatingDamage: (tile, amount) => worldRef.current?.showFloatingDamage(tile, amount)
    }));

    useEffect(() => {
      if (!hostRef.current) return;
      let cancelled = false;
      const pixi = new PixiWorld({
        container: hostRef.current,
        world,
        player,
        objects,
        remotePlayers,
        onTileSelect: onSelection,
        onTileHover: onHover,
        onPlayerStep,
        onStats
      });
      worldRef.current = pixi;
      pixi.init().then(() => {
        if (cancelled) pixi.destroy();
      }).catch((error) => {
        console.error("PixiWorld init failed", error);
      });
      return () => {
        cancelled = true;
        pixi.destroy();
        worldRef.current = null;
      };
    }, [world]);

    useEffect(() => {
      worldRef.current?.setObjects(objects);
    }, [objects]);

    useEffect(() => {
      worldRef.current?.setRemotePlayers(remotePlayers);
    }, [remotePlayers]);

    return <div className="pixi-host" ref={hostRef} data-testid="pixi-host" />;
  }
);

PixiWorldView.displayName = "PixiWorldView";
