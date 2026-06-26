import type { StellarConfig } from "./config";

export type WalletStatus =
  | { state: "missing"; label: string }
  | { state: "wrong-network"; label: string; address?: string }
  | { state: "connected"; label: string; address: string };

type FreighterAddressResult = string | { address?: string; publicKey?: string };
type FreighterNetworkResult = string | { network?: string; networkPassphrase?: string };

type FreighterApi = {
  getAddress?: () => Promise<FreighterAddressResult> | FreighterAddressResult;
  getNetwork?: () => Promise<FreighterNetworkResult> | FreighterNetworkResult;
  signTransaction?: (xdr: string, options?: { networkPassphrase?: string }) => Promise<string>;
};

declare global {
  interface Window {
    freighter?: FreighterApi;
    freighterApi?: FreighterApi;
  }
}

const shortAddress = (address: string) => `${address.slice(0, 5)}...${address.slice(-4)}`;

const readAddress = (result: FreighterAddressResult) =>
  typeof result === "string" ? result : result.address ?? result.publicKey ?? "";

const readNetworkPassphrase = (result: FreighterNetworkResult) =>
  typeof result === "string" ? result : result.networkPassphrase ?? result.network ?? "";

export const getFreighter = () => window.freighterApi ?? window.freighter;

export const connectFreighter = async (config: StellarConfig): Promise<WalletStatus> => {
  const freighter = getFreighter();
  if (!freighter?.getAddress) return { state: "missing", label: "Freighter not found" };

  const address = readAddress(await freighter.getAddress());
  const networkPassphrase = freighter.getNetwork ? readNetworkPassphrase(await freighter.getNetwork()) : config.networkPassphrase;

  if (networkPassphrase && networkPassphrase !== config.networkPassphrase) {
    return { state: "wrong-network", label: "Switch Freighter to Stellar Testnet", address };
  }

  return { state: "connected", label: shortAddress(address), address };
};
