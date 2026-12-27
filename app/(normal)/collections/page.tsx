import type { Metadata } from "next";
import { Suspense } from "react";
import BannerImage from "@/components/common/banner-image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Footer from "@/components/common/footer";
import CollectionCatalog from "@/components/collections/collection-catalog";

export const metadata: Metadata = {
  title: "The Collections — Rose Rift",
  description: "Explore the Rose Rift collection of earrings, necklaces, rings, and bracelets. Find new arrivals and your next everyday favourite.",
};

export default function CollectionsPage() {
  return (
    <>
      <main>
        <section id="collections-hero" aria-labelledby="collections-heading" className="relative isolate mb-8 overflow-hidden md:mb-10">
          <BannerImage
            src="/collections/banner.png"
            mobileSrc="/collections/banner_mobile.png"
            alt="Portrait of a woman wearing violet floral earrings"
            eager
            className="-z-20 object-cover object-right-bottom md:object-center"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 md:bg-linear-to-r md:from-cream/45 md:via-cream/10 md:to-transparent" />
          <div className="container relative flex min-h-[max(640px,135vw)] flex-col justify-start pb-16 pt-36 md:min-h-[540px] md:justify-center md:pb-24 md:pt-40 lg:min-h-[580px]">
            <nav aria-label="Breadcrumb" className="absolute left-0 top-28 flex items-center gap-2 text-[10px] text-ink/75 md:top-32">
              <Link href="/" className="hover:text-wine">Home</Link>
              <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
              <span aria-current="page" className="text-ink">Collections</span>
            </nav>
            <div className="max-w-[310px] text-left sm:max-w-[440px] lg:max-w-[580px]">
              <p className="mb-4 flex items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-ink/75">
                <span aria-hidden="true" className="h-px w-7 bg-accent/50" />
                The Rose Rift collections
              </p>
              <h1 id="collections-heading" className="font-display text-[clamp(34px,10.5vw,44px)] leading-[1.05] tracking-[-0.035em] sm:text-[clamp(44px,5.3vw,80px)]">
                Little things.<br />
                <span className="font-script text-accent">Lasting affections.</span>
              </h1>
            </div>
          </div>
        </section>
        <div className="container">
          <Suspense fallback={<div className="min-h-96 py-12 text-center text-xs text-muted" role="status">Preparing the collection…</div>}>
            <CollectionCatalog />
          </Suspense>
          <section className="mb-12 flex flex-col justify-between gap-6 border-y border-line py-9 sm:flex-row sm:items-center md:mb-20 md:py-12">
            <div>
              <p className="mb-3 text-[9px] uppercase tracking-[0.18em] text-muted">A personal touch</p>
              <h2 className="font-display text-[32px] leading-tight md:text-[42px]">Let’s find your <span className="font-script text-accent">kind of lovely.</span></h2>
            </div>
            <Link href="/contact" className="inline-flex w-fit shrink-0 items-center gap-9 border-b border-accent/40 pb-2 text-[10px] uppercase tracking-wider">
              Talk to us <span aria-hidden="true">↗</span>
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
