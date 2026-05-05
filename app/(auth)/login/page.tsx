"use client";
import Input from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = await login(userName, password);
    if (result.success == false) {
      console.error(result.error.message);
      setError(result.error.message);
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="flex flex-col items-center w-full shrink-0 min-h-0 flex-1 justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg flex flex-col gap-4 items-center w-full max-w-md"
      >
        <div className="text-center mb-6 flex flex-col items-center gap-2">
          <p className="text-2xl font-bold">Login</p>
          <p className="text-text-secondary text-xs mt-2">
            Welcome back! Please enter your details.
          </p>
        </div>
        <Input
          name="username"
          type="text"
          placeholder=""
          value={userName}
          onChange={setUserName}
        />
        <Input
          name="password"
          type="password"
          value={password}
          placeholder=""
          onChange={setPassword}
        />
        {error && <p className="text-sm text-error"> {error}</p>}
        <button
          disabled={isLoading}
          className="p-4 mt-10 rounded-xl bg-accent hover:bg-primary-hover w-full"
        >
          {isLoading ? "logging in" : "Login"}
        </button>
        <p className="text-text-secondary text-xs mt-2 text-right">
          Don't have an account?{" "}
          <Link href="/signup" className="text-accent hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
