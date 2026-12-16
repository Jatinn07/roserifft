"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { Check, Heart, ShoppingBag } from "lucide-react";

import { useCart } from "./cart-provider";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("wishlist-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("wishlist-change", callback);
  };
}

export default function ProductCard({
  image,
  name,
  price,
  sizes = "(max-width: 767px) 50vw, (max-width: 1023px) 25vw, 240px",
}: {
  image: string;
  name: string;
  price: string;
  sizes?: string;
}) {
  const { items, addItem } = useCart();
  const inCart = items.some((item) => item.image === image);
  const key = `rose-rift-favourite-${image}`;
  const saved = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) === "true";
      } catch {
        return false;
      }
    },
    () => false,
  );

  function toggleFavourite() {
    try {
      localStorage.setItem(key, String(!saved));
      window.dispatchEvent(new Event("wishlist-change"));
    } catch {
      /* Storage unavailable */
    }
  }

  return (
    <article className="group min-w-0" data-reveal>
      <div className="relative aspect-square overflow-hidden rounded-card">
        <Image
          quality={90}
          src={`/home/${image}.png`}
          alt={name}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <button
          type="button"
          aria-label={`${saved ? "Remove" : "Save"} ${name} ${saved ? "from" : "to"} favourites`}
          aria-pressed={saved}
          onClick={toggleFavourite}
          className="absolute right-2 top-2 flex size-9 items-center justify-center text-accent transition-opacity duration-200 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100 [@media(hover:hover)]:aria-pressed:opacity-100"
        >
          <Heart
            size={18}
            strokeWidth={1.5}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
        <button
          type="button"
          onClick={() => addItem({ image, name, price })}
          aria-label={`Add ${name} to cart`}
          title={inCart ? "Add another to cart" : "Add to cart"}
          className="absolute bottom-2 right-2 flex size-9 items-center justify-center text-accent transition-opacity duration-200 hover:text-wine [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
        >
          {inCart ? (
            <Check size={17} strokeWidth={1.5} />
          ) : (
            <ShoppingBag size={17} strokeWidth={1.5} />
          )}
        </button>
      </div>
      <div className="mt-2 font-sans text-center">
        <h3 title={name} className="h-5 truncate text-xs font-semibold leading-5 text-ink md:text-[13px]">
          {name}
        </h3>
        <p className="mt-0.5 h-5 truncate text-xs leading-5 text-ink md:text-[13px]">₹{price}</p>
      </div>
    </article>
  );
}
