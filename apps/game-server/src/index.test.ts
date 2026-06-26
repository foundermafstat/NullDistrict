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
    expect(world.body.objects.some((object: { id: string }) => object.id === "gate-k9")).toBe(true);
    expect(world.body.objects.some((object: { id: string }) => object.id === "xray-gate")).toBe(true);
    expect(world.body.npcs.some((npc: { id: string }) => npc.id === "lyra-vale")).toBe(true);
    expect(world.body.npcs.some((npc: { id: string }) => npc.id === "orin-vesk")).toBe(true);
    expect(world.body.story.zones.map((zone: { id: string }) => zone.id)).toContain("neon-clinic");
    expect(world.body.story.routeLocks.map((lock: { blockingObjectId: string }) => lock.blockingObjectId)).toContain("gate-k9");
    expect(world.body.story.patrolZones[0].minExposure).toBe(20);
    expect(world.body.objects.some((object: { id: string }) => object.id === "eidolon-drone-east-market")).toBe(false);

    const player = await request(app).put("/api/player/position").send({ x: 10, y: 11 });
    expect(player.body.x).toBe(10);

    const persisted = await request(app).get("/api/player");
    expect(persisted.body.y).toBe(11);
  });

  it("accepts a mock quest", async () => {
    const { app } = makeServer();
    const response = await request(app).post("/api/quest/accept");
    expect(response.body.status).toBe("active");

    const run = await request(app).get("/api/quest/run");
    expect(run.body.phase).toBe("public_signal");
    expect(run.body.runCommitment).toMatch(/^0x/);
    expect(run.body.events[0].type).toBe("QUEST_ACCEPTED");
  });

  it("records Shadow Ledger quest events", async () => {
    const { app } = makeServer();
    await request(app).post("/api/quest/accept");
    const response = await request(app).post("/api/quest/event").send({
      type: "PUBLIC_REVEAL",
      exposureDelta: 20,
      payload: { gateId: "gate-k9" }
    });

    expect(response.body.phase).toBe("lyra_warning");
    expect(response.body.exposure).toBe(20);
    expect(response.body.events.at(-1).payload.gateId).toBe("gate-k9");

    const world = await request(app).get("/api/world");
    expect(world.body.director.activePatrolZoneIds).toContain("east-market-drone-patrol");
    expect(world.body.objects.some((object: { id: string }) => object.id === "eidolon-drone-east-market")).toBe(true);
  });
});
