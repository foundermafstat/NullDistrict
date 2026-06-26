import { Router } from "express";
import type { MemoryWorldState } from "../state/memoryWorldState";

export const createWorldRouter = (state: MemoryWorldState) => {
  const router = Router();

  router.get("/world", (_request, response) => {
    response.json({
      seed: state.world.seed,
      width: state.world.width,
      height: state.world.height,
      spawnPoints: state.world.spawnPoints,
      tiles: state.world.tiles,
      objects: state.getVisibleObjects(),
      npcs: state.world.npcs,
      story: state.story,
      director: state.getDirectorState()
    });
  });

  return router;
};
