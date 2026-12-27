"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, MapPin, Plus, ShoppingBag, UserRound } from "lucide-react";
import { useOrderProfile } from "./order-profile";
import { useCheckoutOrder } from "./use-checkout-order";
import OrderSummary from "./order-summary";
import AddressForm from "./address-form";

const fieldClass = "mt-2 min-h-12 w-full rounded-none border border-line bg-transparent px-3 py-3 text-xs text-ink outline-none transition-colors placeholder:text-muted/65 focus:border-accent";

export default function CheckoutContent() {
  const router = useRouter();
  const order = useCheckoutOrder();
  const { profile, addresses, selectedAddress, saveProfile, saveAddress, selectAddress, saving } = useOrderProfile();
  const [editingProfile, setEditingProfile] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);
  const [error, setError] = useState("");

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (saving || !form.reportValidity()) return;
    const data = new FormData(form);
    setError("");
    try {
      await saveProfile({ name: String(data.get("name")).trim(), email: profile?.email ?? "", phone: String(data.get("phone")).trim() });
      setEditingProfile(false);
    } catch (failure) { setError((failure as Error).message); }
  }

  if (!order.items.length) {
    return (
      <section className="flex min-h-[460px] flex-col items-center justify-center text-center">
        <ShoppingBag size={30} strokeWidth={1} className="mb-6 text-accent" aria-hidden="true" />
        <h1 className="font-display text-[40px] leading-tight md:text-[52px]">A little something is missing.</h1>
        <p className="mt-4 max-w-sm text-xs leading-6 text-muted">Choose a piece from the collection before selecting your delivery address.</p>
        <Link href="/collections" className="mt-7 inline-flex min-h-12 items-center gap-7 bg-wine px-6 text-[10px] uppercase tracking-wider text-cream">Explore the collection<ArrowRight size={15} strokeWidth={1.3} /></Link>
      </section>
    );
  }

  return (
    <>
      <div className="mb-9 md:mb-12">
        <p className="mb-4 text-[9px] uppercase tracking-[0.18em] text-muted">01 · Address <span className="mx-3 text-line">/</span> 02 · Review & payment</p>
        <h1 className="font-display text-[44px] leading-tight tracking-[-0.025em] md:text-[60px]">Where shall we send it?</h1>
      </div>
      <div className="grid items-start gap-9 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 xl:gap-16">
        <div className="min-w-0">
          {!profile || !profile.name || !/^[0-9]{10}$/.test(profile.phone) || editingProfile ? (
            <section aria-labelledby="profile-heading">
              <h2 id="profile-heading" className="mb-3 flex items-center gap-3 font-display text-[28px]"><UserRound size={19} strokeWidth={1.2} />Your order profile</h2>
              <p className="mb-6 max-w-lg text-xs leading-6 text-muted">Keep your contact details up to date before choosing a delivery address.</p>
              <form onSubmit={createProfile} aria-busy={saving} className="grid gap-4 sm:grid-cols-2">
                <label className="text-[10px] text-muted sm:col-span-2">Full name<input name="name" autoComplete="name" defaultValue={profile?.name} required maxLength={100} className={fieldClass} /></label>
                <label className="text-[10px] text-muted">Sign-in email<input name="email" type="email" value={profile?.email ?? ""} readOnly className={`${fieldClass} text-muted`} /></label>
                <label className="text-[10px] text-muted">Mobile number<input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" defaultValue={profile?.phone} required pattern="[6-9][0-9]{9}" maxLength={10} title="Enter a 10-digit mobile number" className={fieldClass} /></label>
                {error && <p role="alert" className="text-xs text-accent sm:col-span-2">{error}</p>}
                <div className="mt-2 flex items-center gap-4 sm:col-span-2"><button type="submit" disabled={saving} className="min-h-12 bg-wine px-6 text-[10px] uppercase tracking-wider text-cream disabled:opacity-50">{saving ? "Saving…" : "Save profile & continue"}</button>{profile && <button type="button" disabled={saving} onClick={() => setEditingProfile(false)} className="min-h-11 text-[10px] text-muted underline decoration-line underline-offset-4">Cancel</button>}</div>
              </form>
            </section>
          ) : (
            <>
              <div className="mb-8 flex items-start justify-between gap-4 border border-line bg-cream/50 p-5">
                <div className="flex min-w-0 items-start gap-3"><UserRound size={17} strokeWidth={1.2} className="mt-0.5 shrink-0 text-accent" /><div><p className="text-xs font-medium">{profile.name}</p><p className="mt-1 break-words text-[10px] leading-5 text-muted">{profile.email}<br />{profile.phone}</p></div></div>
                <button type="button" onClick={() => setEditingProfile(true)} className="min-h-8 shrink-0 text-[10px] text-accent underline decoration-line underline-offset-4">Edit</button>
              </div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-3 font-display text-[28px]"><MapPin size={19} strokeWidth={1.2} />Delivery address</h2>{addresses.length > 0 && !addingAddress && <button type="button" onClick={() => setAddingAddress(true)} className="flex min-h-10 items-center gap-2 text-[10px] text-accent"><Plus size={14} strokeWidth={1.3} />Add a new address</button>}</div>
              <div role="radiogroup" aria-label="Choose delivery address" className="space-y-3">
                {addresses.map((address) => (
                  <label key={address.id} className={`flex cursor-pointer items-start gap-3 border p-5 transition-colors ${selectedAddress?.id === address.id ? "border-accent bg-cream" : "border-line hover:border-accent/50"}`}>
                    <input type="radio" name="delivery-address" value={address.id} checked={selectedAddress?.id === address.id} onChange={() => selectAddress(address.id)} className="mt-1 size-3.5 shrink-0 accent-wine" />
                    <span className="min-w-0 flex-1"><span className="mb-2 flex items-center gap-3"><span className="bg-blush px-2 py-1 text-[9px] uppercase tracking-wider text-accent">{address.label}</span>{address.isDefault && <span className="text-[9px] text-muted">Default address</span>}</span><span className="block text-xs font-medium">{address.name}</span><span className="mt-2 block text-xs leading-6 text-muted">{address.street}{address.apartment ? `, ${address.apartment}` : ""}<br />{address.city}, {address.state} – {address.pincode}<br />{address.phone}</span></span>
                    {selectedAddress?.id === address.id && <Check size={15} strokeWidth={1.3} className="mt-1 shrink-0 text-accent" />}
                  </label>
                ))}
              </div>
              {(addingAddress || !addresses.length) && <AddressForm profile={profile} pincode={order.pincode} onSave={async (address) => { await saveAddress(address); setAddingAddress(false); }} onCancel={addresses.length ? () => setAddingAddress(false) : undefined} />}
            </>
          )}
        </div>
        <OrderSummary items={order.items} onQuantityChange={order.changeQuantity} onRemove={order.removeItem}>
          <button type="button" disabled={!profile?.name || !/^[6-9][0-9]{9}$/.test(profile?.phone ?? "") || !selectedAddress || editingProfile || addingAddress || saving} onClick={() => router.push(order.reviewHref)} className="flex min-h-12 w-full items-center justify-center gap-5 bg-wine px-4 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40">Proceed to review<ArrowRight size={15} strokeWidth={1.3} /></button>
          <p className="mt-3 text-center text-[10px] leading-5 text-muted">{selectedAddress ? "Review your selection and choose a payment method next." : "Save your profile and choose an address to continue."}</p>
        </OrderSummary>
      </div>
    </>
  );
}
