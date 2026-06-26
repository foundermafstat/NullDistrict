import http from "node:http";
import cors from "cors";
import express from "express";
import { createNpcRouter } from "./routes/npc";
import { createPlayerRouter } from "./routes/player";
import { createQuestRouter } from "./routes/quest";
import { createWorldRouter } from "./routes/world";
import { attachRoomServer } from "./realtime/roomServer";
import { createMemoryWorldState } from "./state/memoryWorldState";

export const createGameServer = () => {
  const state = createMemoryWorldState();
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.json({ ok: true, service: "game-server" });
  });

  app.use("/api", createWorldRouter(state));
  app.use("/api", createPlayerRouter(state));
  app.use("/api", createNpcRouter(state));
  app.use("/api", createQuestRouter(state));

  const server = http.createServer(app);
  const wss = attachRoomServer(server, state);

  return { app, server, state, wss };
};

if (process.env.NODE_ENV !== "test") {
  const port = Number(process.env.PORT ?? 4174);
  const { server } = createGameServer();
  server.listen(port, () => {
    console.log(`game-server listening on http://localhost:${port}`);
  });
}
