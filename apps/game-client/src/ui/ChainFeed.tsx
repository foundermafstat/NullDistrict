import type { QuestEvent } from "@nft-dnd/shared";

type ChainFeedProps = {
  events: QuestEvent[];
};

const feedLineFor = (event: QuestEvent) => {
  if (event.type === "PLAYER_MOVED") return `route sample ${event.payload?.x}:${event.payload?.y}`;
  if (event.type === "SCENE_ADVANCED") return "scene advanced";
  if (event.type === "QUEST_ACCEPTED") return "run started";
  if (event.type === "PUBLIC_REVEAL") return `public reveal indexed +${event.exposureDelta ?? 0}`;
  if (event.type === "PROOF_GENERATED") return "proof generated, private inputs sealed";
  if (event.type === "CONTRACT_CONFIRMED") return "Soroban confirmation received";
  return "event indexed";
};

export const ChainFeed = ({ events }: ChainFeedProps) => {
  const visibleEvents = events.slice(-3);

  return (
    <section className="chain-feed" aria-label="Eidolon index feed">
      <strong>EIDOLON INDEX</strong>
      {visibleEvents.length ? (
        visibleEvents.map((event) => <span key={event.id}>{feedLineFor(event)}</span>)
      ) : (
        <span>no actionable data</span>
      )}
    </section>
  );
};
