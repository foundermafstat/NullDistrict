import {
  generateDevProofFixture,
  verifyLocalZkConstraints,
  type QuestPublicInputs,
  type ZkContext,
  type ZkPrivateInputs,
  type ZkProofFixture
} from "@nft-dnd/shared";

export type ProofGenerationResult =
  | { status: "blocked"; reason: string }
  | { status: "ready"; fixture: ZkProofFixture };

export const canSubmitProof = (
  privateInputs: ZkPrivateInputs,
  context: ZkContext,
  publicInputs: QuestPublicInputs
) => verifyLocalZkConstraints(privateInputs, context, publicInputs);

export const generateProofForDemo = (
  privateInputs: ZkPrivateInputs,
  context: ZkContext,
  allowMockProof = import.meta.env.VITE_DEMO_MOCK_PROOF === "true"
): ProofGenerationResult => {
  if (!allowMockProof) {
    return { status: "blocked", reason: "VITE_DEMO_MOCK_PROOF is not enabled" };
  }
  return { status: "ready", fixture: generateDevProofFixture(privateInputs, context, true) };
};
