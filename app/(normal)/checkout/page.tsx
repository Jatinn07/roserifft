import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import CheckoutContent from "@/components/checkout/checkout-content";
import Footer from "@/components/common/footer";
import CheckoutGate from "@/components/auth/checkout-gate";
import { clerkEnabled } from "@/lib/auth-config";
import RequireAccount from "@/components/auth/require-account";
import AccountState from "@/components/account/account-state";

export const metadata: Metadata = {
  title: "Checkout — Rose Rift",
  description: "Review your Rose Rift selection and delivery details.",
  robots: { index: false, follow: true },
};

export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <>
      <main className="container pb-16 pt-28 md:pb-24 md:pt-32">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[10px] text-muted">
          <Link href="/" className="hover:text-wine">Home</Link>
          <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
          <Link href="/collections" className="hover:text-wine">Collections</Link>
          <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
          <span aria-current="page" className="text-ink">Checkout</span>
        </nav>
        <Suspense fallback={<div role="status" className="min-h-[520px] py-20 text-center text-xs text-muted">Preparing your checkout…</div>}>
          <RequireAccount path="/checkout" searchParams={searchParams}><CheckoutGate enabled={clerkEnabled}><AccountState><CheckoutContent /></AccountState></CheckoutGate></RequireAccount>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
