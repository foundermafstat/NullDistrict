import type { PlayerState, QuestEvent, QuestState, ShadowLedgerRunState, TileCoord, WorldMap } from "@nft-dnd/shared";
import { generateWorld } from "@nft-dnd/worldgen";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:4174";

const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init
  });
  if (!response.ok) throw new Error(`${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
};

export const loadWorld = async (): Promise<WorldMap> => {
  try {
    return await requestJson<WorldMap>("/api/world");
  } catch {
    return generateWorld("offline-old-road-ruins", 96, 96);
  }
};

export const loadPlayer = async (world: WorldMap): Promise<PlayerState> => {
  try {
    return await requestJson<PlayerState>("/api/player");
  } catch {
    const spawn = world.spawnPoints[0];
    return {
      id: "local-hero",
      name: "Rook",
      x: spawn.x,
      y: spawn.y,
      hp: 82,
      maxHp: 100,
      level: 4,
      direction: "south"
    };
  }
};

export const persistPlayerPosition = async (position: TileCoord) => {
  try {
    await requestJson<PlayerState>("/api/player/position", {
      method: "PUT",
      body: JSON.stringify(position)
    });
  } catch {
    return undefined;
  }
};

export const acceptQuestOnServer = async (): Promise<QuestState | undefined> => {
  try {
    return await requestJson<QuestState>("/api/quest/accept", { method: "POST" });
  } catch {
    return undefined;
  }
};

export const loadQuestRun = async (): Promise<ShadowLedgerRunState | undefined> => {
  try {
    return await requestJson<ShadowLedgerRunState>("/api/quest/run");
  } catch {
    return undefined;
  }
};

export const recordQuestEventOnServer = async (
  event: Pick<QuestEvent, "type" | "payload" | "exposureDelta">
): Promise<ShadowLedgerRunState | undefined> => {
  try {
    return await requestJson<ShadowLedgerRunState>("/api/quest/event", {
      method: "POST",
      body: JSON.stringify(event)
    });
  } catch {
    return undefined;
  }
};

export const wsUrl = () => API_BASE.replace(/^http/, "ws") + "/ws";
