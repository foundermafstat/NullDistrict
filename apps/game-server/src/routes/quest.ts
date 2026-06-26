import { Router } from "express";
import { isQuestEventType } from "@nft-dnd/shared";
import type { MemoryWorldState } from "../state/memoryWorldState";

export const createQuestRouter = (state: MemoryWorldState) => {
  const router = Router();

  router.get("/quest", (_request, response) => {
    response.json(state.quest);
  });

  router.get("/quest/run", (_request, response) => {
    response.json(state.getQuestRun());
  });

  router.post("/quest/accept", (_request, response) => {
    response.json(state.acceptQuest());
  });

  router.post("/quest/event", (request, response) => {
    const { type, payload, exposureDelta } = request.body ?? {};
    if (!isQuestEventType(type)) {
      response.status(400).json({ error: "type is required" });
      return;
    }
    response.json(state.recordQuestEvent({ type, payload, exposureDelta }));
  });

  return router;
};
