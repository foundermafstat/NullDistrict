import type { InteractiveObject, NpcState, ShadowLedgerWorldStory, StoryZone, TileCoord, WorldMap, WorldTile } from "@nft-dnd/shared";

type StoryPlacement = {
  id: string;
  label: string;
  offset: TileCoord;
  object: Omit<InteractiveObject, "id" | "label" | "x" | "y">;
};

const tileKey = (coord: TileCoord) => `${coord.x}:${coord.y}`;

const nearestOpen = (tiles: WorldTile[], desired: TileCoord, occupied: Set<string>) =>
  [...tiles]
    .filter((tile) => tile.walkable && !occupied.has(tileKey(tile)))
    .sort(
      (a, b) =>
        Math.abs(a.x - desired.x) +
        Math.abs(a.y - desired.y) -
        (Math.abs(b.x - desired.x) + Math.abs(b.y - desired.y))
    )[0];

export const createShadowLedgerStoryWorld = (world: WorldMap): { objects: InteractiveObject[]; npcs: NpcState[]; story: ShadowLedgerWorldStory } => {
  const spawn = world.spawnPoints[0];
  const occupied = new Set(
    world.objects.flatMap((object) => (object.footprint?.length ? object.footprint : [object]).map(tileKey))
  );

  const placements: StoryPlacement[] = [
    {
      id: "gate-k9",
      label: "Gate K-9",
      offset: { x: 5, y: -2 },
      object: { kind: "door", blocking: true, action: "Open", opened: false }
    },
    {
      id: "lyra-terminal",
      label: "Lyra Node",
      offset: { x: 9, y: -4 },
      object: { kind: "resource", blocking: false, action: "Inspect" }
    },
    {
      id: "orin-clinic",
      label: "Neon Clinic",
      offset: { x: 12, y: 2 },
      object: { kind: "building", blocking: true, action: "Inspect" }
    },
    {
      id: "xray-gate",
      label: "X-Ray Gate",
      offset: { x: 17, y: -3 },
      object: { kind: "door", blocking: true, action: "Open", opened: false }
    },
    {
      id: "vault-a",
      label: "Blind Vault A",
      offset: { x: 21, y: -1 },
      object: { kind: "chest", blocking: true, action: "Open", opened: false }
    },
    {
      id: "vault-b",
      label: "Blind Vault B",
      offset: { x: 23, y: 1 },
      object: { kind: "chest", blocking: true, action: "Open", opened: false }
    },
    {
      id: "vault-c",
      label: "Blind Vault C",
      offset: { x: 25, y: 3 },
      object: { kind: "chest", blocking: true, action: "Open", opened: false }
    },
    {
      id: "final-terminal",
      label: "Final Proof Terminal",
      offset: { x: 29, y: -2 },
      object: { kind: "resource", blocking: false, action: "Inspect" }
    },
    {
      id: "eidolon-drone-east-market",
      label: "Eidolon Drone",
      offset: { x: 10, y: -8 },
      object: { kind: "enemy", blocking: false, action: "Attack", hp: 1, maxHp: 1 }
    }
  ];

  const storyObjects = placements.map(({ id, label, offset, object }) => {
    const tile = nearestOpen(world.tiles, { x: spawn.x + offset.x, y: spawn.y + offset.y }, occupied);
    occupied.add(tileKey(tile));
    return { ...object, id, label, x: tile.x, y: tile.y };
  });
  const objectById = new Map(storyObjects.map((object) => [object.id, object]));
  const zoneFor = (id: StoryZone["id"], label: string, objectId: string, radius: number, unlockPhase: StoryZone["unlockPhase"]): StoryZone => {
    const object = objectById.get(objectId);
    return {
      id,
      label,
      x: object?.x ?? spawn.x,
      y: object?.y ?? spawn.y,
      radius,
      unlockPhase
    };
  };

  const storyNpcs: NpcState[] = [
    {
      id: "city-voice-terminal",
      name: "City Voice",
      role: "Civic Terminal",
      dialogue: "Welcome to Null District. All civic access is verified through public event logs. Transparency is safety.",
      x: objectById.get("gate-k9")?.x ?? spawn.x,
      y: (objectById.get("gate-k9")?.y ?? spawn.y) + 1,
      choices: [
        { id: "ask", label: "Listen", effect: "ask" },
        { id: "leave", label: "Leave", effect: "leave" }
      ]
    },
    {
      id: "lyra-vale",
      name: "Lyra Vale",
      role: "Resistance Guide",
      dialogue: "Eidolon does not break chains. It reads them. Stop revealing. Start proving.",
      x: objectById.get("lyra-terminal")?.x ?? spawn.x,
      y: (objectById.get("lyra-terminal")?.y ?? spawn.y) + 1,
      choices: [
        { id: "accept", label: "Start proving", effect: "acceptQuest" },
        { id: "leave", label: "Leave", effect: "leave" }
      ]
    },
    {
      id: "orin-vesk",
      name: "Orin Vesk",
      role: "Witness",
      dialogue: "I can be your proof. Do not make me your transaction. Take the sealed Witness Credential.",
      x: objectById.get("orin-clinic")?.x ?? spawn.x,
      y: (objectById.get("orin-clinic")?.y ?? spawn.y) + 1,
      choices: [
        { id: "accept", label: "Receive Credential", effect: "acceptQuest" },
        { id: "leave", label: "Leave", effect: "leave" }
      ]
    },
    {
      id: "the-auditor",
      name: "The Auditor",
      role: "Eidolon Index",
      dialogue: "A secret is just an unindexed transaction.",
      x: objectById.get("final-terminal")?.x ?? spawn.x,
      y: (objectById.get("final-terminal")?.y ?? spawn.y) + 1,
      choices: [
        { id: "ask", label: "Query", effect: "ask" },
        { id: "leave", label: "Leave", effect: "leave" }
      ]
    }
  ];

  return {
    objects: [...world.objects, ...storyObjects],
    npcs: [...world.npcs, ...storyNpcs],
    story: {
      zones: [
        { id: "entrance", label: "Null District Entrance", x: spawn.x, y: spawn.y, radius: 6, unlockPhase: "intro" },
        zoneFor("gate-k9", "Gate K-9", "gate-k9", 4, "intro"),
        zoneFor("lyra-node", "Lyra Node", "lyra-terminal", 4, "lyra_warning"),
        zoneFor("neon-clinic", "Neon Clinic", "orin-clinic", 5, "neon_clinic"),
        zoneFor("xray-gate", "X-Ray Gate", "xray-gate", 5, "stellar_anchor"),
        zoneFor("blind-vault", "Blind Vault", "vault-a", 6, "blind_vault"),
        zoneFor("final-terminal", "Final Proof Terminal", "final-terminal", 5, "final_proof")
      ],
      objectStates: [
        { objectId: "gate-k9", zoneId: "gate-k9", visualState: "locked", activeFromPhase: "intro" },
        { objectId: "lyra-terminal", zoneId: "lyra-node", visualState: "idle", activeFromPhase: "lyra_warning" },
        { objectId: "orin-clinic", zoneId: "neon-clinic", visualState: "idle", activeFromPhase: "neon_clinic" },
        { objectId: "xray-gate", zoneId: "xray-gate", visualState: "locked", activeFromPhase: "stellar_anchor" },
        { objectId: "vault-a", zoneId: "blind-vault", visualState: "sealed", activeFromPhase: "blind_vault" },
        { objectId: "vault-b", zoneId: "blind-vault", visualState: "sealed", activeFromPhase: "blind_vault" },
        { objectId: "vault-c", zoneId: "blind-vault", visualState: "sealed", activeFromPhase: "blind_vault" },
        { objectId: "final-terminal", zoneId: "final-terminal", visualState: "verifying", activeFromPhase: "final_proof" }
      ],
      routeLocks: [
        {
          id: "gate-k9-route",
          fromZoneId: "entrance",
          toZoneId: "lyra-node",
          blockingObjectId: "gate-k9",
          unlockPhase: "lyra_warning"
        },
        {
          id: "xray-gate-route",
          fromZoneId: "neon-clinic",
          toZoneId: "blind-vault",
          blockingObjectId: "xray-gate",
          unlockPhase: "witness_gate"
        }
      ],
      patrolZones: [
        {
          id: "east-market-drone-patrol",
          label: "East Market Drone Patrol",
          x: objectById.get("eidolon-drone-east-market")?.x ?? spawn.x,
          y: objectById.get("eidolon-drone-east-market")?.y ?? spawn.y,
          radius: 7,
          minExposure: 20
        }
      ]
    }
  };
};
