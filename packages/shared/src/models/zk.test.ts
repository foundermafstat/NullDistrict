import { describe, expect, it } from "vitest";
import {
  buildNullifier,
  buildRewardCommitment,
  buildWitnessLeaf,
  buildZkPublicInputs,
  generateDevProofFixture,
  merkleParent,
  verifyLocalZkConstraints,
  type ZkContext,
  type ZkPrivateInputs
} from "./zk";

const privateInputs: ZkPrivateInputs = {
  witnessId: "orin-vesk",
  witnessSecret: "0xwitnesssecret",
  witnessMerklePath: ["0xsibling"],
  routeChoices: ["gate-k9", "neon-clinic"],
  dialogueChoices: ["lyra", "orin"],
  exactScore: 60,
  rewardId: "vault-a-rare",
  rewardSalt: "0xrewardsalt",
  secretRunSeed: "0xrunseed"
};

const witnessRoot = merkleParent(buildWitnessLeaf(privateInputs.witnessId, privateInputs.witnessSecret), "0xsibling");
const context: ZkContext = {
  questId: "shadow-ledger-001",
  playerWalletHash: "0xwallet",
  witnessRoot
};

describe("Shadow Ledger ZK model", () => {
  it("builds public inputs without leaking private witness or reward data", () => {
    const publicInputs = buildZkPublicInputs(privateInputs, context);
    const serialized = JSON.stringify(publicInputs);

    expect(publicInputs.rewardCommitment).toBe(buildRewardCommitment(privateInputs.rewardId, privateInputs.rewardSalt, context.questId));
    expect(publicInputs.nullifier).toBe(buildNullifier(context.playerWalletHash, context.questId, privateInputs.secretRunSeed));
    expect(serialized).not.toContain("orin-vesk");
    expect(serialized).not.toContain("0xrewardsalt");
    expect(serialized).not.toContain("0xrunseed");
  });

  it("validates local constraints before a proof can be submitted", () => {
    const publicInputs = buildZkPublicInputs(privateInputs, context);
    expect(verifyLocalZkConstraints(privateInputs, context, publicInputs)).toBe(true);
    expect(verifyLocalZkConstraints({ ...privateInputs, exactScore: 10 }, context, publicInputs)).toBe(false);
  });

  it("requires an explicit dev flag before creating a fixture proof", () => {
    expect(() => generateDevProofFixture(privateInputs, context, false)).toThrow("DEMO_MOCK_PROOF");
    expect(generateDevProofFixture(privateInputs, context, true).proof).toMatch(/^0x/);
  });
});
