"use client";

import { useState } from "react";
import Image from "next/image";
import BannerImage from "@/components/common/banner-image";
import { ArrowRight } from "lucide-react";
import CarouselControls from "@/components/common/carousel-controls";
import ProductCard from "@/components/common/product-card";
import { newArrivalProducts as products } from "./products";

export default function NewArrivals() {
  const [index, setIndex] = useState(0);

  return (
    <section
      id="new-arrivals"
      className="relative overflow-hidden lg:h-[300px]"
    >
      <div className="relative aspect-[2185/1597] md:aspect-[3061/819] lg:hidden">
        <BannerImage
          src="/home/newarr_bg.png"
          mobileSrc="/home/newarr_mobile.png"
          alt="Statement earrings and jewellery on ivory silk"
          className="object-cover object-center"
        />
      </div>
      <Image
        quality={90}
        src="/home/newarr_bg.png"
        alt=""
        width={3061}
        height={819}
        sizes="100vw"
        className="absolute left-0 top-1/2 hidden h-auto w-full -translate-y-1/2 lg:block"
      />
      <div className="mx-5 grid gap-7 py-9 sm:grid-cols-[0.85fr_1.15fr] sm:items-center md:mx-10 md:py-12 lg:absolute lg:top-8 lg:bottom-0 lg:left-[51%] lg:right-[7%] lg:m-0 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-6 lg:py-0">
        <div className="min-w-0" data-reveal>
          <p className="flex items-center gap-4 text-[9px] uppercase text-muted">
            New Arrivals
            <span aria-hidden="true" className="h-px w-7 shrink-0 bg-gold" />
          </p>
          <h2 className="mt-3 font-display text-[52px] leading-[1.02] lg:text-[36px] xl:text-[48px] 2xl:text-[56px]">
            Freshly
            <br />
            in love.
          </h2>
          <a
            href="#arrival-products"
            className="mt-3 inline-flex items-center gap-5 text-[11px] font-semibold uppercase text-wine"
          >
            Shop Now
            <ArrowRight size={15} strokeWidth={1.4} />
          </a>
        </div>
        <div className="min-w-0 lg:w-full lg:max-w-[360px] lg:justify-self-center">
          <div
            id="arrival-products"
            className="grid grid-cols-2 gap-3 md:gap-5"
            aria-live="polite"
          >
            {[products[index], products[(index + 1) % products.length]].map(
              (product) => (
                <ProductCard
                  key={product.image}
                  {...product}
                  sizes="(max-width: 1023px) 50vw, 180px"
                />
              ),
            )}
          </div>
          <div className="mt-2">
            <CarouselControls
              count={products.length}
              active={index}
              onSelect={setIndex}
              controls="arrival-products"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
