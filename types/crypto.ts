// ═══════════════════════════════════════════════════════
// CRYPTO
// ═══════════════════════════════════════════════════════

export interface RSAKeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
}

// What gets stored in IndexedDB — never the raw private key
export interface StoredKeyData {
  wrappedPrivateKey: ArrayBuffer;
  salt: Uint8Array<ArrayBuffer>;
  iv: Uint8Array<ArrayBuffer>;
}

export interface UnwrapResult {
  valid: boolean;
  privateKey: CryptoKey | null;
}

// What encryptMessage returns before base64 encoding
export interface EncryptedPayloadRaw {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  encryptedKey: ArrayBuffer;
  encryptedKeyForSelf: ArrayBuffer;
}

// What gets sent to / received from the backend (base64 encoded)
export interface EncryptedPayload {
  ciphertext: string; // base64
  iv: string; // base64
  encryptedAEKey: string; // base64
  encryptedAESKeyForSelf: string; // base64
}
