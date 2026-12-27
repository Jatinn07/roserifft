"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { authErrorMessage, safeAuthRedirect } from "@/lib/auth-helpers";
import { authInputClass, AuthSubmit } from "./auth-fields";
import { useOrderProfile } from "@/components/checkout/order-profile";

export default function CompleteProfileForm() {
  const { isLoaded, isSignedIn } = useUser();
  const { profile, saveProfile } = useOrderProfile();
  const router = useRouter();
  const params = useSearchParams();
  const destination = safeAuthRedirect(params.get("redirect"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mobile = profile?.phone ?? "";
  const name = profile?.name ?? "";
  const complete = Boolean(name.trim() && /^[6-9][0-9]{9}$/.test(mobile));

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) router.replace(`/sign-in?${new URLSearchParams({ redirect: destination })}`);
    else if (complete) router.replace(destination);
  }, [isLoaded, isSignedIn, complete, destination, router]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || busy) return;
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("name") ?? "").trim();
    const phone = String(data.get("mobile") ?? "").trim();
    if (!fullName || !/^[6-9][0-9]{9}$/.test(phone)) { setError("Enter your name and a valid 10-digit mobile number."); return; }
    setBusy(true); setError("");
    try {
      await saveProfile({ ...profile, name: fullName, phone });
      router.replace(destination);
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  if (!isLoaded || !isSignedIn || complete) return <p role="status" className="text-xs text-muted">Taking you to your selection…</p>;

  return (
    <form onSubmit={save} aria-busy={busy}>
      <h2 className="font-display text-[28px]">One little introduction.</h2>
      <p className="mb-6 mt-3 text-xs leading-6 text-muted">Add your name and mobile number to finish your Rose Rift profile.</p>
      <fieldset disabled={busy} className="space-y-4">
        <label className="block text-[10px] text-muted">Full name<input name="name" autoComplete="name" defaultValue={name} required maxLength={100} className={authInputClass} /></label>
        <label className="block text-[10px] text-muted">Mobile number<span className="mt-2 flex border border-line focus-within:border-accent"><span className="flex min-h-12 items-center border-r border-line px-3 text-xs">+91</span><input name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" defaultValue={mobile.replace(/\D/g, "").slice(-10)} required pattern="[6-9][0-9]{9}" maxLength={10} title="Enter a 10-digit Indian mobile number" className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-xs outline-none" /></span></label>
      </fieldset>
      {error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{error}</p>}
      <AuthSubmit pending={busy}>Save & continue</AuthSubmit>
    </form>
  );
}
