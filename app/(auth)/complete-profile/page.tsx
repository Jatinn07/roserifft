import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/auth-shell";
import AuthConnection from "@/components/auth/auth-connection";
import CompleteProfileForm from "@/components/auth/complete-profile-form";
import { clerkEnabled } from "@/lib/auth-config";
import AccountState from "@/components/account/account-state";

export const metadata: Metadata = { title: "Complete Your Profile — Rose Rift", robots: { index: false, follow: false } };

export default function CompleteProfilePage() {
  return <AuthShell signup>{clerkEnabled ? <Suspense fallback={<p role="status" className="text-xs text-muted">Preparing your profile…</p>}><AuthConnection><AccountState><CompleteProfileForm /></AccountState></AuthConnection></Suspense> : <p className="text-xs text-muted">Account access will be available soon.</p>}</AuthShell>;
}
