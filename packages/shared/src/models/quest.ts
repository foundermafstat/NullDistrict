export type QuestState = {
  id: string;
  title: string;
  giver: string;
  description: string;
  objective: string;
  status: "available" | "active" | "complete";
  progress: number;
  target: number;
};

export const EXPOSURE_TIERS = ["ghost", "traceable", "hunted", "indexed"] as const;

export type ExposureTier = (typeof EXPOSURE_TIERS)[number];

export const getExposureTier = (exposure: number): ExposureTier => {
  const normalized = Math.max(0, Math.min(100, exposure));
  if (normalized <= 20) return "ghost";
  if (normalized <= 50) return "traceable";
  if (normalized <= 80) return "hunted";
  return "indexed";
};

export type QuestPhase =
  | "intro"
  | "public_signal"
  | "lyra_warning"
  | "neon_clinic"
  | "stellar_anchor"
  | "witness_gate"
  | "blind_vault"
  | "final_proof"
  | "badge_claim"
  | "ending";

export type RevealProveMode = "reveal" | "prove";

export type RevealProveChoice = {
  id: string;
  mode: RevealProveMode;
  label: string;
  exposureDelta: number;
  publicOutputs: string[];
  privateInputs: string[];
};

export type HexString = `0x${string}`;

export type WitnessCredential = {
  id: string;
  label: string;
  witnessRoot: HexString;
  issuer: string;
  issuedAt: number;
  status: "sealed" | "revealed" | "spent";
};

export type WitnessCredentialSecret = {
  witnessId: string;
  witnessSecret: HexString;
  merklePath: HexString[];
};

export type SealedWitnessCredential = {
  public: WitnessCredential;
  secret: WitnessCredentialSecret;
};

export const toPublicWitnessCredential = (credential: WitnessCredential | SealedWitnessCredential): WitnessCredential =>
  "public" in credential ? credential.public : credential;

export type RewardCommitment = {
  commitment: HexString;
  questId: string;
  label: string;
  status: "sealed" | "revealed" | "claimed";
  publicTier?: "common" | "rare" | "legendary";
};

export type RewardSecret = {
  rewardId: string;
  rewardSalt: HexString;
  exactTier: "common" | "rare" | "legendary";
};

export type SealedRewardCommitment = {
  public: RewardCommitment;
  secret: RewardSecret;
};

export const toPublicRewardCommitment = (reward: RewardCommitment | SealedRewardCommitment): RewardCommitment =>
  "public" in reward ? reward.public : reward;

export type BadgeMetadata = {
  name: string;
  questId: string;
  ending: "Ghost Signal" | "Silent Trace" | "Blood on the Ledger" | "Indexed";
  scoreTier: "Common" | "Rare" | "Legendary";
  exposureTier: "Ghost" | "Traceable" | "Hunted" | "Indexed";
  witnessStatus: "Protected" | "At Risk" | "Disappeared";
  proofVerified: true;
  proofHash: HexString;
  transcriptHash: HexString;
  mintedAtLedger?: number;
};

export type ContractAddresses = {
  networkPassphrase: string;
  rpcUrl: string;
  questRegistry: string;
  verifier: string;
  badge: string;
};

export type QuestPublicInputs = {
  questId: string;
  playerWalletHash: HexString;
  witnessRoot: HexString;
  rewardCommitment: HexString;
  scoreTier: BadgeMetadata["scoreTier"];
  ending: BadgeMetadata["ending"];
  exposureTier: BadgeMetadata["exposureTier"];
  nullifier: HexString;
};
