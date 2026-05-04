import Input from "@/components/Input";
import Link from "next/dist/client/link";
import React from "react";

const SignupPage = () => {
  return (
    <div className="flex flex-col items-center w-full shrink-0 min-h-0 flex-1 justify-center p-6">
      <form className="rounded-lg flex flex-col gap-4 items-center w-full max-w-md ">
        <div className="text-center mb-6">
          <p className="text-2xl font-bold">Sign Up</p>
          <p className="text-text-secondary text-xs mt-2">
            Create a new account.
          </p>
        </div>
        <Input name="username" type="text" placeholder="" />
        <Input name="displayname" type="text" placeholder="" />
        <Input name="password" type="password" placeholder="" />
        <button className="p-4 mt-10 rounded-xl bg-accent hover:bg-primary-hover w-full">
          Sign Up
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
