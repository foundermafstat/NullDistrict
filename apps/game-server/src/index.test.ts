import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createGameServer } from "./index";

const servers: ReturnType<typeof createGameServer>[] = [];

const makeServer = () => {
  const server = createGameServer();
  servers.push(server);
  return server;
};

afterEach(async () => {
  for (const server of servers.splice(0)) {
    server.wss.close();
    await new Promise<void>((resolve) => server.server.close(() => resolve()));
  }
});

describe("game-server", () => {
  it("responds to health", async () => {
    const { app } = makeServer();
    const response = await request(app).get("/health");
    expect(response.body.ok).toBe(true);
  });

  it("returns world and persists player position", async () => {
    const { app } = makeServer();
    const world = await request(app).get("/api/world");
    expect(world.body.seed).toBe("old-road-ruins");
    expect(world.body.tiles.length).toBeGreaterThan(100);

    const player = await request(app).put("/api/player/position").send({ x: 10, y: 11 });
    expect(player.body.x).toBe(10);

    const persisted = await request(app).get("/api/player");
    expect(persisted.body.y).toBe(11);
  });

  it("accepts a mock quest", async () => {
    const { app } = makeServer();
    const response = await request(app).post("/api/quest/accept");
    expect(response.body.status).toBe("active");
  });
});
