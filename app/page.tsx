"use client";

import Loader from "@/components/Loader";
import { useAuth } from "@/context/AuthContext";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <main className="h-dvh flex flex-col items-center justify-center gap-3">
      <Loader />
      {/* <p>Loading...</p> */}
    </main>
  );
}
