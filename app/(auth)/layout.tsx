// app/(auth)/layout.tsx
"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace("/dashboard"); // ← already logged in, go to dashboard
    }
  }, [isAuthenticated, isLoading]);

  // if (isLoading) return null;
  if (isAuthenticated) return null;

  return <>{children}</>;
}
