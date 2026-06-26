import { Router } from "express";
import type { MemoryWorldState } from "../state/memoryWorldState";

export const createPlayerRouter = (state: MemoryWorldState) => {
  const router = Router();

  router.get("/player", (_request, response) => {
    response.json(state.player);
  });

  router.put("/player/position", (request, response) => {
    const { x, y } = request.body ?? {};
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      response.status(400).json({ error: "x and y are required numbers" });
      return;
    }
    response.json(state.setPlayerPosition({ x, y }));
  });

  return router;
};
