import type { StellarConfig } from "./config";

export type ContractStatus = {
  ready: boolean;
  label: string;
  missing: StellarConfig["missing"];
};

export const getContractStatus = (config: StellarConfig): ContractStatus => ({
  ready: config.isConfigured,
  missing: config.missing,
  label: config.isConfigured ? "contract ready" : `missing ${config.missing.join(", ")}`
});
