"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { safeAuthRedirect } from "@/lib/auth-helpers";
import AuthConnection from "./auth-connection";

function AccountGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const destination = safeAuthRedirect(`${pathname}${params.size ? `?${params}` : ""}`);
  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace(`/sign-in?${new URLSearchParams({ redirect: destination })}`);
  }, [isLoaded, isSignedIn, destination, router]);

  if (isSignedIn) return children;
  return <p role="status" className="min-h-52 content-center text-xs text-muted">Taking you to sign in…</p>;
}

export default function CheckoutGate({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  return enabled ? <AuthConnection><AccountGate>{children}</AccountGate></AuthConnection> : <p className="min-h-72 py-16 text-xs text-muted">Secure account access is temporarily unavailable. Please try again later.</p>;
}
