import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/auth-shell";
import AuthConnection from "@/components/auth/auth-connection";
import SsoCallback from "@/components/auth/sso-callback";
import { clerkEnabled } from "@/lib/auth-config";

export const metadata: Metadata = { title: "Secure Sign In — Rose Rift", robots: { index: false, follow: false } };

export default function SsoCallbackPage() {
  return <AuthShell>{clerkEnabled ? <Suspense fallback={<p role="status" className="text-xs text-muted">Preparing secure sign-in…</p>}><AuthConnection><SsoCallback /></AuthConnection></Suspense> : <p className="text-xs text-muted">Account access will be available soon.</p>}</AuthShell>;
}
