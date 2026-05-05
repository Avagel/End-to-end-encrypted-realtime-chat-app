"use client";

import { loginUser, refreshAccessToken, registerUser } from "@/lib/api";
import {
  deriveKeyFromPassword,
  getMe,
  signUpEncrpt,
  stringToPublicKey,
  unwrapPrivateKey,
} from "@/lib/crypto";
import { loadKeyData } from "@/lib/indexddb";
import { APIResult } from "@/types/api";
import {
  AuthContextValue,
  AuthResponse,
  AuthState,
  RegisterCredentials,
} from "@/types/auth";
import { StoredKeyData } from "@/types/crypto";
import { User } from "@/types/user";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

// context/AuthContext.tsx

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    accessToken: null,
    privateKey: null,
    publicKey: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const router = useRouter();
  // context/AuthContext.tsx

  useEffect(() => {
    const rehydrate = async () => {
      console.log("rehydrating...");
      console.log(
        "refresh token in storage:",
        sessionStorage.getItem("refresh_token"),
      );

      setAuth((prev) => ({ ...prev, isLoading: true }));

      const refreshToken = sessionStorage.getItem("refresh_token");

      if (!refreshToken) {
        // no refresh token — user needs to log in
        router.replace("/login");
        setAuth((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      // attempt to get a new access token
      console.log(refreshToken);
      const result = await refreshAccessToken(refreshToken);
      console.log("found refresh result: ", result);

      if (!result.success) {
        console.log("result unccessful");
        sessionStorage.removeItem("refresh_token");
        setAuth((prev) => ({ ...prev, isLoading: false }));
        return;
      }
      const userResult = await getMe(result.data.access_token);
      if (!userResult.success) {
        setAuth((prev) => ({
          ...prev,
          isLoading: false,
          isAuthenticated: false,
        }));
        return;
      }

      // Step 3 — restore public key from user profile
      let publicKey: CryptoKey | null = null;
      try {
        publicKey = await stringToPublicKey(userResult.data.public_key);
      } catch {
        console.error("Failed to restore public key");
      }

      // ✅ valid session — update auth state
      setAuth((prev) => ({
        ...prev,
        accessToken: result.data.access_token,
        user: userResult.data,
        publicKey,
        isAuthenticated: true,
        isLoading: false,
      }));
    };
    rehydrate();
  }, []); // runs once on mount

  const register = async ({
    username,
    password,
    display_name,
  }: RegisterCredentials): Promise<APIResult<AuthResponse>> => {
    setAuth((prev) => ({ ...prev, isLoading: true }));

    const response = await registerUser({
      username: username,
      password: password,
      display_name: display_name,
    });

    if (!response.success) {
      setAuth((prev) => ({ ...prev, isLoading: false }));
      return response;
    }

    const result = response.data;

    const aesKey = await deriveKeyFromPassword(password, result.salt);
    const keyData: StoredKeyData = {
      wrappedPrivateKey: result.wrappedPrivateKey,
      salt: result.salt,
      iv: result.iv,
    };

    const privateKey = await unwrapPrivateKey(aesKey, keyData);
    setAuth({
      user: result.user,
      accessToken: result.access_token,
      privateKey: privateKey.privateKey,
      publicKey: result.publicKey,
      isAuthenticated: true,
      isLoading: false,
    });

    sessionStorage.setItem("refresh_token", result.refresh_token);
    return response;
  };

  const login = async (username: string, password: string) => {
    setAuth((prev) => ({ ...prev, isLoading: true }));

    const keyData = await loadKeyData(username);
    if (!keyData) {
      setAuth((prev) => ({ ...prev, isLoading: false }));
      return {
        success: false,
        error: {
          status: 0,
          message: "No keys found on this device — please register again",
        },
      } as const;
    }

    // Step 2 — authenticate with backend
    const response = await loginUser({ username, password });
    if (!response.success) {
      setAuth((prev) => ({ ...prev, isLoading: false }));
      return response;
    }

    // Step 3 — unwrap private key using IndexedDB salt
    const aesKey = await deriveKeyFromPassword(password, keyData.salt);
    const { valid, privateKey } = await unwrapPrivateKey(aesKey, keyData);

    if (!valid || !privateKey) {
      setAuth((prev) => ({ ...prev, isLoading: false }));
      return {
        success: false,
        error: {
          status: 0,
          message:
            "Failed to unwrap private key — incorrect password or corrupted data",
        },
      } as const;
    }

    // Step 4 — store in memory
    const result = response.data;
    setAuth({
      user: result.user,
      accessToken: result.access_token,
      privateKey,
      publicKey: result.publicKey,
      isAuthenticated: true,
      isLoading: false,
    });

    sessionStorage.setItem("refresh_token", result.refresh_token);

    return response;
  };

  const logout = () => {
    setAuth({
      user: null,
      accessToken: null,
      privateKey: null,
      publicKey: null,
      isAuthenticated: false,
      isLoading: false,
    });
    sessionStorage.removeItem("refresh_token");
  };

  // context/AuthContext.tsx

  const unlockKeys = async (password: string): Promise<APIResult<null>> => {
    if (!auth.user) {
      return {
        success: false,
        error: { status: 0, message: "No user found" },
      } as const;
    }

    const keyData = await loadKeyData(auth.user.username);
    if (!keyData) {
      return {
        success: false,
        error: { status: 0, message: "No keys found on this device" },
      } as const;
    }

    const aesKey = await deriveKeyFromPassword(password, keyData.salt);
    const { valid, privateKey } = await unwrapPrivateKey(aesKey, keyData);

    if (!valid || !privateKey) {
      return {
        success: false,
        error: { status: 0, message: "Incorrect password" },
      } as const;
    }

    setAuth((prev) => ({ ...prev, privateKey }));
    return { success: true, data: null } as const;
  };

  return (
    <AuthContext.Provider
      value={{ ...auth, register, login, logout, unlockKeys }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
