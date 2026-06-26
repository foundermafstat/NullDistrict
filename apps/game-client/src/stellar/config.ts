import type { ContractAddresses } from "@nft-dnd/shared";

export type StellarConfig = ContractAddresses & {
  isConfigured: boolean;
  missing: Array<keyof Pick<ContractAddresses, "questRegistry" | "verifier" | "badge">>;
};

const DEFAULT_TESTNET_RPC_URL = "https://soroban-testnet.stellar.org";
const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";

type StellarEnv = {
  VITE_STELLAR_RPC_URL?: string;
  VITE_STELLAR_NETWORK_PASSPHRASE?: string;
  VITE_STELLAR_QUEST_REGISTRY?: string;
  VITE_STELLAR_VERIFIER?: string;
  VITE_STELLAR_BADGE?: string;
};

export const createStellarConfig = (env: StellarEnv): StellarConfig => {
  const config = {
    networkPassphrase: env.VITE_STELLAR_NETWORK_PASSPHRASE || TESTNET_PASSPHRASE,
    rpcUrl: env.VITE_STELLAR_RPC_URL || DEFAULT_TESTNET_RPC_URL,
    questRegistry: env.VITE_STELLAR_QUEST_REGISTRY || "",
    verifier: env.VITE_STELLAR_VERIFIER || "",
    badge: env.VITE_STELLAR_BADGE || ""
  };
  const missing = (["questRegistry", "verifier", "badge"] as const).filter((key) => !config[key]);

  return {
    ...config,
    missing,
    isConfigured: missing.length === 0
  };
};

export const loadStellarConfig = () => createStellarConfig(import.meta.env as StellarEnv);
