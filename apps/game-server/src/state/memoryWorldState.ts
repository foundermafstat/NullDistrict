import {
  appendQuestEvent,
  createInitialShadowLedgerRun,
  type PlayerState,
  type QuestEvent,
  type QuestState,
  type RemotePlayerState,
  type TileCoord
} from "@nft-dnd/shared";
import { generateWorld } from "@nft-dnd/worldgen";
import { createEnemyDirectorState } from "./enemyDirector";
import { createShadowLedgerStoryWorld } from "./shadowLedgerStoryWorld";

export type MemoryWorldState = ReturnType<typeof createMemoryWorldState>;

export const createMemoryWorldState = () => {
  const baseWorld = generateWorld("old-road-ruins", 96, 96);
  const storyWorld = createShadowLedgerStoryWorld(baseWorld);
  const world = { ...baseWorld, objects: storyWorld.objects, npcs: storyWorld.npcs };
  const spawn = world.spawnPoints[0];
  const player: PlayerState = {
    id: "local-hero",
    name: "Rook",
    x: spawn.x,
    y: spawn.y,
    hp: 82,
    maxHp: 100,
    level: 4,
    direction: "south"
  };
  const quest: QuestState = {
    id: "shadow-ledger-001",
    title: "Shadow Ledger",
    giver: "City Voice",
    description: "Reach Gate K-9 and discover why public blockchain events can become route intelligence.",
    objective: "Reach Gate K-9",
    status: "available",
    progress: 0,
    target: 10
  };
  let questRun = createInitialShadowLedgerRun("shadow-ledger-001", `${player.id}:${world.seed}`);
  const remotes = new Map<string, RemotePlayerState>();

  const fakeRemote: RemotePlayerState = {
    id: "remote-scout",
    name: "Scout",
    x: spawn.x + 4,
    y: spawn.y - 3,
    hp: 76,
    maxHp: 90,
    level: 3,
    direction: "east",
    color: "#61d6ff",
    updatedAt: Date.now()
  };

  remotes.set(fakeRemote.id, fakeRemote);

  return {
    world,
    story: storyWorld.story,
    player,
    quest,
    remotes,
    setPlayerPosition(position: TileCoord) {
      player.x = position.x;
      player.y = position.y;
      return player;
    },
    acceptQuest() {
      quest.status = "active";
      questRun = appendQuestEvent(questRun, {
        id: `event-${questRun.events.length + 1}`,
        type: "QUEST_ACCEPTED",
        phase: questRun.phase,
        createdAt: Date.now()
      });
      return quest;
    },
    getQuestRun() {
      return questRun;
    },
    getDirectorState() {
      return createEnemyDirectorState(questRun, storyWorld.story);
    },
    getVisibleObjects() {
      const director = createEnemyDirectorState(questRun, storyWorld.story);
      return world.objects.filter((object) =>
        object.id !== "eidolon-drone-east-market" || director.activePatrolZoneIds.includes("east-market-drone-patrol")
      );
    },
    recordQuestEvent(event: Pick<QuestEvent, "type" | "payload" | "exposureDelta">) {
      questRun = appendQuestEvent(questRun, {
        id: `event-${questRun.events.length + 1}`,
        phase: questRun.phase,
        createdAt: Date.now(),
        ...event
      });
      return questRun;
    },
    setRemote(remote: RemotePlayerState) {
      remotes.set(remote.id, remote);
      return [...remotes.values()];
    },
    moveFakeRemote() {
      const current = remotes.get(fakeRemote.id) ?? fakeRemote;
      const next = {
        ...current,
        x: current.x + (current.x % 2 === 0 ? 1 : -1),
        y: current.y + (current.y % 2 === 0 ? -1 : 1),
        updatedAt: Date.now()
      };
      remotes.set(fakeRemote.id, next);
      return next;
    }
  };
};
