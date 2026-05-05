"use client";
import {
  AuthResponse,
  LoginRequest,
  RegisterCredentials,
  RegisterRequest,
} from "@/types/auth";
import {
  decryptMessage,
  encryptMessage,
  publicKeyToString,
  signUpEncrpt,
  stringToPublicKey,
} from "./crypto";
import { storeKeyData } from "./indexddb";
import { APIResult } from "@/types/api";
import { base64ToBuf, bufToBase64 } from "./buffer";
import { EncryptedPayload } from "@/types/crypto";
import { useAuth } from "@/context/AuthContext";
import {
  DecryptedMessage,
  Message,
  MessageResponse,
  MessageStatus,
} from "@/types/message";
import { Conversation } from "@/types/conversation";
import { access } from "fs";

export async function registerUser(userCredentials: RegisterCredentials) {
  const encryptionResult = await signUpEncrpt(userCredentials.password);
  const { wrappedPrivateKey, publicKey, salt, iv } = encryptionResult;

  const wrappedPrivateKeyStr = bufToBase64(wrappedPrivateKey);
  const saltStr = bufToBase64(salt.buffer as ArrayBuffer);
  const publicKeyStr = await publicKeyToString(publicKey);

  const url = "https://whisperbox.koyeb.app/auth/register";
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...userCredentials,
      pbkdf2_salt: saltStr,
      wrapped_private_key: wrappedPrivateKeyStr,
      public_key: publicKeyStr,
    }),
  };

  console.log("Sending:", {
    ...userCredentials,
    pbkdf2_salt: saltStr,
    wrapped_private_key: wrappedPrivateKeyStr,
    public_key: publicKeyStr,
  });

  console.log(options);
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
      let message = data.detail || "Something went wrong";
      console.log("API Error:", data);
      return {
        success: false,
        error: { status: response.status, message },
      } as const;
    } else {
      storeKeyData(userCredentials.username, {
        wrappedPrivateKey,
        salt,
        iv,
      });
    }

    return {
      success: true,
      data: { ...data, publicKey, wrappedPrivateKey, salt, iv },
    } as const;
  } catch (error) {
    return {
      success: false,
      error: { status: 500, message: (error as Error).message },
    } as const;
  }
}

export async function loginUser(userCredentials: LoginRequest) {
  const url = "https://whisperbox.koyeb.app/auth/login";
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(userCredentials),
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      // some error responses may not be JSON
      let message = data.detail || "Something went wrong";

      return {
        success: false,
        error: { status: response.status, message },
      } as const;
    }

    const publicKey = await stringToPublicKey(data.user.public_key);
    return {
      success: true,
      data: { ...data, publicKey },
    } as const;
  } catch (error) {
    return {
      success: false,
      error: { status: 500, message: (error as Error).message },
    } as const;
  }
}

export async function sendMessage(
  token: string,
  recipientUserId: string,
  message: string,
  senderPublicKey: CryptoKey | null,
): Promise<
  | MessageResponse
  | { success: false; error: { status: number; message: string } }
> {
  const url = "https://whisperbox.koyeb.app/messages";
  const receipientPublicKeyResponse = await getPublicKey(
    token,
    recipientUserId,
  );
  if (!receipientPublicKeyResponse.success) {
    console.error(
      "Failed to get recipient public key: ",
      receipientPublicKeyResponse.error,
    );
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

  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ to: recipientUserId, payload }),
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    console.log(data);

    if (!response.ok) {
      let message = data.detail || "Something went wrong";
      console.error("Failed to send message: ", message);

      return {
        success: false,
        error: {
          status: response.status || 500,
          message,
        },
      };
    }
    return data;
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: {
        status: 500,
        message: (error as Error).message || "Failed to send message",
      },
    } as const;
  }
}

// export async function getMessages(token: string, recipientUserId: string) {}
export async function getPublicKey(
  token: string,
  userId: string,
): Promise<APIResult<{ public_key: string }>> {
  console.log("Entered get public key");
  const url = `https://whisperbox.koyeb.app/users/${userId}/public-key`;
  const options = {
    method: "GET",
    headers: { Accept: "application/json", Authorization: "Bearer " + token },
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();

    console.log("gotten public key data ", data);

    return { success: true, data } as const;
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: { status: 500, message: (error as Error).message },
    } as const;
  }
}

export async function getConversations(
  token: string,
): Promise<APIResult<Conversation[]>> {
  const url = "https://whisperbox.koyeb.app/conversations";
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

    if (!response.ok) {
      throw new Error(data.detail);
    }
    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        status: 500,
        message: (error as Error).message,
      },
    };
  }
}

export async function refreshAccessToken(
  refresh_token: string,
): Promise<APIResult<{ access_token: string }>> {
  // const refresh_token = sessionStorage.getItem("refresh_token");
  console.log("refeshing with.", refresh_token);

  if (!refresh_token) {
    return {
      success: false,
      error: { status: 401, message: "No refresh token found" },
    } as const;
  }
  const url = "https://whisperbox.koyeb.app/auth/refresh";
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ refresh_token }),
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
      console.log(response);
      throw new Error(data.detail);
    }
    return {
      success: true,
      data,
    } as const;
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error: {
        status: 500,
        message: (error as Error).message,
      },
    } as const;
  }
}

export async function searchForUser(
  access_token: string | null,
  query: string,
) {
  const url = "https://whisperbox.koyeb.app/users/search?q=" + query;
  const options = {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: "Bearer " + access_token,
    },
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail);
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: {
        status: 500,
        message: (error as Error).message,
      },
    };
  }
}

export async function getConversationsHistory(
  token: string,
  user_id: string,
): Promise<APIResult<MessageResponse[]>> {
  console.log("Entered get conversation history");
  const url = `https://whisperbox.koyeb.app/conversations/${user_id}/messages`;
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

    if (!response.ok) throw new Error(data.detail);

    console.log("gotten conversation history ", data);
    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        status: 500,
        message: (error as Error).message,
      },
    };
    console.error(error);
  }
}

export async function fetchMessages(
  token: string,
  user_id: string,
  privateKey: CryptoKey,
  currentUserId: string,
): Promise<APIResult<DecryptedMessage[]>> {
  // Step 1 — fetch recipient public key
  console.log("Entered fetch messages");
  const publicKeyResult = await getPublicKey(token, user_id);

  if (!publicKeyResult.success) return publicKeyResult;

  // Step 2 — fetch message history
  const messagesResult = await getConversationsHistory(token, user_id);
  if (!messagesResult.success) return messagesResult;

  // Step 3 — convert public key string to CryptoKey

  const recipientPublicKey = await stringToPublicKey(
    publicKeyResult.data.public_key,
  );

  // Step 4 — decrypt each message
  const decrypted: DecryptedMessage[] = await Promise.all(
    messagesResult.data.map(async (msg: MessageResponse) => {
      try {
        const isOwnMessage = msg.from_user_id === currentUserId;
        const encryptedKeyBase64 = isOwnMessage
          ? msg.payload.encryptedKeyForSelf // ← sender uses this
          : msg.payload.encryptedKey;

        const text = await decryptMessage(
          {
            ciphertext: base64ToBuf(msg.payload.ciphertext),
            iv: new Uint8Array(base64ToBuf(msg.payload.iv)),
            encryptedKey: base64ToBuf(encryptedKeyBase64),
            encryptedKeyForSelf: base64ToBuf(msg.payload.encryptedKeyForSelf),
          },
          privateKey,
        );

        console.log("decrypted text: ", text);
        return {
          id: msg.id,
          from_user_id: msg.from_user_id,
          to_user_id: msg.to_user_id,
          text,
          delivered: msg.delivered,
          created_at: msg.created_at,
          status: "decrypted" as MessageStatus,
        };
      } catch (err) {
        console.log("Error while decrypting: ", err);
        // decryption failed for this message — show placeholder
        return {
          id: msg.id,
          from_user_id: msg.from_user_id,
          to_user_id: msg.to_user_id,
          text: "⚠️ Failed to decrypt message",
          delivered: msg.delivered,
          created_at: msg.created_at,
          status: "failed" as MessageStatus,
        };
      }
    }),
  );

  return { success: true, data: decrypted } as const;
}
