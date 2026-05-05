// components/PasswordModal.tsx
"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function PasswordModal() {
  const { privateKey, unlockKeys, isAuthenticated, isLoading } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isUnlock, setIsUnlocking] = useState(false);

  // don't render if private key is already available
  if (privateKey) return null;
  if (isLoading) return null;
  if (!isAuthenticated) return null;

  // don't render if private key is already available
  if (privateKey) return null;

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
    // backdrop
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm mx-4 bg-bg-secondary border border-border rounded-2xl p-8 flex flex-col gap-5 shadow-elevated">
        {/* icon */}
        <div className="w-12 h-12 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-2xl mx-auto">
          🔐
        </div>

        {/* text */}
        <div className="text-center">
          <p className="text-lg font-bold text-text-primary mb-1">
            Unlock Your Keys
          </p>
          <p className="text-sm text-text-muted leading-relaxed">
            Enter your password to decrypt your private key and read your
            messages.
          </p>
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
            onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
            placeholder="Your password"
            autoFocus
            className="
              w-full bg-bg-tertiary border border-border rounded-xl
              px-4 py-3 text-sm text-text-primary font-mono
              outline-none transition-all
              focus:border-accent focus:bg-accent/5
              placeholder:text-text-disabled
            "
          />
          {error && <p className="text-error text-xs font-mono">{error}</p>}
        </div>

        {/* button */}
        <button
          onClick={handleUnlock}
          disabled={isUnlock || !password}
          className="
            w-full bg-accent hover:bg-accent-hover
            disabled:opacity-50 disabled:cursor-not-allowed
            text-white font-bold text-sm
            rounded-xl py-3 transition-all
            flex items-center justify-center gap-2
          "
        >
          {isUnlock ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Unlocking...
            </>
          ) : (
            "Unlock"
          )}
        </button>
      </div>
    </div>
  );
}
