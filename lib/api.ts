import {
  AuthResponse,
  LoginRequest,
  RegisterCredentials,
  RegisterRequest,
} from "@/types/auth";
import {
  encryptMessage,
  publicKeyToString,
  signUpEncrpt,
  stringToPublicKey,
} from "./crypto";
import { storeKeyData } from "./indexddb";
import { APIResult } from "@/types/api";
import { bufToBase64 } from "./buffer";
import { EncryptedPayload } from "@/types/crypto";
import { useAuth } from "@/context/AuthContext";
import { MessageResponse } from "@/types/message";

export async function registerUser(userCredentials: RegisterCredentials) {
  const encryptionResult = await signUpEncrpt(userCredentials.password);
  const { wrappedPrivateKey, publicKey, salt, iv } = encryptionResult;

  const wrappedPrivateKeyStr = bufToBase64(wrappedPrivateKey);
  const saltStr = bufToBase64(salt.buffer);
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

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
      let message = data.detail || "Something went wrong";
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
      data: { ...data, publicKey, wrappedPrivateKey },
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
): Promise<
  | MessageResponse
  | { success: false; error: { status: number; message: string } }
> {
  const { publicKey } = useAuth();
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
      senderPublicKey: publicKey,
    });

  const payload: EncryptedPayload = {
    ciphertext: bufToBase64(ciphertext),
    iv: bufToBase64(iv.buffer as ArrayBuffer),
    encryptedAEKey: bufToBase64(encryptedKey),
    encryptedAESKeyForSelf: bufToBase64(encryptedKeyForSelf),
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
export async function getPublicKey(token: string, userId: string) {
  const url = `https://whisperbox.koyeb.app/users/${userId}/public-key`;
  const options = {
    method: "GET",
    headers: { Accept: "application/json", Authorization: "Bearer " + token },
  };

  try {
    const response = await fetch(url, options);
    const data: { public_key: string } = await response.json();
    return { success: true, data } as const;
  } catch (error) {
    console.error(error);
    return { success: false, error: (error as Error).message } as const;
  }
}
