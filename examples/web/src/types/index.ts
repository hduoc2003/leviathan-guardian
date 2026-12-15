import type { AuthSecretKey } from '@leviathan-sdk/leviathan-sdk';
import type { SignatureScheme } from '@leviathan/multisig-client';

export interface LocalSignerInfo {
  commitment: string;
  secretKey: AuthSecretKey;
}

// This tab's local signer info for both supported schemes.
export interface SignerInfo {
  falcon: LocalSignerInfo;
  ecdsa: LocalSignerInfo;
  activeScheme: SignatureScheme;
}

// Other signers (from other tabs)
export interface OtherSigner {
  id: string;
  commitment: string;
}
