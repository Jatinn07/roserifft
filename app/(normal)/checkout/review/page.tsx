import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/common/footer";
import CheckoutReview from "@/components/checkout/checkout-review";
import CheckoutGate from "@/components/auth/checkout-gate";
import { clerkEnabled } from "@/lib/auth-config";
import RequireAccount from "@/components/auth/require-account";
import AccountState from "@/components/account/account-state";

export const metadata: Metadata = {
  title: "Review Your Order — Rose Rift",
  description: "Review your delivery address, jewellery selection, and payment choice.",
  robots: { index: false, follow: true },
};

export default function CheckoutReviewPage({ searchParams }: PageProps<"/checkout/review">) {
  return (
    <>
      <main className="container pb-16 pt-28 md:pb-24 md:pt-32">
        <Suspense fallback={<div role="status" className="min-h-[520px] py-20 text-center text-xs text-muted">Preparing your order review…</div>}><RequireAccount path="/checkout/review" searchParams={searchParams}><CheckoutGate enabled={clerkEnabled}><AccountState><CheckoutReview /></AccountState></CheckoutGate></RequireAccount></Suspense>
      </main>
      <Footer />
    </>
  );
}
