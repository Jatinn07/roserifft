import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Footer from "@/components/common/footer";
import WishlistContent from "@/components/wishlist/wishlist-content";

export const metadata: Metadata = {
  title: "Your Wishlist — Rose Rift",
  description: "Keep your favourite Rose Rift pieces close. Revisit your personal jewellery edit and find the pieces you love.",
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return (
    <>
      <main className="container pb-14 pt-24 md:pb-20 md:pt-28">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[10px] text-muted">
          <Link href="/" className="hover:text-wine">Home</Link>
          <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
          <span aria-current="page" className="text-ink">Wishlist</span>
        </nav>
        <div className="grid gap-5 pb-9 pt-10 md:grid-cols-[1.2fr_0.8fr] md:items-end md:gap-14 md:pb-12 md:pt-12">
          <div>
            <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-muted">Your personal edit</p>
            <h1 className="font-display text-[clamp(48px,6.5vw,80px)] leading-[1.06] tracking-[-0.035em]">
              A little <span className="font-script text-accent">closer to heart.</span>
            </h1>
          </div>
          <p className="max-w-[320px] text-xs leading-6 text-muted md:pb-2">
            The ones that caught your eye, kept in one lovely place.
            Come back to them whenever the moment feels right.
          </p>
        </div>
        <WishlistContent />
      </main>
      <Footer />
    </>
  );
}
