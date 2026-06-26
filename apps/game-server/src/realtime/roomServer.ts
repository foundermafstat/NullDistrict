import type { Server } from "node:http";
import type { RemotePlayerState } from "@nft-dnd/shared";
import { WebSocketServer } from "ws";
import type { MemoryWorldState } from "../state/memoryWorldState";

type ClientMessage =
  | { type: "hello"; player: RemotePlayerState }
  | { type: "position"; player: RemotePlayerState };

export const attachRoomServer = (server: Server, state: MemoryWorldState) => {
  const wss = new WebSocketServer({ server, path: "/ws" });

  const broadcastPositions = () => {
    const payload = JSON.stringify({
      type: "player_positions",
      players: [...state.remotes.values()]
    });
    for (const client of wss.clients) {
      if (client.readyState === client.OPEN) client.send(payload);
    }
  };

  wss.on("connection", (socket) => {
    socket.send(JSON.stringify({ type: "hello", players: [...state.remotes.values()] }));

    socket.on("message", (raw) => {
      try {
        const message = JSON.parse(String(raw)) as ClientMessage;
        if (message.type === "hello" || message.type === "position") {
          state.setRemote({ ...message.player, updatedAt: Date.now() });
          broadcastPositions();
        }
      } catch {
        socket.send(JSON.stringify({ type: "error", error: "invalid message" }));
      }
    });
  });

  const timer = setInterval(() => {
    state.moveFakeRemote();
    broadcastPositions();
  }, 2400);

  wss.on("close", () => clearInterval(timer));
  return wss;
};
