"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function PasswordModal() {
  const { privateKey, unlockKeys, isAuthenticated, isLoading } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  if (isLoading || !isAuthenticated || privateKey) return null;

  const handleUnlock = async () => {
    if (!password) {
      setError("Please enter your password");
      return;
    }
    setIsUnlocking(true);
    setError(null);

    

    const result = await unlockKeys(password);

    if (!result.success) {
      setError(result.error.message);
      setIsUnlocking(false);
      return;
    }

    setPassword("");
    setIsUnlocking(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md">
      <div
        className="
          w-full sm:max-w-sm
          bg-bg-secondary
          border border-border
          sm:rounded-2xl rounded-t-3xl
          p-8 pb-10 sm:pb-8
          flex flex-col gap-6
          shadow-elevated
          animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200
        "
      >
        {/* drag handle — mobile only */}
        <div className="w-10 h-1 bg-border rounded-full mx-auto sm:hidden" />

        {/* icon + text */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-3xl">
            🔐
          </div>
          <div>
            <p className="text-lg font-bold text-text-primary">
              Unlock Messages
            </p>
            <p className="text-sm text-text-muted mt-1 leading-relaxed max-w-xs">
              Enter your password to decrypt your private key
            </p>
          </div>
        </div>

        {/* input */}
        <div className="flex flex-col gap-2">
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) =>
              e.key === "Enter" && !isUnlocking && handleUnlock()
            }
            placeholder="Your password"
            autoFocus
            className="
              w-full bg-bg-tertiary border border-border rounded-xl
              px-4 py-3.5 text-sm text-text-primary font-mono
              outline-none transition-all duration-200
              focus:border-accent focus:ring-2 focus:ring-accent/15
              placeholder:text-text-disabled
            "
          />
          {error && (
            <p className="text-xs text-error font-mono flex items-center gap-1.5">
              <span>✕</span> {error}
            </p>
          )}
        </div>

        {/* button */}
        <button
          onClick={handleUnlock}
          disabled={isUnlocking || !password}
          className="
            w-full bg-accent hover:bg-accent-hover
            disabled:opacity-40 disabled:cursor-not-allowed
            text-white font-bold text-sm
            rounded-xl py-4 transition-all duration-200
            flex items-center justify-center gap-2
            active:scale-[0.98]
          "
        >
          {isUnlocking ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Unlocking...
            </>
          ) : (
            <>🔓 Unlock</>
          )}
        </button>

        {/* e2ee note */}
        <p className="text-[10px] text-text-muted text-center font-mono">
          🔒 Your private key never leaves this device
        </p>
      </div>
    </div>
  );
}
