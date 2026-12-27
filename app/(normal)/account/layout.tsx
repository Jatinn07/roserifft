import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutGate from "@/components/auth/checkout-gate";
import AccountShell from "@/components/account/account-shell";
import AccountState from "@/components/account/account-state";
import { clerkEnabled } from "@/lib/auth-config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <main data-account-viewport className="container flex h-dvh min-h-0 flex-col overflow-hidden pb-4 pt-28 md:pb-6 md:pt-32"><Suspense fallback={<p role="status" className="flex min-h-0 flex-1 items-center py-8 text-xs text-muted">Preparing your account…</p>}><CheckoutGate enabled={clerkEnabled}><AccountShell><AccountState>{children}</AccountState></AccountShell></CheckoutGate></Suspense></main>;
}
