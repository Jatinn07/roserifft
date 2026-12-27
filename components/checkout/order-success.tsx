"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
import type { CheckoutResult } from "@/lib/checkout-types";
import { useCart, type CartItem } from "@/components/common/cart-provider";
import { formatPrice } from "./checkout-order";

export default function OrderSuccess() {
  const params = useSearchParams();
  const reference = params.get("reference");
  const cart = useCart();
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ reference: string; retry: number; order?: CheckoutResult; error?: string } | null>(null);
  const valid = Boolean(reference && /^RR-[A-F0-9]{16}$/.test(reference));
  const loading = valid && (result?.reference !== reference || result?.retry !== retry);
  const order = result?.reference === reference ? result.order : undefined;
  const complete = order?.confirmed;

  const clearPurchasedItems = useEffectEvent((confirmed: CheckoutResult) => {
    if (!confirmed.confirmed) return;
    try {
      const selection = JSON.parse(sessionStorage.getItem("rose-rift-order-selection") ?? "null");
      if (selection?.reference !== confirmed.reference) return;
      if (!selection.direct && Array.isArray(selection.items)) {
        cart.items.forEach((item) => {
          const purchased = (selection.items as CartItem[]).filter((paid) => paid.name === item.name && paid.finish === item.finish && paid.size === item.size && Boolean(paid.giftWrap) === Boolean(item.giftWrap)).reduce((sum, paid) => sum + paid.quantity, 0);
          if (!purchased) return;
          if (item.quantity > purchased) cart.updateQuantity(item, item.quantity - purchased);
          else cart.removeItem(item);
        });
      }
      sessionStorage.removeItem("rose-rift-order-selection");
      sessionStorage.removeItem("rose-rift-checkout-attempt");
    } catch {}
  });

  useEffect(() => {
    if (!valid) return;
    let active = true;
    apiRequest<CheckoutResult>(`/api/checkout/orders?${new URLSearchParams({ reference })}`).then((saved) => {
      if (!active) return;
      clearPurchasedItems(saved);
      setResult({ reference, retry, order: saved });
    }).catch((error: Error) => {
      if (active) setResult({ reference, retry, error: error.message });
    });
    return () => { active = false; };
  }, [reference, retry, valid]);

  if (loading) return <p role="status" className="py-20 text-xs text-muted">Checking your order…</p>;

  const message = !order ? result?.error ? "We couldn’t load your order status. If money was debited, check again before making another payment." : "Complete checkout to see your confirmation here."
    : order.status === "cancelled" ? "This order has been cancelled. Contact us if you need help with a payment."
    : order.paymentStatus === "refunded" ? "Your payment has been refunded."
    : order.paymentStatus === "partially_refunded" ? "Part of your payment has been refunded."
    : complete ? order.paymentMethod === "delivery" ? "Your order has been placed. Payment is due on delivery." : "Your payment is confirmed and your order has been placed."
    : "Your payment has not been confirmed yet. If money was debited, check the status again before making another payment.";

  return (
    <section className="mx-auto max-w-md py-12 text-center">
      {complete && <div className="mx-auto mb-7 flex size-14 items-center justify-center rounded-full border border-accent/25 text-accent"><Check size={25} strokeWidth={1.2} /></div>}
      <p className="mb-4 text-[9px] uppercase tracking-[0.18em] text-muted">{complete ? "Order confirmed" : order ? "Order status" : "Your Rose Rift selection"}</p>
      <h1 className="font-display text-[44px] leading-tight md:text-[56px]">{complete ? "Thank you." : order ? "Your order." : result?.error ? "Let’s check that again." : "A little something is missing."}</h1>
      <p className="mt-4 text-xs leading-6 text-muted">{message}</p>
      {result?.error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{result.error}</p>}
      {order && <p className="mt-5 text-[10px] tracking-wider text-accent">{order.reference}<span className="mt-2 block">{formatPrice(Number(order.total))}</span></p>}
      {order && (order.paymentMethod === "delivery" || order.paymentStatus !== "pending") && <Link href={`/account/orders/${order.reference}`} prefetch={false} className="mt-5 inline-flex min-h-10 items-center gap-3 text-[10px] text-accent underline decoration-line underline-offset-4">View order details<ArrowRight size={13} strokeWidth={1.2} /></Link>}
      {valid && (!complete || result?.error) && <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-6 min-h-10 border border-line px-5 text-[10px] uppercase tracking-wider">Check status again</button>}
      <Link href="/collections" className="mt-8 inline-flex min-h-12 items-center justify-center gap-6 bg-wine px-7 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent">Continue shopping<ArrowRight size={14} strokeWidth={1.3} /></Link>
    </section>
  );
}
