import { describe, expect, it } from "vitest";
import { buildWitnessLeaf, buildZkPublicInputs, merkleParent, type ZkContext, type ZkPrivateInputs } from "@nft-dnd/shared";
import { canSubmitProof, generateProofForDemo } from "./generateProof";

const privateInputs: ZkPrivateInputs = {
  witnessId: "orin-vesk",
  witnessSecret: "0xsecret",
  witnessMerklePath: ["0xsibling"],
  routeChoices: ["gate-k9"],
  dialogueChoices: ["lyra", "orin"],
  exactScore: 40,
  rewardId: "vault-a",
  rewardSalt: "0xsalt",
  secretRunSeed: "0xseed"
};
const context: ZkContext = {
  questId: "shadow-ledger-001",
  playerWalletHash: "0xwallet",
  witnessRoot: merkleParent(buildWitnessLeaf(privateInputs.witnessId, privateInputs.witnessSecret), "0xsibling")
};

describe("client proof generation seam", () => {
  it("checks constraints and blocks fixture proof unless explicitly enabled", () => {
    const publicInputs = buildZkPublicInputs(privateInputs, context);

    expect(canSubmitProof(privateInputs, context, publicInputs)).toBe(true);
    expect(generateProofForDemo(privateInputs, context, false).status).toBe("blocked");
    expect(generateProofForDemo(privateInputs, context, true).status).toBe("ready");
  });
});
