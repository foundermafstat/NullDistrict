import { describe, expect, it } from "vitest";

import {
  getExposureTier,
  toPublicRewardCommitment,
  toPublicWitnessCredential,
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
});
