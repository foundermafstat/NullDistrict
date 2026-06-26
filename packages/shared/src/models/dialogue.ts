import type { QuestPhase } from "./quest";

export type ShadowLedgerSpeaker = "City Voice" | "Lyra Vale" | "Orin Vesk" | "The Auditor" | "X-Ray Terminal";

export type ShadowLedgerScene = {
  id: string;
  phase: QuestPhase;
  title: string;
  objective: string;
  speaker: ShadowLedgerSpeaker;
  summary: string;
  lines: string[];
};

export const SHADOW_LEDGER_SCENES: ShadowLedgerScene[] = [
  {
    id: "scene-01-rain-on-ledger",
    phase: "intro",
    title: "Rain on the Ledger",
    objective: "Reach Gate K-9 without connecting a wallet.",
    speaker: "City Voice",
    summary: "Null District introduces movement, public order propaganda, and the first gate marker.",
    lines: [
      "Welcome to Null District.",
      "All civic access is verified through public event logs.",
      "Transparency is safety."
    ]
  },
  {
    id: "scene-02-first-public-signal",
    phase: "public_signal",
    title: "First Public Signal",
    objective: "Use the public reveal at Gate K-9 and observe the consequence.",
    speaker: "City Voice",
    summary: "The first forced reveal teaches that public transactions become route intelligence.",
    lines: [
      "PUBLIC SIGNAL DETECTED",
      "KEY FRAGMENT: A-17",
      "PREDICTED ROUTE: EAST MARKET"
    ]
  },
  {
    id: "scene-03-lyra-warning",
    phase: "lyra_warning",
    title: "Lyra's Warning",
    objective: "Meet Lyra at the hidden node and learn Reveal vs Prove.",
    speaker: "Lyra Vale",
    summary: "Lyra explains that Eidolon does not break chains. It reads them.",
    lines: [
      "You just told the city where you are.",
      "A public ledger proves truth, but it also leaks intent, route, allies and reward.",
      "Stop revealing. Start proving."
    ]
  },
  {
    id: "scene-04-neon-clinic",
    phase: "neon_clinic",
    title: "The Witness in Neon Clinic",
    objective: "Find Orin Vesk and receive a sealed Witness Credential.",
    speaker: "Orin Vesk",
    summary: "Orin becomes the emotional stake: he can be proof, but must not become a transaction.",
    lines: [
      "I can be your proof.",
      "Do not make me your transaction.",
      "Witness Credential sealed."
    ]
  },
  {
    id: "scene-05-stellar-anchor",
    phase: "stellar_anchor",
    title: "Stellar Anchor",
    objective: "Connect a Stellar testnet wallet and start the run.",
    speaker: "X-Ray Terminal",
    summary: "The wallet appears only after the player understands why proof matters.",
    lines: [
      "Public key anchor required.",
      "Connect Stellar wallet to continue.",
      "The chain needs to know you are a participant, not what you are carrying."
    ]
  },
  {
    id: "scene-06-witness-gate",
    phase: "witness_gate",
    title: "The Witness Gate",
    objective: "Choose Reveal Witness or Generate ZK Proof.",
    speaker: "Lyra Vale",
    summary: "The central choice: reveal Orin quickly or prove witness membership privately.",
    lines: [
      "Reveal the witness and Eidolon gets a name.",
      "Generate proof and the city sees validity, not the person.",
      "Choose what becomes public."
    ]
  },
  {
    id: "scene-07-blind-vault",
    phase: "blind_vault",
    title: "The Blind Vault",
    objective: "Choose a sealed vault and preserve the reward commitment.",
    speaker: "X-Ray Terminal",
    summary: "The player learns that a reward can be committed before claim without revealing the salt.",
    lines: [
      "Reward: hidden.",
      "Commitment: published.",
      "Reveal the tier or prove the commitment."
    ]
  },
  {
    id: "scene-08-final-proof",
    phase: "final_proof",
    title: "Final Proof Terminal",
    objective: "Generate the final proof for route, witness, score, reward and nullifier.",
    speaker: "The Auditor",
    summary: "All private choices collapse into one proof with minimal public outputs.",
    lines: [
      "Every proof leaves a trace.",
      "Not every trace is a confession.",
      "Submit final public inputs."
    ]
  },
  {
    id: "scene-09-badge-claim",
    phase: "badge_claim",
    title: "Badge Claim",
    objective: "Claim the non-transferable Shadow Ledger badge.",
    speaker: "X-Ray Terminal",
    summary: "Soroban verification authorizes a badge without exposing the private transcript.",
    lines: [
      "Proof valid.",
      "Nullifier unused.",
      "Badge mint authorized."
    ]
  },
  {
    id: "scene-10-ending",
    phase: "ending",
    title: "Ending",
    objective: "Watch the ending generated from Exposure and witness status.",
    speaker: "The Auditor",
    summary: "The final scan shows whether the city learned actionable data.",
    lines: [
      "QUERYING PUBLIC LEDGER...",
      "WITNESS: UNKNOWN OR INDEXED",
      "ACTIONABLE DATA: RESULT DEPENDS ON YOUR CHOICES"
    ]
  }
];

export const getSceneForPhase = (phase: QuestPhase) =>
  SHADOW_LEDGER_SCENES.find((scene) => scene.phase === phase) ?? SHADOW_LEDGER_SCENES[0];
