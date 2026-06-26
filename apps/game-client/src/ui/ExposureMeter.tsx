import type { ShadowLedgerRunState } from "@nft-dnd/shared";

type ExposureMeterProps = {
  run: ShadowLedgerRunState | null;
};

const labelByTier: Record<string, string> = {
  ghost: "GHOST SIGNAL",
  traceable: "TRACEABLE",
  hunted: "HUNTED",
  indexed: "INDEXED"
};

export const ExposureMeter = ({ run }: ExposureMeterProps) => {
  const exposure = run?.exposure ?? 0;
  const tier = run?.exposureTier ?? "ghost";

  return (
    <section className={`exposure-meter exposure-meter--${tier}`} aria-label="Exposure level">
      <div className="exposure-meter__label">
        <span>{labelByTier[tier]}</span>
        <strong>{exposure}%</strong>
      </div>
      <div className="exposure-meter__bar">
        <span style={{ width: `${exposure}%` }} />
      </div>
    </section>
  );
};
