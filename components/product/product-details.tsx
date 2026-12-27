"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Gift, Heart, MapPin, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/common/cart-provider";
import { useWishlist } from "@/components/common/use-wishlist";
import type { Product } from "./products";
import ProductSpecifications from "./product-specifications";
import { formatPrice, giftPackagingPrice } from "@/components/checkout/checkout-order";

export default function ProductDetails({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const { ids, setSaved, error } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [finish, setFinish] = useState(product.finishOptions[0].name);
  const [size, setSize] = useState(product.sizeOptions[0] ?? "Free size");
  const [message, setMessage] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const saved = ids.includes(product.slug);

  function toggleFavourite() {
    if (setSaved(product.slug, !saved)) {
      setMessage(saved ? "Removed from your wishlist." : "Saved to your wishlist.");
    }
  }

  function changeQuantity(amount: number) {
    setQuantity((current) => Math.min(10, Math.max(1, current + amount)));
    setMessage("");
  }

  function addToCart() {
    addItem({
      image: product.image,
      name: product.name,
      price: product.price,
      size: product.sizeOptions.length ? size : undefined,
      finish,
      giftWrap,
    }, quantity);
    setMessage(`${quantity} ${quantity === 1 ? "item" : "items"} in ${finish.toLowerCase()}${product.sizeOptions.length ? `, size ${size}` : ""} added to your cart.`);
  }

  return (
    <div className="order-2 min-w-0">
      <div className="mb-4 flex items-center gap-3 text-[9px] uppercase tracking-[0.16em] text-muted md:mb-5">
        <span aria-hidden="true" className="h-px w-8 shrink-0 bg-accent/50" />
        <Link href={`/collections?category=${product.category.toLowerCase()}`} className="hover:text-wine">{product.category}</Link>
        <span className="ml-auto">{product.sku}</span>
      </div>
      <h1 className="font-display text-[clamp(36px,3.8vw,56px)] leading-[1.12] tracking-[-0.025em]">
        {product.name}
      </h1>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-2xl font-medium tracking-tight"><span className="sr-only">Sale price: </span>₹{product.price}</p>
        <del className="text-sm text-muted"><span className="sr-only">Original price: </span>₹{product.compareAtPrice}</del>
      </div>
      <p className="mt-1 text-[10px] text-muted">INR / {product.unitLabel}</p>
      <p className="mt-5 text-[13px] leading-6 text-muted">{product.shortDescription}</p>

      <fieldset className="mt-6">
        <legend className="mb-3 text-[10px] font-medium uppercase tracking-[0.12em]">Finish</legend>
        <div className="grid grid-cols-3 gap-2">
          {product.finishOptions.map((option) => (
            <button
              key={option.name}
              type="button"
              aria-pressed={finish === option.name}
              onClick={() => { setFinish(option.name); setMessage(""); }}
              className={`flex min-h-12 flex-col items-center justify-center gap-2 border px-2 py-3 text-[10px] transition-colors sm:flex-row ${finish === option.name ? "border-accent bg-cream text-wine" : "border-line text-muted hover:border-accent/50"}`}
            >
              <span aria-hidden="true" style={{ backgroundColor: option.color }} className="size-3.5 shrink-0 rounded-full border border-ink/15" />
              {option.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-3 text-[10px] font-medium uppercase tracking-[0.12em]">{product.sizeLabel || "Size"}</legend>
        {product.sizeOptions.length ? (
          <>
            <div className="flex flex-wrap gap-2">
              {product.sizeOptions.map((option) => (
                <button key={option} type="button" aria-pressed={size === option} onClick={() => { setSize(option); setMessage(""); }} className={`flex size-11 items-center justify-center border text-xs transition-colors ${size === option ? "border-accent bg-cream text-wine" : "border-line text-muted hover:border-accent/50"}`}>
                  {option}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[10px] leading-5 text-muted">US 6: 16.5 mm · US 7: 17.3 mm · US 8: 18.2 mm inner diameter</p>
          </>
        ) : (
          <span className="inline-flex min-h-11 items-center border border-accent/40 bg-cream px-4 text-xs">Free size</span>
        )}
      </fieldset>

      <label className="mt-6 flex cursor-pointer items-center gap-3 text-xs text-ink">
        <input type="checkbox" checked={giftWrap} onChange={(event) => { setGiftWrap(event.target.checked); setMessage(""); }} className="size-4 accent-wine" />
        <Gift size={15} strokeWidth={1.3} className="shrink-0 text-accent" aria-hidden="true" />
        <span>Add gift packaging<span className="ml-2 text-[10px] text-muted">+{formatPrice(giftPackagingPrice)} / piece</span></span>
      </label>
      <form className="mt-6" onSubmit={(event) => {
        event.preventDefault();
        setDeliveryMessage(/^[1-9][0-9]{5}$/.test(pincode) ? `PIN code ${pincode} has a valid format. Contact Customer Care to confirm delivery availability and timing.` : "Enter a valid 6-digit PIN code.");
      }}>
        <label htmlFor="product-pincode" className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-muted"><MapPin size={12} strokeWidth={1.3} />Check delivery</label>
        <div className="flex border border-line focus-within:border-accent/60">
          <input id="product-pincode" inputMode="numeric" autoComplete="postal-code" value={pincode} onChange={(event) => { setPincode(event.target.value.replace(/\D/g, "").slice(0, 6)); setDeliveryMessage(""); }} placeholder="Enter PIN code" className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-xs outline-none placeholder:text-muted" />
          <button type="submit" className="min-h-11 px-4 text-[10px] uppercase tracking-[0.1em] text-accent">Check</button>
        </div>
        {deliveryMessage && <p role="status" className="mt-2 text-[10px] leading-5 text-muted">{deliveryMessage}</p>}
      </form>
      <div className="mt-6 flex items-center justify-between gap-3">
        <div role="group" aria-label="Quantity" className="flex h-12 flex-1 items-center justify-between border border-accent/25">
          <button type="button" disabled={quantity <= 1} onClick={() => changeQuantity(-1)} aria-label="Decrease quantity" className="flex h-full w-10 items-center justify-center disabled:cursor-not-allowed disabled:opacity-30">
            <Minus size={13} strokeWidth={1.4} />
          </button>
          <span aria-live="polite" aria-atomic="true" className="flex-1 text-center text-xs"><span className="sr-only">Quantity: </span>{quantity}</span>
          <button type="button" disabled={quantity >= 10} onClick={() => changeQuantity(1)} aria-label="Increase quantity" className="flex h-full w-10 items-center justify-center disabled:cursor-not-allowed disabled:opacity-30">
            <Plus size={13} strokeWidth={1.4} />
          </button>
        </div>
        <button type="button" onClick={toggleFavourite} aria-pressed={saved} aria-label={`${saved ? "Remove from" : "Save to"} wishlist`} className="flex size-12 items-center justify-center border border-accent/25 transition-colors hover:bg-cream">
          <Heart size={19} strokeWidth={1.2} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="button" onClick={addToCart} className="flex min-h-12 items-center justify-center gap-2 border border-wine px-3 text-[9px] uppercase tracking-[0.12em] text-wine transition-colors hover:bg-cream sm:text-[10px]">
          <ShoppingBag size={14} strokeWidth={1.3} />Add to cart
        </button>
        <button type="button" onClick={() => {
          const params = new URLSearchParams({ product: product.slug, finish, quantity: String(quantity) });
          if (product.sizeOptions.length) params.set("size", size);
          if (giftWrap) params.set("gift", "1");
          if (/^[1-9][0-9]{5}$/.test(pincode)) params.set("pin", pincode);
          router.push(`/checkout?${params}`);
        }} className="flex min-h-12 items-center justify-center gap-2 bg-wine px-3 text-[9px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent sm:text-[10px]">
          Buy now<ArrowRight size={14} strokeWidth={1.3} />
        </button>
      </div>
      <p role="status" className="mt-2 flex min-h-5 items-center gap-2 text-[10px] leading-5 text-accent">
        {(error || message) && <>{!error && <Check size={12} aria-hidden="true" className="shrink-0" />}{error || message}</>}
      </p>

      <ProductSpecifications product={product} size={size} />
    </div>
  );
}
