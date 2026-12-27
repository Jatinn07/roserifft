import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/auth-shell";
import SignUpForm from "@/components/auth/sign-up-form";
import AuthConnection from "@/components/auth/auth-connection";
import { clerkEnabled } from "@/lib/auth-config";

export const metadata: Metadata = { title: "Create Your Profile — Rose Rift", robots: { index: false, follow: true } };

export default function SignUpPage() {
  return <AuthShell signup>{clerkEnabled ? <Suspense fallback={<p role="status" className="text-xs text-muted">Preparing your profile…</p>}><AuthConnection><SignUpForm /></AuthConnection></Suspense> : <p className="text-xs leading-6 text-muted">Account access will be available soon.</p>}</AuthShell>;
}
