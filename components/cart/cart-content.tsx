"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/common/cart-provider";
import { productImageSource, products, productSlug } from "@/components/product/products";
import OrderSummary from "@/components/checkout/order-summary";
import { formatPrice, giftPackagingPrice } from "@/components/checkout/checkout-order";

export default function CartContent() {
  const { items, updateQuantity, removeItem } = useCart();
  const count = items.reduce((total, item) => total + item.quantity, 0);

  if (!items.length) {
    return (
      <section className="flex min-h-[460px] flex-col items-center justify-center text-center">
        <ShoppingBag size={30} strokeWidth={1} className="mb-6 text-accent" aria-hidden="true" />
        <h1 className="font-display text-[40px] leading-tight md:text-[52px]">Your next favourite is waiting.</h1>
        <p className="mt-4 max-w-sm text-xs leading-6 text-muted">Your bag is empty. Find a piece you love and make it a little more yours.</p>
        <Link href="/collections" className="mt-7 inline-flex min-h-12 items-center gap-7 bg-wine px-6 text-[10px] uppercase tracking-wider text-cream transition-colors hover:bg-accent">Explore the collection<ArrowRight size={15} strokeWidth={1.3} /></Link>
      </section>
    );
  }

  return (
    <>
      <div className="mb-9 flex flex-wrap items-end justify-between gap-4 md:mb-12">
        <div><p className="mb-4 text-[9px] uppercase tracking-[0.18em] text-muted">A little closer to yours</p><h1 className="font-display text-[44px] leading-tight md:text-[60px]">Your shopping bag.</h1></div>
        <p role="status" aria-live="polite" className="pb-2 text-[11px] text-muted">{count} {count === 1 ? "piece" : "pieces"}</p>
      </div>
      <div className="grid items-start gap-9 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12 xl:gap-16">
        <ul className="min-w-0 border-t border-line">
          {items.map((item) => {
            const product = products.find((product) => product.name === item.name);
            return (
              <li key={`${item.name}-${item.finish}-${item.size}-${item.giftWrap}`} className="flex gap-4 border-b border-line py-6 sm:gap-6">
                <Link href={`/products/${productSlug(item.name)}`} className="relative block size-24 shrink-0 overflow-hidden rounded-card sm:size-36"><Image src={productImageSource(item.image)} alt={item.name} fill quality={90} sizes="144px" className="object-cover" /></Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/products/${productSlug(item.name)}`} className="text-xs font-medium leading-5 hover:text-accent sm:text-sm">{item.name}</Link>
                    <button type="button" onClick={() => removeItem(item)} aria-label={`Remove ${item.name}`} className="-mr-2 -mt-2 flex size-8 shrink-0 items-center justify-center text-muted hover:text-accent"><X size={14} strokeWidth={1.3} /></button>
                  </div>
                  <p className="mt-2 text-[10px] leading-5 text-muted">{item.finish}{item.size ? ` · Size ${item.size}` : " · Free size"}</p>
                  {item.giftWrap && <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] leading-5 text-accent"><Gift size={12} strokeWidth={1.3} />Gift packaging · {formatPrice(giftPackagingPrice)} / piece</p>}
                  <div className="mt-3 flex flex-wrap items-baseline gap-2 text-xs"><span>{formatPrice(Number(item.price.replaceAll(",", "")))}</span>{product && <del className="text-[10px] text-muted">₹{product.compareAtPrice}</del>}</div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div role="group" aria-label={`Quantity for ${item.name}`} className="flex h-10 items-center border border-accent/20">
                      <button type="button" onClick={() => updateQuantity(item, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`Decrease ${item.name} quantity`} className="flex h-full w-9 items-center justify-center disabled:cursor-default disabled:opacity-30"><Minus size={12} strokeWidth={1.3} /></button>
                      <span className="w-6 text-center text-xs">{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`} className="flex h-full w-9 items-center justify-center"><Plus size={12} strokeWidth={1.3} /></button>
                    </div>
                    <span className="text-xs font-medium">{formatPrice(Number(item.price.replaceAll(",", "")) * item.quantity)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <OrderSummary items={items} showItems={false}>
          <Link href="/checkout" className="flex min-h-12 w-full items-center justify-center gap-5 bg-wine px-4 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent">Choose delivery address<ArrowRight size={15} strokeWidth={1.3} /></Link>
          <p className="mt-3 text-center text-[10px] leading-5 text-muted">Your profile, delivery address, and payment choice come next.</p>
        </OrderSummary>
      </div>
    </>
  );
}
