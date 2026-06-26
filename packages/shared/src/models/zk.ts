import type { BadgeMetadata, HexString, QuestPublicInputs } from "./quest";

export type ZkPrivateInputs = {
  witnessId: string;
  witnessSecret: HexString;
  witnessMerklePath: HexString[];
  routeChoices: string[];
  dialogueChoices: string[];
  exactScore: number;
  rewardId: string;
  rewardSalt: HexString;
  secretRunSeed: HexString;
};

export type ZkContext = {
  questId: string;
  playerWalletHash: HexString;
  witnessRoot: HexString;
};

export type ZkProofFixture = {
  proof: HexString;
  proofHash: HexString;
  publicInputsHash: HexString;
  publicInputs: QuestPublicInputs;
};

const stableHex = (input: string): HexString => {
  const chunks: string[] = [];
  for (let seed = 0; seed < 8; seed += 1) {
    let hash = 0x811c9dc5 ^ seed;
    for (let index = 0; index < input.length; index += 1) {
      hash ^= input.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }
    chunks.push((hash >>> 0).toString(16).padStart(8, "0"));
  }
  return `0x${chunks.join("")}`;
};

export const buildWitnessLeaf = (witnessId: string, witnessSecret: HexString): HexString =>
  stableHex(`witness:${witnessId}:${witnessSecret}`);

export const merkleParent = (left: HexString, right: HexString): HexString =>
  stableHex(`node:${left}:${right}`);

export const merkleRootFromPath = (leaf: HexString, path: HexString[]) =>
  path.reduce((current, sibling) => merkleParent(current, sibling), leaf);

export const verifyWitnessMembership = (privateInputs: ZkPrivateInputs, witnessRoot: HexString) =>
  merkleRootFromPath(buildWitnessLeaf(privateInputs.witnessId, privateInputs.witnessSecret), privateInputs.witnessMerklePath) === witnessRoot;

export const calculateQuestScore = (routeChoices: string[], dialogueChoices: string[]) =>
  routeChoices.length * 20 + dialogueChoices.length * 10;

export const scoreTierFromScore = (score: number): BadgeMetadata["scoreTier"] => {
  if (score >= 80) return "Legendary";
  if (score >= 40) return "Rare";
  return "Common";
};

export const endingFromScore = (score: number): BadgeMetadata["ending"] => {
  if (score >= 80) return "Ghost Signal";
  if (score >= 40) return "Silent Trace";
  return "Indexed";
};

export const buildRewardCommitment = (rewardId: string, rewardSalt: HexString, questId: string): HexString =>
  stableHex(`reward:${rewardId}:${rewardSalt}:${questId}`);

export const buildNullifier = (playerWalletHash: HexString, questId: string, secretRunSeed: HexString): HexString =>
  stableHex(`nullifier:${playerWalletHash}:${questId}:${secretRunSeed}`);

export const buildZkPublicInputs = (privateInputs: ZkPrivateInputs, context: ZkContext): QuestPublicInputs => {
  const computedScore = calculateQuestScore(privateInputs.routeChoices, privateInputs.dialogueChoices);
  return {
    questId: context.questId,
    playerWalletHash: context.playerWalletHash,
    witnessRoot: context.witnessRoot,
    rewardCommitment: buildRewardCommitment(privateInputs.rewardId, privateInputs.rewardSalt, context.questId),
    scoreTier: scoreTierFromScore(computedScore),
    ending: endingFromScore(computedScore),
    exposureTier: "Ghost",
    nullifier: buildNullifier(context.playerWalletHash, context.questId, privateInputs.secretRunSeed)
  };
};

export const verifyLocalZkConstraints = (
  privateInputs: ZkPrivateInputs,
  context: ZkContext,
  publicInputs: QuestPublicInputs
) => {
  const computedPublicInputs = buildZkPublicInputs(privateInputs, context);
  return (
    verifyWitnessMembership(privateInputs, context.witnessRoot) &&
    privateInputs.exactScore === calculateQuestScore(privateInputs.routeChoices, privateInputs.dialogueChoices) &&
    JSON.stringify(computedPublicInputs) === JSON.stringify(publicInputs)
  );
};

export const generateDevProofFixture = (
  privateInputs: ZkPrivateInputs,
  context: ZkContext,
  allowMockProof: boolean
): ZkProofFixture => {
  if (!allowMockProof) {
    throw new Error("DEMO_MOCK_PROOF must be enabled for fixture proof generation");
  }
  const publicInputs = buildZkPublicInputs(privateInputs, context);
  const publicInputsHash = stableHex(JSON.stringify(publicInputs));
  const proof = stableHex(`proof:${publicInputsHash}:${privateInputs.witnessSecret}:${privateInputs.secretRunSeed}`);
  return {
    proof,
    proofHash: stableHex(proof),
    publicInputsHash,
    publicInputs
  };
};
