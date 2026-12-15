export const GUARDIAN_ENDPOINT = 'http://localhost:3000';
export const LEVIATHAN_RPC_URL = 'https://rpc.devnet.miden.io';
// Bech32 prefix of the network LEVIATHAN_RPC_URL serves.
export const LEVIATHAN_NETWORK_PREFIX = 'mdev';
export const LEVIATHAN_DB_NAME = 'MidenClientDB';
export const PROVER_URL = import.meta.env.VITE_PROVER_URL?.trim() || undefined;

function parseMaxAttempts(raw: string | undefined, min: number, fallback: number): number {
  const value = Number(raw?.trim() || fallback);
  const valid = Number.isInteger(value) && value >= min && value <= 4_294_967_295;
  return valid ? value : fallback;
}

export const PROVER_MAX_ATTEMPTS = parseMaxAttempts(
  import.meta.env.VITE_PROVER_MAX_ATTEMPTS,
  0,
  2,
);
export const RPC_MAX_ATTEMPTS = parseMaxAttempts(import.meta.env.VITE_RPC_MAX_ATTEMPTS, 1, 2);
