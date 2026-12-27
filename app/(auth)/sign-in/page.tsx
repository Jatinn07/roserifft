import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/auth-shell";
import SignInForm from "@/components/auth/sign-in-form";
import AuthConnection from "@/components/auth/auth-connection";
import { clerkEnabled } from "@/lib/auth-config";

export const metadata: Metadata = { title: "Sign In — Rose Rift", robots: { index: false, follow: true } };

export default function SignInPage() {
  return <AuthShell>{clerkEnabled ? <Suspense fallback={<p role="status" className="text-xs text-muted">Preparing sign in…</p>}><AuthConnection><SignInForm /></AuthConnection></Suspense> : <p className="text-xs leading-6 text-muted">Account access will be available soon.</p>}</AuthShell>;
}
