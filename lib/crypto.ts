import {
  EncryptedPayloadRaw,
  StoredKeyData,
  UnwrapResult,
} from "@/types/crypto";
import { base64ToBuf, bufToBase64 } from "./buffer";
import { APIResult } from "@/types/api";
import { User } from "@/types/user";

async function generateSalt() {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return salt;
}
async function generateIV() {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return iv;
}
export async function signUpEncrpt(userPassword: string) {
  const { privateKey, publicKey } = await generateKeyPair();
  const salt = await generateSalt();
  const iv = await generateIV();
  const aesKey = await deriveKeyFromPassword(userPassword, salt);
  const wrappedPrivateKey = await crypto.subtle.wrapKey(
    "pkcs8",
    privateKey,
    aesKey,
    { name: "AES-GCM", iv },
  );

  return {
    wrappedPrivateKey,
    publicKey,
    salt,
    iv,
  };
}

async function generateKeyPair() {
  const rsaPair = await crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048, // ← required
      publicExponent: new Uint8Array([1, 0, 1]), // ← required (65537)
      hash: "SHA-256", // ← required
    },
    true,
    ["encrypt", "decrypt"], // fine if you're using it to encrypt messages
  );
  const { privateKey, publicKey } = rsaPair;
  console.log(rsaPair);
  return { privateKey, publicKey };
}
export async function publicKeyToString(publicKey: CryptoKey): Promise<string> {
  const exported = await crypto.subtle.exportKey("spki", publicKey);
  return bufToBase64(exported);
}
export async function stringToPublicKey(base64: string): Promise<CryptoKey> {
  console.log("raw public key string:", base64);
  const buffer = base64ToBuf(base64);
  return await crypto.subtle.importKey(
    "spki",
    buffer,
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["encrypt"], // public key is only used to encrypt
  );
}

export async function deriveKeyFromPassword(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
) {
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  const aesKey = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt, // ← goes inside the algorithm object
      iterations: 600000, // ← goes inside the algorithm object
      hash: "SHA-256", // ← goes inside the algorithm object
    },
    passwordKey,
    { name: "AES-GCM", length: 256 },
    false, // extractable — false is safer for a wrapping key
    ["wrapKey", "unwrapKey"],
  );
  return aesKey;
}

export async function unwrapPrivateKey(
  aesKey: CryptoKey, // derived from password outside this function
  keyData: StoredKeyData,
): Promise<UnwrapResult> {
  try {
    const wrappedKeyBuffer = keyData.wrappedPrivateKey;
    const iv = keyData.iv;

    const privateKey = await crypto.subtle.unwrapKey(
      "pkcs8",
      wrappedKeyBuffer,
      aesKey,
      { name: "AES-GCM", iv },
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["decrypt"],
    );
    return { valid: true, privateKey };
  } catch (error) {
    console.error("Incorrect password or corrupted data: ", error);
    return { valid: false, privateKey: null };
  }
}

export async function encryptMessage({
  message,
  recipientPublicKey,
  senderPublicKey, // ← pass it in
}: {
  message: string;
  recipientPublicKey: CryptoKey;
  senderPublicKey: CryptoKey | null; // ← nullable, same as context
}): Promise<EncryptedPayloadRaw> {
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const aesKey = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    new TextEncoder().encode(message),
  );

  const rawAESKey = await crypto.subtle.exportKey("raw", aesKey);

  const encryptedKey = await crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    recipientPublicKey,
    rawAESKey,
  );

  const encryptedKeyForSelf = senderPublicKey
    ? await crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        senderPublicKey,
        rawAESKey,
      )
    : new ArrayBuffer(0);

  return { ciphertext, iv, encryptedKey, encryptedKeyForSelf };
}

export async function decryptMessage(
  { ciphertext, iv, encryptedKey, encryptedKeyForSelf }: EncryptedPayloadRaw,
  privateKey: CryptoKey,
): Promise<string> {
  if (!encryptedKey) return "no enc key";
  const rawAESKey = await crypto.subtle.decrypt(
    { name: "RSA-OAEP" },
    privateKey,
    encryptedKey,
  );

  const aesKey = await crypto.subtle.importKey(
    "raw",
    rawAESKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );

  if (!iv || !ciphertext) return "no iv or cipher";

  const message = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(iv) },
    aesKey,
    ciphertext,
  );

  return new TextDecoder().decode(message);
}

// lib/api.ts
export async function getMe(token: string): Promise<APIResult<User>> {
  const url = "https://whisperbox.koyeb.app/auth/me";
  const options = {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: "Bearer " + token,
    },
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error(error);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail);
    return { success: true, data } as const;
  } catch (error) {
    return {
      success: false,
      error: { status: 500, message: (error as Error).message },
    } as const;
  }
}
