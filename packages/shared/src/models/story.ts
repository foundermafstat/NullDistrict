import type { QuestPhase } from "./quest";
import type { TileCoord } from "./world";

export type StoryZoneId =
  | "entrance"
  | "gate-k9"
  | "lyra-node"
  | "neon-clinic"
  | "xray-gate"
  | "blind-vault"
  | "final-terminal";

export type StoryZone = TileCoord & {
  id: StoryZoneId;
  label: string;
  radius: number;
  unlockPhase: QuestPhase;
};

export type StoryObjectState = {
  objectId: string;
  zoneId: StoryZoneId;
  visualState: "idle" | "locked" | "open" | "sealed" | "dark" | "verifying";
  activeFromPhase: QuestPhase;
};

export type RouteLock = {
  id: string;
  fromZoneId: StoryZoneId;
  toZoneId: StoryZoneId;
  blockingObjectId: string;
  unlockPhase: QuestPhase;
};

export type PatrolZone = TileCoord & {
  id: string;
  label: string;
  radius: number;
  minExposure: number;
};

export type ShadowLedgerWorldStory = {
  zones: StoryZone[];
  objectStates: StoryObjectState[];
  routeLocks: RouteLock[];
  patrolZones: PatrolZone[];
};
