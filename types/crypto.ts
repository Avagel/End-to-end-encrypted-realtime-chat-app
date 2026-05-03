// ═══════════════════════════════════════════════════════
// CRYPTO
// ═══════════════════════════════════════════════════════

export interface RSAKeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
}

// What gets stored in IndexedDB — never the raw private key
export interface StoredKeyData {
  wrappedPrivateKey: ArrayBuffer; // RSA private key wrapped with AES-GCM
  salt: Uint8Array; // PBKDF2 salt
  iv: Uint8Array; // AES-GCM iv used during wrapKey
  verificationToken: ArrayBuffer; // encrypted known string for password validation
  verifyIV: Uint8Array; // iv used to encrypt the verification token
}

// What encryptMessage returns before base64 encoding
export interface EncryptedPayloadRaw {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  encryptedAESKey: ArrayBuffer;
}

// What gets sent to / received from the backend (base64 encoded)
export interface EncryptedPayload {
  ciphertext: string; // base64
  iv: string; // base64
  encryptedAESKey: string; // base64
}

