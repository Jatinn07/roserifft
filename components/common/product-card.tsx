"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Heart, ShoppingBag } from "lucide-react";
import { productImageSource, productSlug, products } from "@/components/product/products";
import { useCart } from "./cart-provider";
import { useWishlist } from "./use-wishlist";

export default function ProductCard({
  image,
  name,
  price,
  compareAtPrice,
  showCartButton = false,
  sizeOptions = [],
  sizes = "(max-width: 767px) 50vw, (max-width: 1023px) 25vw, 240px",
}: {
  image: string;
  name: string;
  price: string;
  compareAtPrice?: string;
  showCartButton?: boolean;
  sizeOptions?: string[];
  sizes?: string;
}) {
  const { items, addItem } = useCart();
  const { ids, setSaved, error } = useWishlist();
  const [message, setMessage] = useState("");
  const id = productSlug(name);
  const originalPrice = compareAtPrice ?? products.find((product) => product.slug === id)?.compareAtPrice;
  const href = `/products/${id}`;
  const saved = ids.includes(id);
  const inCart = items.some((item) => item.name === name);
  const cartButtonClass = "mt-3 flex min-h-11 w-full items-center justify-center gap-2 bg-wine px-2 py-2 text-[9px] uppercase tracking-[0.1em] text-cream transition-colors hover:bg-accent sm:text-[10px]";

  function toggleFavourite() {
    if (setSaved(id, !saved)) {
      setMessage(saved ? "Removed from wishlist." : "Saved to wishlist.");
    }
  }

  function addToCart() {
    addItem({ image, name, price });
    setMessage(`Added ${name} to your cart.`);
  }

  return (
    <article className="group min-w-0" data-reveal>
      <div className="relative aspect-square overflow-hidden rounded-card">
        <Link href={href} aria-label={`View ${name}`} className="absolute inset-0">
          <Image
            quality={90}
            src={productImageSource(image)}
            alt={name}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>
        <button
          type="button"
          aria-label={`${saved ? "Remove" : "Save"} ${name} ${saved ? "from" : "to"} wishlist`}
          aria-pressed={saved}
          onClick={toggleFavourite}
          className="absolute right-1 top-1 flex size-11 items-center justify-center text-accent transition-colors hover:text-wine"
        >
          <Heart size={18} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        </button>
        {!showCartButton && (
          sizeOptions.length > 0 ? (
            <Link href={href} aria-label={`Choose a size for ${name}`} title="Choose size" className="absolute bottom-1 right-1 flex size-11 items-center justify-center text-accent transition-colors hover:text-wine">
              <ShoppingBag size={17} strokeWidth={1.5} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={addToCart}
              aria-label={`Add ${name} to cart`}
              title={inCart ? "Add another to cart" : "Add to cart"}
              className="absolute bottom-1 right-1 flex size-11 items-center justify-center text-accent transition-colors hover:text-wine"
            >
              {inCart ? <Check size={17} strokeWidth={1.5} /> : <ShoppingBag size={17} strokeWidth={1.5} />}
            </button>
          )
        )}
      </div>
      <div className="mt-2 text-center font-sans">
        <h3 title={name} className="h-5 truncate text-xs font-semibold leading-5 text-ink md:text-[13px]">
          <Link href={href} className="hover:text-accent">{name}</Link>
        </h3>
        <div className="mt-0.5 flex min-h-5 flex-wrap items-baseline justify-center gap-x-2">
          <p className="text-xs leading-5 text-ink md:text-[13px]">₹{price}</p>
          {originalPrice && <del className="text-[10px] leading-5 text-muted md:text-[11px]"><span className="sr-only">Original price: </span>₹{originalPrice}</del>}
        </div>
        {showCartButton && (
          sizeOptions.length > 0 ? (
            <Link href={href} className={cartButtonClass} aria-label={`Choose a size for ${name}`}>
              Choose size
            </Link>
          ) : (
            <button type="button" onClick={addToCart} aria-label={`Add ${name} to cart`} className={cartButtonClass}>
              <ShoppingBag size={14} strokeWidth={1.4} aria-hidden="true" />
              Add to cart
            </button>
          )
        )}
      </div>
      <p role="status" className={error ? "mt-2 text-[10px] leading-5 text-accent" : "sr-only"}>{error || message}</p>
    </article>
  );
}
