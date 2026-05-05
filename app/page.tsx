// app/page.tsx
"use client";

import Loader from "@/components/Loader";
import { useAuth } from "@/context/AuthContext";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // if (isLoading) return; // wait until auth state is resolved
    // const token = sessionStorage.getItem("refresh_token");

    if (isAuthenticated) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // show nothing while redirecting
  return (
    <main className="h-dvh flex flex-col items-center justify-center gap-3">
      <Loader />
      {/* <p>Loading...</p> */}
    </main>
  );
}
