// lib/utils.ts

import { EncryptedPayload } from "@/types/crypto";
import { bufToBase64 } from "./buffer";
import { encryptMessage, stringToPublicKey } from "./crypto";
import { MessageResponse } from "@/types/message";
import { APIResult } from "@/types/api";
import { getPublicKey } from "./api";

export function debounce(fn: Function, delay: number) {
  let timer: ReturnType<typeof setTimeout>;

  return function (...args: any[]) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export async function generatepayload(
  token: string,
  recipientUserId: string,
  message: string,
  senderPublicKey: CryptoKey | null,
): Promise<APIResult<EncryptedPayload>> {
  
  const url = "https://whisperbox.koyeb.app/messages";
  const receipientPublicKeyResponse = await getPublicKey(
    token,
    recipientUserId,
  );

  if (!receipientPublicKeyResponse.success) {
    return {
      success: false,
      error: { status: 500, message: "Failed to get recipient public key" },
    } as const;
  }

  const recipientPublicKey = await stringToPublicKey(
    receipientPublicKeyResponse.data.public_key,
  );

  const { ciphertext, encryptedKey, encryptedKeyForSelf, iv } =
    await encryptMessage({
      message,
      recipientPublicKey,
      senderPublicKey,
    });

  const payload: EncryptedPayload = {
    ciphertext: bufToBase64(ciphertext),
    iv: bufToBase64(iv.buffer as ArrayBuffer),
    encryptedKey: bufToBase64(encryptedKey),
    encryptedKeyForSelf: bufToBase64(encryptedKeyForSelf),
  };

  return {
    success: true,
    data: payload,
  };
}
