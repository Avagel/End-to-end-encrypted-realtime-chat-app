import Input from "@/components/Input";
import Link from "next/link";
import React from "react";

const LoginPage = () => {
  return (
    <div className="flex flex-col items-center w-full shrink-0 min-h-0 flex-1 justify-center p-6">
      <form className="rounded-lg flex flex-col gap-4 items-center w-full max-w-md">
        <div className="text-center mb-6 flex flex-col items-center gap-2">
          <p className="text-2xl font-bold">Login</p>
          <p className="text-text-secondary text-xs mt-2">
            Welcome back! Please enter your details.
          </p>
        </div>
        <Input name="username" type="text" placeholder="" />
        <Input name="password" type="password" placeholder="" />
        <button className="p-4 mt-10 rounded-xl bg-accent hover:bg-primary-hover w-full">
          Login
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
