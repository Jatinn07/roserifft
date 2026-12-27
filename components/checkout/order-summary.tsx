"use client";

import Image from "next/image";
import Link from "next/link";
import { Gift, X } from "lucide-react";
import type { CartItem } from "@/components/common/cart-provider";
import { productImageSource, productSlug } from "@/components/product/products";
import { formatPrice, orderTotals } from "./checkout-order";

type Props = {
  items: CartItem[];
  showItems?: boolean;
  onQuantityChange?: (item: CartItem, quantity: number) => void;
  onRemove?: (item: CartItem) => void;
  children: React.ReactNode;
};

export default function OrderSummary({ items, showItems = true, onQuantityChange, onRemove, children }: Props) {
  const totals = orderTotals(items);
  const count = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <aside aria-labelledby="order-summary-heading" className="min-w-0 border border-line bg-cream p-5 lg:sticky lg:top-24 xl:p-7">
      <div className="mb-6 flex items-baseline justify-between gap-3"><h2 id="order-summary-heading" className="font-display text-[28px]">Order summary</h2><span className="text-[10px] text-muted">{count} {count === 1 ? "piece" : "pieces"}</span></div>
      {showItems && (
        <ul className="mb-7 space-y-6">
          {items.map((item) => (
            <li key={`${item.name}-${item.finish}-${item.size}-${item.giftWrap}`} className="flex gap-4">
              <Link href={`/products/${productSlug(item.name)}`} className="relative block size-20 shrink-0 overflow-hidden rounded-card"><Image src={productImageSource(item.image)} alt={item.name} fill sizes="80px" quality={90} className="object-cover" /></Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/products/${productSlug(item.name)}`} className="text-xs font-medium leading-5 hover:text-accent">{item.name}</Link>
                  {onRemove && <button type="button" onClick={() => onRemove(item)} aria-label={`Remove ${item.name}`} className="-mr-2 -mt-2 flex size-8 shrink-0 items-center justify-center text-muted hover:text-accent"><X size={13} strokeWidth={1.3} /></button>}
                </div>
                <p className="mt-1 text-[10px] leading-5 text-muted">{item.finish}{item.size ? ` · Size ${item.size}` : " · Free size"}</p>
                {item.giftWrap && <p className="mt-1 flex items-center gap-1.5 text-[10px] text-accent"><Gift size={11} strokeWidth={1.3} />Gift packaging</p>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  {onQuantityChange ? (
                    <label className="flex items-center gap-2 text-[10px] text-muted">Qty<select value={item.quantity} onChange={(event) => onQuantityChange(item, Number(event.target.value))} aria-label={`Quantity for ${item.name}`} className="min-h-8 border-b border-line bg-transparent pr-3 text-ink">{Array.from({ length: Math.max(10, item.quantity) }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                  ) : <span className="text-[10px] text-muted">Qty {item.quantity}</span>}
                  <span className="text-xs">{formatPrice(Number(item.price.replaceAll(",", "")) * item.quantity)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <dl className="space-y-3 border-t border-line pt-5 text-xs">
        <div className="flex justify-between gap-4"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        {totals.giftPackaging > 0 && <div className="flex justify-between gap-4"><dt className="text-muted">Gift packaging</dt><dd>{formatPrice(totals.giftPackaging)}</dd></div>}
        <div className="flex justify-between gap-4"><dt className="text-muted">Delivery</dt><dd className="text-accent">Complimentary</dd></div>
        <div className="flex justify-between gap-4 border-t border-line pt-4 text-sm font-medium"><dt>Total <span className="text-[9px] font-normal text-muted">INR</span></dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>
      {totals.savings > 0 && <p className="mt-3 text-[10px] text-accent">You save {formatPrice(totals.savings)} on this selection.</p>}
      <div className="mt-6">{children}</div>
      <Link href="/collections" className="mt-5 block text-center text-[10px] text-muted underline decoration-line underline-offset-4 hover:text-accent">Continue shopping</Link>
    </aside>
  );
}
