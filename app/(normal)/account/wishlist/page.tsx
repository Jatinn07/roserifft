import type { Metadata } from "next";
import RequireAccount from "@/components/auth/require-account";
import WishlistContent from "@/components/wishlist/wishlist-content";

export const metadata: Metadata = { title: "Your Wishlist — Rose Rift" };

export default function AccountWishlistPage() {
  return <RequireAccount path="/account/wishlist"><div className="mb-8"><h1 className="font-display text-[38px] leading-tight tracking-[-0.025em] md:text-[48px]">Your wishlist.</h1><p className="mt-3 text-xs leading-6 text-muted">The pieces you love, kept close for another day.</p></div><WishlistContent /></RequireAccount>;
}
