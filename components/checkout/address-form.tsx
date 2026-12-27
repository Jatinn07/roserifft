"use client";

import { useState, type FormEvent } from "react";
import type { DeliveryAddress, OrderProfile } from "./order-profile";

const fieldClass = "mt-2 min-h-12 w-full rounded-none border border-line bg-transparent px-3 py-3 text-xs text-ink outline-none transition-colors placeholder:text-muted/65 focus:border-accent";
const labelClass = "block text-[10px] text-muted";

type Props = {
  profile: OrderProfile;
  pincode: string;
  address?: DeliveryAddress;
  onSave: (address: Omit<DeliveryAddress, "id">) => Promise<void>;
  onCancel?: () => void;
};

export default function AddressForm({ profile, pincode, address, onSave, onCancel }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (busy || !form.reportValidity()) return;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    setBusy(true); setError("");
    try { await onSave({ label: value("label"), name: value("name"), phone: value("phone"), street: value("street"), apartment: value("apartment"), city: value("city"), state: value("state"), pincode: value("pincode"), countryCode: "IN", isDefault: data.get("isDefault") === "on" }); }
    catch (failure) { setError((failure as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} aria-busy={busy} className="mt-6 border border-line p-5 sm:p-6">
      <h3 className="mb-5 font-display text-[26px]">{address ? "Edit delivery address" : "Add a delivery address"}</h3>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>Recipient name<input name="name" autoComplete="shipping name" defaultValue={address?.name ?? profile.name} required maxLength={100} className={fieldClass} /></label>
        <label className={labelClass}>Mobile number<input name="phone" type="tel" autoComplete="shipping tel-national" defaultValue={address?.phone ?? profile.phone} required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} title="Enter a 10-digit mobile number" className={fieldClass} /></label>
        <label className={`${labelClass} sm:col-span-2`}>Street address<input name="street" autoComplete="shipping address-line1" defaultValue={address?.street} required maxLength={200} placeholder="House number and street" className={fieldClass} /></label>
        <label className={`${labelClass} sm:col-span-2`}>Apartment, suite, etc. <span className="text-muted/65">(optional)</span><input name="apartment" autoComplete="shipping address-line2" defaultValue={address?.apartment} maxLength={120} className={fieldClass} /></label>
        <label className={labelClass}>City<input name="city" autoComplete="shipping address-level2" defaultValue={address?.city} required maxLength={100} className={fieldClass} /></label>
        <label className={labelClass}>State / territory<input name="state" autoComplete="shipping address-level1" defaultValue={address?.state} required maxLength={100} className={fieldClass} /></label>
        <label className={labelClass}>PIN code<input name="pincode" autoComplete="shipping postal-code" inputMode="numeric" defaultValue={address?.pincode ?? pincode} required pattern="[1-9][0-9]{5}" maxLength={6} title="Enter a 6-digit Indian PIN code" className={fieldClass} /></label>
        <label className={labelClass}>Save address as<select name="label" defaultValue={address?.label ?? "Home"} className={fieldClass}><option>Home</option><option>Work</option><option>Other</option></select></label>
        <label className="flex min-h-9 items-center gap-3 text-xs text-muted sm:col-span-2"><input type="checkbox" name="isDefault" defaultChecked={address?.isDefault} className="size-3.5 accent-wine" />Use as my default address</label>
      </fieldset>
      <p className="mt-4 text-[10px] text-muted">Country: India · The same address will be used for billing.</p>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="min-h-11 bg-wine px-6 text-[10px] uppercase tracking-wider text-cream transition-colors hover:bg-accent disabled:opacity-50">{busy ? "Saving…" : "Save address"}</button>
        {onCancel && <button type="button" disabled={busy} onClick={onCancel} className="min-h-11 text-[10px] text-muted underline decoration-line underline-offset-4">Cancel</button>}
      </div>
      {error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{error}</p>}
    </form>
  );
}
