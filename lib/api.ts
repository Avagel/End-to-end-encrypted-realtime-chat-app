import {
  LoginRequest,
  RegisterCredentials,
  RegisterRequest,
} from "@/types/auth";
import { signUpEncrpt } from "./crypto";

export async function registerUser(userCredentials: RegisterCredentials) {
  const encryptionResult = await signUpEncrpt(userCredentials.password);
  const { wrappedPrivateKey, publicKey, salt, iv } = encryptionResult;
  const url = "https://whisperbox.koyeb.app/auth/register";
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...userCredentials,
      pbkdf2_salt: salt,
      wrapped_private_key: wrappedPrivateKey,
      public_key: publicKey,
    }),
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail);
    }

  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

// export async function loginUser(userCredentials: LoginRequest) {}
// export async function sendMessage(
//   token: string,
//   recipientUsername: string,
//   payload: string,
// ) {}
// export async function getMessages(token: string, recipientUsername: string) {}
// export async function getPublicKey(token: string, username: string) {}
