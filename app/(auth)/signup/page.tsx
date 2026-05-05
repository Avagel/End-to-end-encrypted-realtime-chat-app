"use client";
import Input from "@/components/Input";
import { useAuth } from "@/context/AuthContext";
import Link from "next/dist/client/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { RegisterCredentials } from "@/types/auth";

const SignupPage = () => {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isValid = validate();

    if (!isValid.success) {
      setError(isValid.message);
      setLoading(false);
      return;
    }
    const result = await register({
      username: userName.toLowerCase(),
      password: password,
      display_name: displayName,
    });
    if (result.success == false) {
      console.error(result.error.message);
      setError(result.error.message);
    } else {
      router.push("/dashboard");
    }
  };

  function hasUppercase(str: string): boolean {
    return /[A-Z]/.test(str);
  }

  function validate(): { success: boolean; message: string } {
    setLoading(true);
    if (userName.trim() == "") {
      return {
        success: false,
        message: "user name required",
      };
    }
    if (hasUppercase(userName)) {
      return {
        success: false,
        message: "user name must be lower case",
      };
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(displayName.trim())) {
      return {
        success: false,
        message: "displayName may only contain letters, digits, _ and -",
      };
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(userName.trim())) {
      return {
        success: false,
        message: "Username may only contain letters, digits, _ and -",
      };
    }
    if (displayName.trim() == "") {
      return {
        success: false,
        message: "display name required",
      };
    }
    if (password.trim() == "") {
      return {
        success: false,
        message: "password required",
      };
    }
    if (userName.trim().length < 8) {
      return {
        success: false,
        message: "user name should be longer than 3 characters",
      };
    }
    if (userName.trim().length > 32) {
      return {
        success: false,
        message: "user name should be less than 32 characters",
      };
    }
    if (displayName.trim().length < 8) {
      return {
        success: false,
        message: "user name should be longer than 3 characters",
      };
    }
    if (displayName.trim().length > 128) {
      return {
        success: false,
        message: "display name should not be greter than 128 characters",
      };
    }

    if (password.trim().length < 8) {
      return {
        success: false,
        message: "password should not be less than 8 characters",
      };
    }
    if (password.trim().length > 128) {
      return {
        success: false,
        message: "password should not be greater than 128 characters",
      };
    }
    setLoading(false);

    return {
      success: true,
      message: "",
    };
  }

  return (
    <div className="flex flex-col items-center w-full shrink-0 min-h-0 flex-1 justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg flex flex-col gap-4 items-center w-full max-w-md "
      >
        <div className="text-center mb-6">
          <p className="text-2xl font-bold">Sign Up</p>
          <p className="text-text-secondary text-xs mt-2">
            Create a new account.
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
          name="displayname"
          type="text"
          placeholder=""
          value={displayName}
          onChange={setDisplayName}
        />
        <Input
          name="password"
          type="password"
          placeholder=""
          value={password}
          onChange={setPassword}
        />
        {error && <p className="text-sm text-error"> {error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="p-4 mt-10 rounded-xl bg-accent hover:bg-primary-hover w-full"
        >
          {isLoading || loading ? "registering" : "Sign Up"}
        </button>
        <p className="text-text-secondary text-xs mt-2 text-right">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default SignupPage;
