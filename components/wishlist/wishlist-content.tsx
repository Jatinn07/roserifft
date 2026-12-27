"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import ProductCard from "@/components/common/product-card";
import { useWishlist } from "@/components/common/use-wishlist";
import { products } from "@/components/product/products";

export default function WishlistContent() {
  const { ids, ready } = useWishlist();
  const saved = products.filter((product) => ids.includes(product.slug));
  const recommendations = products.filter((product) => !ids.includes(product.slug)).slice(0, 4);

  if (!ready) {
    return (
      <div role="status" className="grid grid-cols-2 gap-4 border-t border-line py-8 lg:grid-cols-4">
        <span className="sr-only">Loading your wishlist…</span>
        {[0, 1, 2, 3].map((item) => <div key={item} className="aspect-[4/5] animate-pulse bg-light" />)}
      </div>
    );
  }

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-y border-line py-4 text-[10px]">
        <p role="status" aria-live="polite">{saved.length} {saved.length === 1 ? "piece" : "pieces"} saved</p>
        <p className="text-muted">Saved on this browser · Tap a heart to remove</p>
      </div>
      {saved.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.slug} {...product} sizes="(max-width: 767px) 45vw, (max-width: 1023px) 30vw, 23vw" />
          ))}
        </div>
      ) : (
        <section aria-labelledby="wishlist-empty-heading" className="grid overflow-hidden bg-cream md:grid-cols-2">
          <div className="flex flex-col items-start justify-center px-6 py-12 md:p-10 lg:p-14">
            <Heart size={27} strokeWidth={1} className="mb-6 text-accent" aria-hidden="true" />
            <h2 id="wishlist-empty-heading" className="font-display text-[36px] leading-[1.15] md:text-[44px]">
              Something lovely<br />will find its way here.
            </h2>
            <p className="mt-4 max-w-[300px] text-xs leading-6 text-muted">
              Your wishlist is waiting for its first favourite. Tap the heart on any piece to keep it close.
            </p>
            <Link href="/collections" className="mt-7 inline-flex min-h-12 items-center justify-center gap-8 bg-wine px-6 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent">
              Discover the collection <ArrowUpRight size={16} strokeWidth={1.3} />
            </Link>
          </div>
          <div className="relative hidden min-h-[400px] md:block">
            <Image src="/home/earring.png" alt="Violet floral earrings styled with burgundy silk" fill sizes="45vw" className="object-cover" quality={90} />
          </div>
        </section>
      )}
      {saved.length > 0 && (
        <div className="mt-9 flex justify-center">
          <Link href="/collections" className="inline-flex min-h-11 items-center gap-8 border-b border-accent/40 text-[10px] uppercase tracking-wider">
            Keep discovering <ArrowUpRight size={16} strokeWidth={1.3} />
          </Link>
        </div>
      )}
      {recommendations.length > 0 && (
        <section aria-labelledby="wishlist-discovery-heading" className="mt-16 border-t border-line pt-9 md:mt-20 md:pt-12">
          <div className="mb-7 flex items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-[9px] uppercase tracking-[0.18em] text-muted">A little inspiration</p>
              <h2 id="wishlist-discovery-heading" className="font-display text-[32px] leading-tight md:text-[42px]">Perhaps these, too.</h2>
            </div>
            <Link href="/collections" aria-label="Explore all jewellery" className="flex size-10 items-center justify-center border-b border-accent/40">
              <ArrowUpRight size={20} strokeWidth={1.2} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {recommendations.map((product) => (
              <ProductCard key={product.slug} {...product} sizes="(max-width: 767px) 45vw, 23vw" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
