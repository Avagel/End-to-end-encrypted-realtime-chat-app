"use client";

import { loginUser, registerUser } from "@/lib/api";
import {
  deriveKeyFromPassword,
  signUpEncrpt,
  unwrapPrivateKey,
} from "@/lib/crypto";
import { loadKeyData } from "@/lib/indexddb";
import { APIResult } from "@/types/api";
import { AuthContextValue, AuthResponse } from "@/types/auth";
import { StoredKeyData } from "@/types/crypto";
import { User } from "@/types/user";
import { createContext, useContext, useState } from "react";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  privateKey: CryptoKey | null;
  publicKey: CryptoKey | null; // ← add this
  isLoading: boolean;
  isAuthenticated: boolean; // ← add this
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    accessToken: null,
    privateKey: null,
    publicKey: null,
    isAuthenticated: false,
    isLoading: false,
  });

  const register = async (
    username: string,
    password: string,
  ): Promise<APIResult<AuthResponse>> => {
    setAuth((prev) => ({ ...prev, isLoading: true }));

    const response = await registerUser({
      username,
      password,
      display_name: username,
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

  return (
    <AuthContext.Provider value={{ ...auth, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
