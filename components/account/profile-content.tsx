"use client";

import { useState, type FormEvent } from "react";
import { useUser } from "@clerk/nextjs";
import { Check } from "lucide-react";
import { useOrderProfile } from "@/components/checkout/order-profile";
import { authErrorMessage } from "@/lib/auth-helpers";
import { authInputClass, CodeField, useResendCooldown } from "@/components/auth/auth-fields";

export default function ProfileContent() {
  const { user } = useUser();
  const { profile, saveProfile, saving, refresh } = useOrderProfile();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verification, setVerification] = useState(false);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const cooldown = useResendCooldown();
  if (!profile) return null;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    setError(""); setMessage("");
    try { await saveProfile({ ...profile!, name: String(data.get("name") ?? ""), phone: String(data.get("phone") ?? "") }); setMessage("Your profile has been updated."); }
    catch (failure) { setError((failure as Error).message); }
  }

  async function sendEmailCode() {
    if (verifying || cooldown.seconds || !user?.primaryEmailAddress) return;
    setVerifying(true); setError("");
    try { await user.primaryEmailAddress.prepareVerification({ strategy: "email_code" }); setVerification(true); setCode(""); cooldown.restart(); }
    catch (failure) { setError(authErrorMessage(failure)); }
    finally { setVerifying(false); }
  }

  async function verifyEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (verifying || !user?.primaryEmailAddress) return;
    setVerifying(true); setError("");
    try {
      const email = await user.primaryEmailAddress.attemptVerification({ code });
      if (email.verification.status !== "verified") throw new Error("Please enter the latest verification code.");
      await user.reload(); await refresh(); setVerification(false); setMessage("Your email address is verified.");
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setVerifying(false); }
  }

  return (
    <>
      <h1 id="account-profile-heading" className="font-display text-[38px] leading-tight tracking-[-0.025em] md:text-[48px]">Your profile.</h1>
      <p className="mb-8 mt-3 text-xs leading-6 text-muted">Keep your name and contact details up to date.</p>
      <div className="max-w-lg">
        <section className="min-w-0" aria-labelledby="account-profile-heading">
          <form onSubmit={save} aria-busy={saving}>
            <fieldset disabled={saving} className="space-y-4">
              <label className="block text-[10px] text-muted">Full name<input key={`name-${profile.name}`} name="name" autoComplete="name" defaultValue={profile.name} required maxLength={200} className={authInputClass} /></label>
              <label className="block text-[10px] text-muted">Sign-in email<input type="email" value={profile.email} readOnly className={`${authInputClass} text-muted`} /></label>
              <p className="flex items-center gap-2 text-[10px] text-muted">{profile.isVerified ? <><Check size={12} strokeWidth={1.3} />Email verified</> : "Email verification pending"}</p>
              <label className="block text-[10px] text-muted">Mobile number<input key={`phone-${profile.phone}`} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" defaultValue={profile.phone} required pattern="[6-9][0-9]{9}" maxLength={10} title="Enter a 10-digit mobile number" className={authInputClass} /></label>
            </fieldset>
            <button type="submit" disabled={saving} className="mt-6 min-h-12 bg-wine px-7 text-[10px] uppercase tracking-wider text-cream disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button>
          </form>
          {!profile.isVerified && (verification ? <form onSubmit={verifyEmail} className="mt-6 space-y-3"><CodeField value={code} onChange={setCode} /><div className="flex flex-wrap items-center gap-4"><button type="submit" disabled={verifying} className="min-h-11 border border-line px-5 text-[10px] uppercase tracking-wider disabled:opacity-50">{verifying ? "Verifying…" : "Verify email"}</button><button type="button" disabled={verifying || cooldown.seconds > 0} onClick={sendEmailCode} className="min-h-10 text-[10px] text-accent underline decoration-line underline-offset-4 disabled:opacity-40">{cooldown.seconds ? `Resend in ${cooldown.seconds}s` : "Resend code"}</button></div></form> : <button type="button" disabled={verifying} onClick={sendEmailCode} className="mt-4 min-h-10 text-[10px] text-accent underline decoration-line underline-offset-4">{verifying ? "Sending code…" : "Verify your email address"}</button>)}
          {message && <p role="status" className="mt-4 text-xs leading-6 text-muted">{message}</p>}
          {error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{error}</p>}
        </section>
      </div>
    </>
  );
}
