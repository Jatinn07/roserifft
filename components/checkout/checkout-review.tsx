"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { ArrowRight, CreditCard, MapPin, Package } from "lucide-react";
import { useOrderProfile } from "./order-profile";
import { useCheckoutOrder } from "./use-checkout-order";
import OrderSummary from "./order-summary";
import { apiRequest } from "@/lib/client-api";
import { products } from "@/components/product/products";
import type { CheckoutResult } from "@/lib/checkout-types";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";

export default function CheckoutReview() {
  const router = useRouter();
  const checkout = useCheckoutOrder();
  const { profile, selectedAddress } = useOrderProfile();
  const [payment, setPayment] = useState("online");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [pendingReference, setPendingReference] = useState("");
  const attempt = useRef<{ selection: string; key: string } | null>(null);
  const submitting = useRef(false);

  function finishOrder(result: CheckoutResult) {
    router.replace(`/checkout/success?${new URLSearchParams({ reference: result.reference })}`);
  }

  async function placeOrder() {
    if (!profile || !selectedAddress || !checkout.items.length || submitting.current) return;
    if (pendingReference) return router.push(`/checkout/success?${new URLSearchParams({ reference: pendingReference })}`);
    submitting.current = true;
    setBusy(true); setError("");
    try {
      const body = { addressId: selectedAddress.id, payment, items: checkout.items.map((item) => ({ slug: products.find((product) => product.name === item.name)?.slug, quantity: item.quantity, finish: item.finish, size: item.size, giftWrap: Boolean(item.giftWrap) })) };
      const selection = JSON.stringify({ ...body, address: selectedAddress, email: profile.email, prices: checkout.items.map((item) => item.price) });
      try { attempt.current ??= JSON.parse(sessionStorage.getItem("rose-rift-checkout-attempt") ?? "null"); } catch {}
      if (attempt.current?.selection !== selection) attempt.current = { selection, key: crypto.randomUUID() };
      try { sessionStorage.setItem("rose-rift-checkout-attempt", JSON.stringify(attempt.current)); } catch {}
      const result = await apiRequest<CheckoutResult>("/api/checkout/orders", { method: "POST", body: JSON.stringify({ ...body, checkoutKey: attempt.current.key }) });
      try { sessionStorage.setItem("rose-rift-order-selection", JSON.stringify({ reference: result.reference, direct: checkout.direct, items: checkout.items })); } catch {}
      if (result.confirmed || result.status === "cancelled" || result.paymentStatus !== "pending") return finishOrder(result);
      const confirmation = await openRazorpayCheckout(result);
      if (!confirmation) {
        setError("Payment was closed. You can try again when you’re ready.");
        return;
      }
      setPendingReference(result.reference);
      const verified = await apiRequest<CheckoutResult>("/api/checkout/verify", { method: "POST", body: JSON.stringify({ reference: result.reference, ...confirmation }) });
      finishOrder(verified);
    } catch (failure) { setError((failure as Error).message); }
    finally { submitting.current = false; setBusy(false); }
  }

  if (!profile || !selectedAddress || !checkout.items.length) {
    return (
      <section className="flex min-h-[460px] flex-col items-start justify-center">
        <MapPin size={26} strokeWidth={1.1} className="mb-6 text-accent" />
        <h1 className="font-display text-[40px] leading-tight md:text-[52px]">Choose an address first.</h1>
        <p className="mt-4 max-w-sm text-xs leading-6 text-muted">Add your profile details and select a delivery address before reviewing your order.</p>
        <Link href={checkout.addressHref} className="mt-7 inline-flex min-h-12 items-center gap-7 bg-wine px-6 text-[10px] uppercase tracking-wider text-cream">Choose delivery address<ArrowRight size={15} strokeWidth={1.3} /></Link>
      </section>
    );
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => setReady(true)} onError={() => setError("Secure payment couldn’t load. Refresh the page or choose pay on delivery.")} />
      <div className="mb-9 md:mb-12"><p className="mb-4 text-[9px] uppercase tracking-[0.18em] text-muted">01 · Address <span className="mx-3 text-line">/</span> 02 · Review & payment</p><h1 id="checkout-review-heading" className="scroll-mt-28 font-display text-[44px] leading-tight tracking-[-0.025em] md:text-[60px]">One last little detail.</h1></div>
      <div className="grid items-start gap-9 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 xl:gap-16">
        <div className="min-w-0 space-y-9">
          <section aria-labelledby="review-address">
            <div className="mb-5 flex items-center justify-between gap-4"><h2 id="review-address" className="flex items-center gap-3 font-display text-[28px]"><MapPin size={19} strokeWidth={1.2} />Deliver to</h2><Link href={checkout.addressHref} className="min-h-8 content-center text-[10px] text-accent underline decoration-line underline-offset-4">Change address</Link></div>
            <div className="border border-line bg-cream/50 p-5"><span className="mb-3 inline-block bg-blush px-2 py-1 text-[9px] uppercase tracking-wider text-accent">{selectedAddress.label}</span><p className="text-xs font-medium">{selectedAddress.name}</p><p className="mt-2 text-xs leading-6 text-muted">{selectedAddress.street}{selectedAddress.apartment ? `, ${selectedAddress.apartment}` : ""}<br />{selectedAddress.city}, {selectedAddress.state} – {selectedAddress.pincode}<br />{selectedAddress.phone}</p><p className="mt-3 break-words text-[10px] text-muted">Order contact: {profile.email}</p></div>
          </section>
          <fieldset disabled={busy || Boolean(pendingReference)}>
            <legend className="mb-5 font-display text-[28px]">Payment method</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[{ value: "online", label: "UPI / card / net banking", icon: CreditCard }, { value: "delivery", label: "Pay on delivery", icon: Package }].map(({ value, label, icon: Icon }) => (
                <label key={value} className={`flex min-h-14 cursor-pointer items-center gap-3 border px-4 py-3 text-xs ${payment === value ? "border-accent bg-cream" : "border-line"}`}><input type="radio" name="payment" value={value} checked={payment === value} onChange={() => setPayment(value)} className="size-3.5 accent-wine" /><Icon size={15} strokeWidth={1.2} className="shrink-0 text-accent" />{label}</label>
              ))}
            </div>
            <p className="mt-4 text-[10px] leading-5 text-muted">{payment === "online" ? "Pay securely with Razorpay using UPI, cards, netbanking or supported wallets." : "Pay when your order arrives at your delivery address."}</p>
          </fieldset>
        </div>
        <OrderSummary items={checkout.items} onQuantityChange={busy || pendingReference ? undefined : checkout.changeQuantity} onRemove={busy || pendingReference ? undefined : checkout.removeItem}>
          {error && <p role="alert" className="mb-4 text-xs leading-6 text-accent">{error} {!profile.isVerified && <Link href="/account/profile" className="underline underline-offset-4">Open your profile</Link>}</p>}
          <button type="button" disabled={busy || (payment === "online" && !ready && !pendingReference)} onClick={placeOrder} className="flex min-h-12 w-full items-center justify-center gap-5 bg-wine px-4 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent disabled:opacity-50">{busy ? "Processing your order…" : pendingReference ? "Check payment status" : payment === "delivery" ? "Place order" : ready ? "Pay securely" : "Loading secure payment…"}<ArrowRight size={15} strokeWidth={1.3} /></button>
          <p className="mt-3 text-center text-[9px] leading-5 text-muted">{payment === "online" ? "Transactions secured by Razorpay." : "Payment is due on delivery."}</p>
          <p className="mt-3 text-center text-[9px] leading-5 text-muted">By placing your order, you agree to our <Link href="/terms-and-conditions" className="underline decoration-line underline-offset-4">Terms & Conditions</Link>. Please read our <Link href="/privacy-policy" className="underline decoration-line underline-offset-4">Privacy Policy</Link> and <Link href="/returns-policy" className="underline decoration-line underline-offset-4">Returns Policy</Link>.</p>
        </OrderSummary>
      </div>
    </>
  );
}
