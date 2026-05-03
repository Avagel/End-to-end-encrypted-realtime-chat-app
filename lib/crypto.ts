import { base64ToBuf, bufToBase64 } from "./buffer";

async function generateSalt() {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return salt;
}
async function generateIV() {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return iv;
}
export async function signUpEncrpt(userPassword: string) {
  const rsaPair = await generateKeyPair();
  const salt = await generateSalt();
  const iv = await generateIV();
  const aesKey = await deriveKeyFromPassword(userPassword, salt);
  const wrappedPrivateKey = await crypto.subtle.wrapKey(
    "pkcs8",
    rsaPair.privateKey,
    aesKey,
    { name: "AES-GCM", iv },
  );
  const wrappedPrivateKeyStr = bufToBase64(wrappedPrivateKey);

  // salt is already a Uint8Array — .buffer gives you the ArrayBuffer
  const saltStr = bufToBase64(salt.buffer);

  const publicKey = rsaPair.publicKey;
  const publicKeyStr = await publicKeyToString(publicKey);
  // same for iv
  const ivStr = bufToBase64(iv.buffer);

  return {
    wrappedPrivateKey: wrappedPrivateKeyStr,
    publicKey: publicKeyStr,
    salt: saltStr,
    iv: ivStr,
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
async function publicKeyToString(publicKey: CryptoKey): Promise<string> {
  const exported = await crypto.subtle.exportKey("spki", publicKey);
  return bufToBase64(exported);
}
async function stringToPublicKey(base64: string): Promise<CryptoKey> {
  const buffer = base64ToBuf(base64);
  return await crypto.subtle.importKey(
    "spki",
    buffer,
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["encrypt"], // public key is only used to encrypt
  );
}

async function deriveKeyFromPassword(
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
