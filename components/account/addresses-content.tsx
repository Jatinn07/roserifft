"use client";

import { useState } from "react";
import { Check, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useOrderProfile, type DeliveryAddress } from "@/components/checkout/order-profile";
import AddressForm from "@/components/checkout/address-form";

export default function AddressesContent() {
  const { profile, addresses, saveAddress, removeAddress, saving } = useOrderProfile();
  const [editing, setEditing] = useState<DeliveryAddress | "new" | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  if (!profile) return null;

  async function act(action: () => Promise<void>, success: string) {
    if (saving) return;
    setError(""); setMessage("");
    try { await action(); setRemoving(null); setMessage(success); }
    catch (failure) { setError((failure as Error).message); }
  }

  return <>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-[38px] leading-tight tracking-[-0.025em] md:text-[48px]">Your addresses.</h1><p className="mt-3 text-xs leading-6 text-muted">Ready for wherever your next piece is headed.</p></div><button type="button" disabled={saving || Boolean(editing)} onClick={() => { setEditing("new"); setError(""); setMessage(""); }} className="inline-flex min-h-11 items-center gap-2 border border-line px-4 text-[10px] text-accent disabled:opacity-40"><Plus size={14} strokeWidth={1.3} />Add address</button></div>
    {message && <p role="status" className="mb-5 text-xs leading-6 text-muted">{message}</p>}
    {error && <p role="alert" className="mb-5 text-xs leading-6 text-accent">{error}</p>}
    {!addresses.length && !editing && <div className="border border-line bg-cream/50 px-6 py-12"><MapPin size={26} strokeWidth={1} className="mb-5 text-accent" /><h2 className="font-display text-3xl">A place for your next delivery.</h2><p className="mt-3 max-w-sm text-xs leading-6 text-muted">Add a delivery address to make your next checkout a little easier.</p></div>}
    {editing && <div className="mb-6"><AddressForm key={editing === "new" ? "new" : editing.id} profile={profile} pincode="" address={editing === "new" ? undefined : editing} onCancel={() => setEditing(null)} onSave={async (address) => { await saveAddress(address, editing === "new" ? undefined : editing.id); setEditing(null); setMessage("Your address has been saved."); }} /></div>}
    <div className="grid gap-4 xl:grid-cols-2">{addresses.map((address) => <article key={address.id} className="border border-line bg-cream/50 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><span className="text-[9px] uppercase tracking-wider text-accent">{address.label}</span>{address.isDefault && <span className="flex items-center gap-1.5 text-[9px] text-muted"><Check size={11} strokeWidth={1.3} />Default address</span>}</div>
      <p className="text-xs font-medium">{address.name}</p><p className="mt-2 text-xs leading-6 text-muted">{address.street}{address.apartment ? `, ${address.apartment}` : ""}<br />{address.city}, {address.state} – {address.pincode}<br />{address.phone}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 text-[10px] text-accent"><button type="button" disabled={saving || Boolean(editing)} onClick={() => { setEditing(address); setError(""); setMessage(""); }} className="flex min-h-10 items-center gap-2 disabled:opacity-40"><Pencil size={12} strokeWidth={1.3} />Edit</button><button type="button" disabled={saving || Boolean(editing)} onClick={() => setRemoving(address.id)} className="flex min-h-10 items-center gap-2 disabled:opacity-40"><Trash2 size={12} strokeWidth={1.3} />Remove</button>{!address.isDefault && <button type="button" disabled={saving || Boolean(editing)} onClick={() => act(() => saveAddress({ ...address, isDefault: true }, address.id), "Your default address has been updated.")} className="min-h-10 disabled:opacity-40">Make default</button>}</div>
      {removing === address.id && <div className="mt-3 border-t border-line pt-4"><p className="text-[10px] leading-5 text-muted">Remove this saved address? Existing orders keep their delivery details.</p><div className="mt-2 flex gap-5 text-[10px]"><button type="button" disabled={saving} onClick={() => act(() => removeAddress(address.id), "Your address has been removed.")} className="min-h-9 text-accent">{saving ? "Removing…" : "Yes, remove"}</button><button type="button" disabled={saving} onClick={() => setRemoving(null)} className="min-h-9 text-muted">Keep address</button></div></div>}
    </article>)}</div>
  </>;
}
