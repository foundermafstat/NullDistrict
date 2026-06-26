import { Router } from "express";
import type { MemoryWorldState } from "../state/memoryWorldState";

export const createNpcRouter = (state: MemoryWorldState) => {
  const router = Router();

  router.get("/npcs", (_request, response) => {
    response.json(state.world.npcs);
  });

  return router;
};
