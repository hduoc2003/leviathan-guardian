import { LeviathanClient, AuthSecretKey } from '@leviathan-sdk/leviathan-sdk';
import { EcdsaSigner, FalconSigner } from '@leviathan/multisig-client';
import { LEVIATHAN_DB_NAME, LEVIATHAN_RPC_URL } from '@/config';
import type { SignerInfo } from '@/types';

export async function clearMidenDatabase(dbName = LEVIATHAN_DB_NAME): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(dbName);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => resolve();
  });
}

/**
 * Creates the Leviathan client with `useWorker: false`: in worker mode, transactions
 * execute and apply in a Web Worker that never sees the account state the
 * multisig SDK loads or syncs from GUARDIAN
 * (https://github.com/0xMiden/web-sdk/issues/441).
 */
export async function createMidenClient(rpcUrl = LEVIATHAN_RPC_URL): Promise<LeviathanClient> {
  const normalizedRpcUrl = rpcUrl.trim().toLowerCase();
  if (normalizedRpcUrl === 'devnet' || normalizedRpcUrl === 'https://rpc.devnet.miden.io') {
    return LeviathanClient.createDevnet({ rpcUrl, storeName: LEVIATHAN_DB_NAME, useWorker: false });
  }

  if (normalizedRpcUrl === 'testnet' || normalizedRpcUrl === 'https://rpc.testnet.miden.io') {
    return LeviathanClient.createTestnet({ rpcUrl, storeName: LEVIATHAN_DB_NAME, useWorker: false });
  }

  if (normalizedRpcUrl === 'cedar' || normalizedRpcUrl === 'https://rpc.cedar.miden.io') {
    return LeviathanClient.create({
      rpcUrl: 'https://rpc.cedar.miden.io',
      noteTransportUrl: 'https://transport.cedar.miden.io',
      proverUrl: 'https://tx-prover.cedar.miden.io',
      storeName: LEVIATHAN_DB_NAME,
      autoSync: true,
      useWorker: false,
    });
  }

  if (normalizedRpcUrl === 'mainnet' || normalizedRpcUrl === 'https://rpc.mainnet.miden.io') {
    return LeviathanClient.create({
      rpcUrl: 'https://rpc.mainnet.miden.io',
      noteTransportUrl: 'https://transport.mainnet.miden.io',
      proverUrl: 'https://tx-prover.mainnet.miden.io',
      storeName: LEVIATHAN_DB_NAME,
      autoSync: true,
      useWorker: false,
    });
  }

  return LeviathanClient.create({
    rpcUrl,
    proverUrl:
      normalizedRpcUrl === 'local' ||
      normalizedRpcUrl === 'localhost' ||
      normalizedRpcUrl === 'http://localhost:57291'
        ? 'local'
        : undefined,
    storeName: LEVIATHAN_DB_NAME,
    autoSync: true,
    useWorker: false,
  });
}

export async function initializeSigner(_midenClient: LeviathanClient): Promise<SignerInfo> {
  const falconSecretKey = AuthSecretKey.rpoFalconWithRNG(undefined);
  const ecdsaSecretKey = AuthSecretKey.ecdsaWithRNG(undefined);

  const falconSigner = new FalconSigner(falconSecretKey);
  const ecdsaSigner = new EcdsaSigner(ecdsaSecretKey);

  return {
    falcon: {
      commitment: falconSigner.commitment,
      secretKey: falconSecretKey,
    },
    ecdsa: {
      commitment: ecdsaSigner.commitment,
      secretKey: ecdsaSecretKey,
    },
    activeScheme: 'falcon',
  };
}
