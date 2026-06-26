import { describe, expect, it } from "vitest";
import { QUEST_PHASES } from "./quest";
import { SHADOW_LEDGER_SCENES, getSceneForPhase } from "./dialogue";

describe("Shadow Ledger scene registry", () => {
  it("covers every quest phase exactly once", () => {
    expect(SHADOW_LEDGER_SCENES.map((scene) => scene.phase)).toEqual(QUEST_PHASES);
  });

  it("returns scene copy for active phases", () => {
    expect(getSceneForPhase("neon_clinic").speaker).toBe("Orin Vesk");
    expect(getSceneForPhase("badge_claim").objective).toContain("badge");
  });
});
