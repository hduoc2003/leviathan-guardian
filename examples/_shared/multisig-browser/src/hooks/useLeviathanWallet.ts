import { useCallback, useEffect, useRef, useState } from 'react';
import type { MessageSignerWalletAdapter } from '@leviathan-wallet/adapter';
import {
  PrivateDataPermission,
  WalletAdapterNetwork,
} from '@leviathan-wallet/adapter';
import { PublicKeyFormat } from '@leviathan/multisig-client';
import type { ExternalWalletState } from '../types';

export function useLeviathanWallet(adapter: MessageSignerWalletAdapter | null) {
  const [session, setSession] = useState<ExternalWalletState>({
    source: 'leviathan-wallet',
    connected: false,
    publicKey: null,
    commitment: null,
    scheme: null,
  });
  const [connectError, setConnectError] = useState<string | null>(null);
  const connectingRef = useRef(false);

  useEffect(() => {
    if (!adapter) {
      return;
    }

    const handleConnect = (_address: string) => {
      const publicKey = adapter.publicKey;
      if (!publicKey) {
        setConnectError('Leviathan Wallet connected but did not provide a public key');
        return;
      }

      const { scheme, publicKeyHex, commitment } = PublicKeyFormat.parse(publicKey);
      if (!commitment) {
        setConnectError(`Failed to derive commitment from ${scheme} public key (len=${publicKey.length})`);
        return;
      }

      setConnectError(null);
      setSession({
        source: 'leviathan-wallet',
        connected: true,
        publicKey: publicKeyHex,
        commitment,
        scheme,
      });
    };

    const handleDisconnect = () => {
      setConnectError(null);
      setSession((prev) => ({
        ...prev,
        connected: false,
        publicKey: null,
        commitment: null,
        scheme: null,
      }));
    };

    const handleError = (err: Error) => {
      setConnectError(err.message || err.name || 'Unknown wallet error');
    };

    adapter.on('connect', handleConnect);
    adapter.on('disconnect', handleDisconnect);
    adapter.on('error', handleError);

    if (adapter.connected && adapter.address) {
      handleConnect(adapter.address);
    }

    return () => {
      adapter.off('connect', handleConnect);
      adapter.off('disconnect', handleDisconnect);
      adapter.off('error', handleError);
    };
  }, [adapter]);

  const connect = useCallback(async () => {
    if (!adapter || connectingRef.current) {
      return;
    }

    connectingRef.current = true;
    try {
      await adapter.connect(
        PrivateDataPermission.UponRequest,
        WalletAdapterNetwork.Testnet,
      );
    } finally {
      connectingRef.current = false;
    }
  }, [adapter]);

  const disconnect = useCallback(async () => {
    if (!adapter) {
      return;
    }

    await adapter.disconnect();
  }, [adapter]);

  const signBytes = useCallback(
    async (data: Uint8Array, kind: 'word' | 'signingInputs'): Promise<Uint8Array> => {
      if (!adapter) {
        throw new Error('Leviathan Wallet not connected');
      }

      return adapter.signBytes(data, kind);
    },
    [adapter],
  );

  return { session, connect, disconnect, signBytes, connectError };
}
