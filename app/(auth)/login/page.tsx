"use client";
import Input from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log("rerender");
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("meee");
    setError(null);
    const result = await login(userName, password);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6 bg-bg-primary topography">
      {/* card */}
      <div className="w-full max-w-md bg-bg-secondary border border-border rounded-2xl p-8 sm:p-10 shadow-elevated">
        {/* logo */}
        {/* <div className="flex items-center gap-3 mb-8"> */}

        {/* heading */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-1">Log In</h1>
          <p className="text-sm text-text-muted">
            Log in to access your encrypted messages
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            name="username"
            type="text"
            placeholder="your_username"
            value={userName}
            onChange={setUserName}
          />
          <Input
            name="password"
            type="password"
            value={password}
            placeholder="••••••••"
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
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="text-text-muted text-xs mt-6 text-center">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-accent hover:underline font-medium"
          >
            Create one
          </Link>
        </p>

        {/* e2ee note */}
        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-[10px] text-text-muted text-center font-mono leading-relaxed">
            🔒 End-to-end encrypted · Your keys never leave this device
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
