import { Router } from "express";
import type { MemoryWorldState } from "../state/memoryWorldState";

export const createQuestRouter = (state: MemoryWorldState) => {
  const router = Router();

  router.get("/quest", (_request, response) => {
    response.json(state.quest);
  });

  router.post("/quest/accept", (_request, response) => {
    response.json(state.acceptQuest());
  });

  return router;
};
