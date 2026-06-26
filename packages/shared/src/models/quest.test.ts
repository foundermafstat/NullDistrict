import { describe, expect, it } from "vitest";

import {
  appendQuestEvent,
  createInitialShadowLedgerRun,
  createRunCommitment,
  getExposureTier,
  replayQuestEvents,
  toPublicRewardCommitment,
  toPublicWitnessCredential,
  canTransitionQuestPhase,
  type SealedRewardCommitment,
  type SealedWitnessCredential
} from "./quest";

describe("Shadow Ledger quest models", () => {
  it("maps exposure to the design tiers", () => {
    expect(getExposureTier(-5)).toBe("ghost");
    expect(getExposureTier(20)).toBe("ghost");
    expect(getExposureTier(21)).toBe("traceable");
    expect(getExposureTier(50)).toBe("traceable");
    expect(getExposureTier(51)).toBe("hunted");
    expect(getExposureTier(80)).toBe("hunted");
    expect(getExposureTier(81)).toBe("indexed");
    expect(getExposureTier(120)).toBe("indexed");
  });

  it("keeps witness identity out of the public credential DTO", () => {
    const sealedCredential: SealedWitnessCredential = {
      public: {
        id: "cred-orin",
        label: "Witness Credential: sealed",
        witnessRoot: "0xroot",
        issuer: "orin-vesk",
        issuedAt: 1,
        status: "sealed"
      },
      secret: {
        witnessId: "orin-vesk",
        witnessSecret: "0xsecret",
        merklePath: ["0xpath"]
      }
    };

    const publicCredential = toPublicWitnessCredential(sealedCredential);

    expect(publicCredential).toEqual(sealedCredential.public);
    expect(JSON.stringify(publicCredential)).not.toContain("witnessId");
    expect(JSON.stringify(publicCredential)).not.toContain("witnessSecret");
  });

  it("keeps reward salt out of the public commitment DTO", () => {
    const sealedReward: SealedRewardCommitment = {
      public: {
        commitment: "0xcommitment",
        questId: "shadow-ledger-001",
        label: "Blind Vault A",
        status: "sealed"
      },
      secret: {
        rewardId: "rare-badge",
        rewardSalt: "0xsalt",
        exactTier: "rare"
      }
    };

    const publicReward = toPublicRewardCommitment(sealedReward);

    expect(publicReward).toEqual(sealedReward.public);
    expect(JSON.stringify(publicReward)).not.toContain("rewardSalt");
    expect(JSON.stringify(publicReward)).not.toContain("rewardId");
  });

  it("allows only stepwise quest phase transitions", () => {
    expect(canTransitionQuestPhase("intro", "public_signal")).toBe(true);
    expect(canTransitionQuestPhase("intro", "badge_claim")).toBe(false);
  });

  it("replays quest events into phase and exposure state", () => {
    const initial = createInitialShadowLedgerRun("shadow-ledger-001", "player-seed");
    const accepted = appendQuestEvent(initial, {
      id: "event-1",
      type: "QUEST_ACCEPTED",
      phase: initial.phase,
      createdAt: 1
    });
    const revealed = appendQuestEvent(accepted, {
      id: "event-2",
      type: "PUBLIC_REVEAL",
      phase: accepted.phase,
      createdAt: 2,
      exposureDelta: 20
    });

    expect(revealed.phase).toBe("lyra_warning");
    expect(revealed.exposure).toBe(20);
    expect(revealed.exposureTier).toBe("ghost");
    expect(replayQuestEvents(initial, revealed.events)).toEqual(revealed);
  });

  it("moves Reveal and Prove choices through gate and vault phases", () => {
    const run = createInitialShadowLedgerRun("shadow-ledger-001", "player-seed");
    const atPublicSignal = appendQuestEvent(run, {
      id: "event-1",
      type: "QUEST_ACCEPTED",
      phase: run.phase,
      createdAt: 1
    });
    const atLyra = appendQuestEvent(atPublicSignal, {
      id: "event-2",
      type: "PUBLIC_REVEAL",
      phase: atPublicSignal.phase,
      createdAt: 2,
      exposureDelta: 20
    });
    const atWitnessGate = { ...atLyra, phase: "witness_gate" as const };
    const atVault = appendQuestEvent(atWitnessGate, {
      id: "event-3",
      type: "PROOF_GENERATED",
      phase: atWitnessGate.phase,
      createdAt: 3,
      exposureDelta: 5
    });
    const atFinalProof = appendQuestEvent(atVault, {
      id: "event-4",
      type: "PUBLIC_REVEAL",
      phase: atVault.phase,
      createdAt: 4,
      exposureDelta: 25
    });

    expect(atVault.phase).toBe("blind_vault");
    expect(atFinalProof.phase).toBe("final_proof");
    expect(atFinalProof.exposure).toBe(50);
  });

  it("advances narrative scenes between choice gates", () => {
    const run = { ...createInitialShadowLedgerRun("shadow-ledger-001", "player-seed"), phase: "lyra_warning" as const };
    const clinic = appendQuestEvent(run, {
      id: "event-1",
      type: "SCENE_ADVANCED",
      phase: run.phase,
      createdAt: 1
    });
    const anchor = appendQuestEvent(clinic, {
      id: "event-2",
      type: "SCENE_ADVANCED",
      phase: clinic.phase,
      createdAt: 2
    });
    const gate = appendQuestEvent(anchor, {
      id: "event-3",
      type: "SCENE_ADVANCED",
      phase: anchor.phase,
      createdAt: 3
    });

    expect(clinic.phase).toBe("neon_clinic");
    expect(anchor.phase).toBe("stellar_anchor");
    expect(gate.phase).toBe("witness_gate");
  });

  it("derives witness consequence from witness-gate choices", () => {
    const run = { ...createInitialShadowLedgerRun("shadow-ledger-001", "player-seed"), phase: "witness_gate" as const };
    const protectedRun = appendQuestEvent(run, {
      id: "event-1",
      type: "PROOF_GENERATED",
      phase: run.phase,
      createdAt: 1,
      exposureDelta: 5
    });
    const atRiskRun = appendQuestEvent(run, {
      id: "event-2",
      type: "PUBLIC_REVEAL",
      phase: run.phase,
      createdAt: 2,
      exposureDelta: 40
    });
    const disappearedRun = appendQuestEvent(atRiskRun, {
      id: "event-3",
      type: "PUBLIC_REVEAL",
      phase: atRiskRun.phase,
      createdAt: 3,
      exposureDelta: 20
    });

    expect(protectedRun.witnessState).toBe("protected");
    expect(atRiskRun.witnessState).toBe("at_risk");
    expect(disappearedRun.witnessState).toBe("disappeared");
  });

  it("creates deterministic run commitments from quest and player seed", () => {
    expect(createRunCommitment("shadow-ledger-001", "seed-a")).toBe(createRunCommitment("shadow-ledger-001", "seed-a"));
    expect(createRunCommitment("shadow-ledger-001", "seed-a")).not.toBe(createRunCommitment("shadow-ledger-001", "seed-b"));
  });
});
