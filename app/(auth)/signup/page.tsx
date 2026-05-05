"use client";
import Input from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { RegisterCredentials } from "@/types/auth";

const SignupPage = () => {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const validate = (): { success: boolean; message: string } => {
    if (!userName.trim())
      return { success: false, message: "Username is required" };
    if (/[A-Z]/.test(userName))
      return { success: false, message: "Username must be lowercase" };
    if (!/^[a-zA-Z0-9_-]+$/.test(userName.trim()))
      return {
        success: false,
        message: "Username may only contain letters, digits, _ and -",
      };
    if (userName.trim().length < 3)
      return {
        success: false,
        message: "Username must be at least 3 characters",
      };
    if (userName.trim().length > 32)
      return {
        success: false,
        message: "Username must be under 32 characters",
      };
    if (!displayName.trim())
      return { success: false, message: "Display name is required" };
    if (!/^[a-zA-Z0-9_ -]+$/.test(displayName.trim()))
      return {
        success: false,
        message:
          "Display name may only contain letters, digits, spaces, _ and -",
      };
    if (displayName.trim().length < 2)
      return {
        success: false,
        message: "Display name must be at least 2 characters",
      };
    if (displayName.trim().length > 128)
      return {
        success: false,
        message: "Display name must be under 128 characters",
      };
    if (!password.trim())
      return { success: false, message: "Password is required" };
    if (password.trim().length < 8)
      return {
        success: false,
        message: "Password must be at least 8 characters",
      };
    if (password.trim().length > 128)
      return {
        success: false,
        message: "Password must be under 128 characters",
      };
    return { success: true, message: "" };
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const validation = validate();
    if (!validation.success) {
      setError(validation.message);
      return;
    }

    const result = await register({
      username: userName.toLowerCase().trim(),
      password,
      display_name: displayName.trim(),
    });

    if (!result.success) {
      setError(result.error.message);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6 bg-bg-primary topography">
      <div className="w-full max-w-md bg-bg-secondary border border-border rounded-2xl p-8 sm:p-10 shadow-elevated">
        {/* heading */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-1">Sign Up</h1>
          <p className="text-sm text-text-muted">
            Your keys are generated locally and never shared
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            name="username"
            type="text"
            placeholder="lowercase_only"
            value={userName}
            onChange={setUserName}
          />
          <Input
            name="displayname"
            type="text"
            placeholder="Your Name"
            value={displayName}
            onChange={setDisplayName}
          />
          <Input
            name="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={setPassword}
          />

          {error && (
            <div className="flex items-center gap-2 p-3 bg-error/10 border border-error/20 rounded-xl">
              <span className="text-error text-sm">✕</span>
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="
              mt-2 p-4 rounded-2xl bg-accent hover:bg-accent-hover
              disabled:opacity-50 disabled:cursor-not-allowed
              text-white font-bold text-sm w-full
              transition-all duration-200 active:scale-[0.98]
              flex items-center justify-center gap-2
            "
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating keys...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-text-muted text-xs mt-6 text-center">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-accent hover:underline font-medium"
          >
            Log in
          </Link>
        </p>

        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-[10px] text-text-muted text-center font-mono leading-relaxed">
            🔒 RSA-OAEP + AES-GCM · Keys generated on your device
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
