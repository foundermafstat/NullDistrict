import type { ShadowLedgerRunState, ShadowLedgerWorldStory, StoryObjectState } from "@nft-dnd/shared";

export type EnemyDirectorState = {
  activePatrolZoneIds: string[];
  blockedRouteIds: string[];
  witnessState: ShadowLedgerRunState["witnessState"];
  objectStates: StoryObjectState[];
};

export const createEnemyDirectorState = (
  run: ShadowLedgerRunState,
  story: ShadowLedgerWorldStory
): EnemyDirectorState => {
  const activePatrolZoneIds = story.patrolZones
    .filter((zone) => run.exposure >= zone.minExposure)
    .map((zone) => zone.id);
  const objectStates = story.objectStates.map((state) =>
    state.objectId === "orin-clinic" && run.witnessState === "disappeared"
      ? { ...state, visualState: "dark" as const }
      : state
  );

  return {
    activePatrolZoneIds,
    blockedRouteIds: run.exposure >= 60 ? ["hunted-market-lock"] : [],
    witnessState: run.witnessState,
    objectStates
  };
};
