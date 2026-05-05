



export interface RSAKeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
}


export interface StoredKeyData {
  wrappedPrivateKey: ArrayBuffer;
  salt: Uint8Array<ArrayBuffer>;
  iv: Uint8Array<ArrayBuffer>;
}

export interface UnwrapResult {
  valid: boolean;
  privateKey: CryptoKey | null;
}


export interface EncryptedPayloadRaw {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  encryptedKey: ArrayBuffer;
  encryptedKeyForSelf: ArrayBuffer;
}


export interface EncryptedPayload {
  ciphertext: string; 
  iv: string; 
  encryptedKey: string; 
  encryptedKeyForSelf: string; 
}
