"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import CarouselControls from "@/components/common/carousel-controls";
import ProductCard from "@/components/common/product-card";
import SectionLabel from "@/components/common/section-label";
import { mostLovedProducts, newArrivalProducts } from "./products";

const products = [...mostLovedProducts, ...newArrivalProducts];
const pageSize = 4;
const pageCount = Math.ceil(products.length / pageSize);

export default function MostLoved() {
  const [page, setPage] = useState(0);
  const visibleProducts = products.slice(
    page * pageSize,
    (page + 1) * pageSize,
  );

  return (
    <section
      id="most-loved"
      className="container grid items-center gap-7 py-10 lg:grid-cols-[300px_1fr] lg:gap-10 xl:grid-cols-[340px_1fr]"
    >
      <div className="lg:pb-2" data-reveal>
        <SectionLabel>Most Loved</SectionLabel>
        <h2 className="mt-3 font-display text-[44px] lg:mt-5 leading-[1.13] tracking-[-1px] lg:text-[46px]">
          Loved by many,
          <br />
          chosen forever.
        </h2>
        <a
          href="#bestsellers"
          className="mt-4 inline-flex lg:mt-6 items-center gap-11 text-[11px] font-semibold uppercase text-wine"
        >
          Shop Bestsellers
          <ArrowRight size={15} strokeWidth={1.4} />
        </a>
      </div>
      <div className="min-w-0">
        <div
          id="bestsellers"
          aria-live="polite"
          className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-5 md:gap-y-7"
        >
          {visibleProducts.map((product) => (
            <ProductCard key={product.image} {...product} />
          ))}
        </div>
        <div className="mt-2">
          <CarouselControls
            count={pageCount}
            active={page}
            onSelect={setPage}
            controls="bestsellers"
          />
          <span className="sr-only" role="status">
            Products {page * pageSize + 1} to {(page + 1) * pageSize} of{" "}
            {products.length}
          </span>
        </div>
      </div>
    </section>
  );
}
