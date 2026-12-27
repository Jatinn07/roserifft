import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Footer from "@/components/common/footer";
import CartContent from "@/components/cart/cart-content";

export const metadata: Metadata = {
  title: "Your Cart — Rose Rift",
  description: "Review your Rose Rift pieces, quantities, and gift packaging before checkout.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <main className="container pb-16 pt-28 md:pb-24 md:pt-32">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[10px] text-muted">
          <Link href="/" className="hover:text-wine">Home</Link><ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
          <span aria-current="page" className="text-ink">Shopping bag</span>
        </nav>
        <CartContent />
      </main>
      <Footer />
    </>
  );
}
