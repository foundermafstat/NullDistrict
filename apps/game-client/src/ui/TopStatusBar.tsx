import { StatusPill } from "@nft-dnd/game-ui";
import type { HudStatus, PlayerState } from "@nft-dnd/shared";

type TopStatusBarProps = {
  player: PlayerState;
  status: HudStatus;
};

export const TopStatusBar = ({ player, status }: TopStatusBarProps) => (
  <header className="top-status">
    <div className="brand-mark" aria-hidden="true">✦</div>
    <div className="brand-title">Shadow Ledger</div>
    <div className="hp-block">
      <span>HP {player.hp}</span>
      <div className="meter"><span style={{ width: `${(player.hp / player.maxHp) * 100}%` }} /></div>
    </div>
    <div className="level-block">
      <span>Lv {player.level}</span>
      <div className="meter meter--xp"><span style={{ width: "48%" }} /></div>
    </div>
    <StatusPill>{status.connection}</StatusPill>
  </header>
);
