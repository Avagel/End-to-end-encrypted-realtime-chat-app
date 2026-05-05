// app/(protected)/layout.tsx
"use client";

import PasswordModal from "@/components/PasswordModal";
import Loader from "@/components/Loader";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading]);

  // show loader while rehydrating
  if (isLoading) {
    return (
      <div className="h-dvh flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  // not authenticated — render nothing while redirecting
  if (!isAuthenticated) return null;

  // authenticated — render page + password modal
  return (
    <>
      <PasswordModal />
      {children}
    </>
  );
}
