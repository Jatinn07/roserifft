import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/common/product-card";
import SectionLabel from "@/components/common/section-label";
import { newArrivalProducts } from "./products";

export default function StyleEdit() {
  return (
    <section
      aria-labelledby="bloom-heading"
      className="container grid grid-cols-2 items-center gap-x-5 gap-y-8 py-14 md:grid-cols-[0.9fr_1.1fr_0.75fr] md:gap-8 lg:gap-14 lg:py-20"
    >
      <div className="col-span-2 md:col-span-1" data-reveal>
        <SectionLabel>The Bloom Edit</SectionLabel>
        <h2
          id="bloom-heading"
          className="mt-5 font-display text-[54px] leading-[0.98] tracking-[-2px] md:text-[48px] lg:text-[64px]"
        >
          In full
          <br />
          <span className="font-script text-[1.3em] italic text-accent">
            bloom.
          </span>
        </h2>
        <p className="mt-5 max-w-[245px] text-xs leading-6 text-muted">
          A little colour. A little movement. Violet petals, made to be your
          signature.
        </p>
        <a
          href="#new-arrivals"
          className="mt-6 inline-flex items-center gap-5 border-b border-accent/40 pb-2 text-[10px] font-medium uppercase tracking-wide text-accent"
        >
          Discover the bloom
          <ArrowUpRight size={15} strokeWidth={1.3} />
        </a>
      </div>
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-card"
        data-reveal
      >
        <Image
          quality={90}
          src="/home/earring.png"
          alt="Violet floral earrings styled with burgundy silk"
          fill
          sizes="(max-width: 768px) 50vw, 35vw"
          className="object-cover"
        />
        <span className="absolute bottom-4 left-4 text-[9px] uppercase tracking-[0.18em] text-white">
          The look.
        </span>
      </div>
      <div className="min-w-0 md:pt-14" data-reveal>
        <p className="mb-4 text-center text-[9px] uppercase tracking-[0.18em] text-muted">
          The detail.
        </p>
        <ProductCard {...newArrivalProducts[0]} />
        <p className="mt-5 text-center font-script text-[24px] italic text-accent">
          A little more colour.
        </p>
      </div>
    </section>
  );
}
