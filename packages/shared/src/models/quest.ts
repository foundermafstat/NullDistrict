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

export const QUEST_PHASES: QuestPhase[] = [
  "intro",
  "public_signal",
  "lyra_warning",
  "neon_clinic",
  "stellar_anchor",
  "witness_gate",
  "blind_vault",
  "final_proof",
  "badge_claim",
  "ending"
];

export const canTransitionQuestPhase = (from: QuestPhase, to: QuestPhase) =>
  QUEST_PHASES.indexOf(to) <= QUEST_PHASES.indexOf(from) + 1;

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

export type WitnessState = "unknown" | "protected" | "at_risk" | "disappeared";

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

export type QuestEventType =
  | "PLAYER_MOVED"
  | "SCENE_ADVANCED"
  | "QUEST_ACCEPTED"
  | "PUBLIC_REVEAL"
  | "PROOF_GENERATED"
  | "CONTRACT_CONFIRMED";

export const QUEST_EVENT_TYPES: QuestEventType[] = [
  "PLAYER_MOVED",
  "SCENE_ADVANCED",
  "QUEST_ACCEPTED",
  "PUBLIC_REVEAL",
  "PROOF_GENERATED",
  "CONTRACT_CONFIRMED"
];

export const isQuestEventType = (value: unknown): value is QuestEventType =>
  typeof value === "string" && QUEST_EVENT_TYPES.includes(value as QuestEventType);

export type QuestEvent = {
  id: string;
  type: QuestEventType;
  phase: QuestPhase;
  createdAt: number;
  exposureDelta?: number;
  payload?: Record<string, string | number | boolean | null>;
};

export type ShadowLedgerRunState = {
  questId: string;
  phase: QuestPhase;
  exposure: number;
  exposureTier: ExposureTier;
  playerSeed: string;
  runCommitment: HexString;
  transcriptHash: HexString;
  witnessState: WitnessState;
  events: QuestEvent[];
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

export const createRunCommitment = (questId: string, playerSeed: string): HexString =>
  stableHex(`${questId}:${playerSeed}`);

export const createTranscriptHash = (events: QuestEvent[]): HexString =>
  stableHex(JSON.stringify(events.map(({ id, type, phase, createdAt, exposureDelta, payload }) => ({
    id,
    type,
    phase,
    createdAt,
    exposureDelta,
    payload
  }))));

export const createInitialShadowLedgerRun = (
  questId = "shadow-ledger-001",
  playerSeed = "local-hero"
): ShadowLedgerRunState => ({
  questId,
  phase: "intro",
  exposure: 0,
  exposureTier: "ghost",
  playerSeed,
  runCommitment: createRunCommitment(questId, playerSeed),
  transcriptHash: createTranscriptHash([]),
  witnessState: "unknown",
  events: []
});

const nextWitnessState = (run: ShadowLedgerRunState, event: QuestEvent, nextExposure: number): WitnessState => {
  if (run.phase === "witness_gate" && event.type === "PROOF_GENERATED") return "protected";
  if (run.phase === "witness_gate" && event.type === "PUBLIC_REVEAL") return "at_risk";
  if (run.witnessState === "at_risk" && nextExposure >= 60) return "disappeared";
  return run.witnessState;
};

const nextPhaseForEvent = (phase: QuestPhase, event: QuestEvent): QuestPhase => {
  if (event.type === "QUEST_ACCEPTED" && phase === "intro") return "public_signal";
  if (event.type === "SCENE_ADVANCED" && phase === "lyra_warning") return "neon_clinic";
  if (event.type === "SCENE_ADVANCED" && phase === "neon_clinic") return "stellar_anchor";
  if (event.type === "SCENE_ADVANCED" && phase === "stellar_anchor") return "witness_gate";
  if (event.type === "SCENE_ADVANCED" && phase === "badge_claim") return "ending";
  if (event.type === "PUBLIC_REVEAL" && phase === "public_signal") return "lyra_warning";
  if (event.type === "PUBLIC_REVEAL" && phase === "witness_gate") return "blind_vault";
  if (event.type === "PUBLIC_REVEAL" && phase === "blind_vault") return "final_proof";
  if (event.type === "PROOF_GENERATED" && phase === "witness_gate") return "blind_vault";
  if (event.type === "PROOF_GENERATED" && phase === "blind_vault") return "final_proof";
  if (event.type === "CONTRACT_CONFIRMED" && phase === "final_proof") return "badge_claim";
  return phase;
};

export const appendQuestEvent = (run: ShadowLedgerRunState, event: QuestEvent): ShadowLedgerRunState => {
  const nextPhase = nextPhaseForEvent(run.phase, event);
  const exposure = Math.max(0, Math.min(100, run.exposure + (event.exposureDelta ?? 0)));
  const events = [...run.events, { ...event, phase: run.phase }];

  return {
    ...run,
    phase: canTransitionQuestPhase(run.phase, nextPhase) ? nextPhase : run.phase,
    exposure,
    exposureTier: getExposureTier(exposure),
    transcriptHash: createTranscriptHash(events),
    witnessState: nextWitnessState(run, event, exposure),
    events
  };
};

export const replayQuestEvents = (initial: ShadowLedgerRunState, events: QuestEvent[]) => {
  const reset: ShadowLedgerRunState = {
    ...initial,
    events: [],
    transcriptHash: createTranscriptHash([])
  };
  return events.reduce<ShadowLedgerRunState>((run, event) => appendQuestEvent(run, event), reset);
};
