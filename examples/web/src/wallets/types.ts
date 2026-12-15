import type { SignatureScheme } from '@leviathan/multisig-client';

export type WalletSource = 'local' | 'leviathan-wallet';

export interface ExternalWalletState {
  source: WalletSource;
  connected: boolean;
  publicKey: string | null;
  commitment: string | null;
  scheme: SignatureScheme | null;
}
