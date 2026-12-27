"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignUp, useUser } from "@clerk/nextjs";
import { authErrorMessage, checkAuthResult, safeAuthRedirect } from "@/lib/auth-helpers";
import { authInputClass, AuthSubmit, CodeField, PasswordField, useResendCooldown } from "./auth-fields";
import GoogleButton from "./google-button";

export default function SignUpForm() {
  const { signUp, fetchStatus } = useSignUp();
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const params = useSearchParams();
  const destination = safeAuthRedirect(params.get("redirect"));
  const completionUrl = `/complete-profile?${new URLSearchParams({ redirect: destination })}`;
  const [step, setStep] = useState<"details" | "password" | "profile" | "email" | "phone">(params.get("continue") === "1" ? "profile" : "details");
  const [name, setName] = useState([signUp?.firstName, signUp?.lastName].filter(Boolean).join(" "));
  const [email, setEmail] = useState(signUp?.emailAddress ?? "");
  const [mobile, setMobile] = useState(typeof signUp?.unsafeMetadata?.mobileNumber === "string" ? signUp.unsafeMetadata.mobileNumber.replace(/\D/g, "").slice(-10) : "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState(signUp?.username ?? "");
  const cooldown = useResendCooldown();
  const pending = busy || fetchStatus === "fetching" || !signUp || !isLoaded;

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace(completionUrl);
  }, [isLoaded, isSignedIn, router, completionUrl]);

  async function advance() {
    if (!signUp) return;
    if (signUp.status === "complete") {
      checkAuthResult(await signUp.finalize({ navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) { setError("Your account needs an additional security step before you can continue."); return; }
        const url = decorateUrl(completionUrl);
        if (url.startsWith("http")) window.location.assign(url);
        else router.replace(url);
      } }));
    } else if (signUp.missingFields.some((field) => ["username", "first_name", "last_name", "password", "email_address"].includes(field))) {
      setStep("profile");
    } else if (signUp.unverifiedFields.includes("email_address")) {
      checkAuthResult(await signUp.verifications.sendEmailCode());
      setCode(""); setStep("email"); cooldown.restart();
    } else if (signUp.unverifiedFields.includes("phone_number")) {
      checkAuthResult(await signUp.verifications.sendPhoneCode());
      setCode(""); setStep("phone"); cooldown.restart();
    } else {
      setError("Your account needs additional profile information. Please check the details above and try again.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signUp || pending) return;
    setError(""); setBusy(true);
    try {
      if (step === "details") {
        if (!name.trim() || !/^[6-9][0-9]{9}$/.test(mobile)) throw new Error("Enter your name and a valid 10-digit mobile number.");
        setStep("password");
        return;
      }
      if (step === "password" || step === "profile") {
        const needsPassword = step === "password" || signUp.missingFields.includes("password");
        if (!name.trim() || !/^[6-9][0-9]{9}$/.test(mobile)) throw new Error("Enter your name and a valid 10-digit mobile number.");
        if (needsPassword && password.length < 8) throw new Error("Use at least 8 characters for your password.");
        if (needsPassword && password !== confirmation) throw new Error("Your passwords do not match.");
        const phone = `+91${mobile}`;
        if (step === "password") checkAuthResult(await signUp.password({ emailAddress: email.trim(), password, username: username.trim() || undefined, unsafeMetadata: { fullName: name.trim(), mobileNumber: phone } }));
        const allowed = new Set([...signUp.requiredFields, ...signUp.optionalFields]);
        const parts = name.trim().split(/\s+/);
        const update: Parameters<typeof signUp.update>[0] = { unsafeMetadata: { ...signUp.unsafeMetadata, fullName: name.trim(), mobileNumber: phone } };
        if (allowed.has("first_name")) update.firstName = parts[0];
        if (allowed.has("last_name") && parts.length > 1) update.lastName = parts.slice(1).join(" ");
        if (allowed.has("phone_number")) update.phoneNumber = phone;
        if (allowed.has("username") && username.trim()) update.username = username.trim();
        if (step === "profile" && signUp.missingFields.includes("email_address")) update.emailAddress = email.trim();
        if (step === "profile" && needsPassword) update.password = password;
        if (signUp.requiredFields.includes("last_name") && parts.length < 2) throw new Error("Please enter your first and last name.");
        checkAuthResult(await signUp.update(update));
      } else if (step === "email") {
        checkAuthResult(await signUp.verifications.verifyEmailCode({ code }));
      } else {
        checkAuthResult(await signUp.verifications.verifyPhoneCode({ code }));
      }
      await advance();
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  async function resend() {
    if (!signUp || pending || cooldown.seconds) return;
    setError(""); setBusy(true);
    try {
      checkAuthResult(await (step === "phone" ? signUp.verifications.sendPhoneCode() : signUp.verifications.sendEmailCode()));
      cooldown.restart();
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  if (isSignedIn) return <p role="status" className="text-xs text-muted">Taking you back to your selection…</p>;

  return (
    <>
      {step === "details" && <GoogleButton destination={destination} disabled={pending} onPendingChange={setBusy} />}
      {step === "password" && <div className="mb-3 flex items-center justify-between text-[10px] text-muted"><span>02 / Secure your profile</span><button type="button" disabled={pending} onClick={() => { setStep("details"); setError(""); }} className="min-h-8 text-accent">Back to details</button></div>}
      <form onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending} data-auth-grid={step === "details" || step === "password" || step === "profile" ? true : undefined} className="space-y-4">
          {step === "details" || step === "password" || step === "profile" ? (
            <>
              {step === "profile" && <p className="text-xs leading-6 text-muted">Just a few details to complete your profile.</p>}
              {step !== "password" && <label className="block text-[10px] text-muted">Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} className={authInputClass} /></label>}
              {(step === "details" || (step === "profile" && signUp?.missingFields.includes("email_address"))) && <label className="block text-[10px] text-muted">Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} className={authInputClass} /></label>}
              {step !== "details" && signUp?.requiredFields.includes("username") && <label className="block text-[10px] text-muted">Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required minLength={4} maxLength={64} pattern="[a-zA-Z0-9_-]+" title="Use letters, numbers, underscores or hyphens" className={authInputClass} /></label>}
              {step !== "password" && <label className="block text-[10px] text-muted">Mobile number<span className="mt-2 flex border border-line focus-within:border-accent"><span className="flex min-h-12 items-center border-r border-line px-3 text-xs text-ink">+91</span><input type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))} required pattern="[6-9][0-9]{9}" maxLength={10} title="Enter a 10-digit Indian mobile number" placeholder="10-digit mobile number" className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-xs text-ink outline-none placeholder:text-muted/60" /></span></label>}
              {(step === "password" || (step === "profile" && signUp?.missingFields.includes("password"))) && <><div><PasswordField value={password} onChange={setPassword} autoComplete="new-password" /><p className="mt-1 text-[9px] text-muted">At least 8 characters.</p></div><PasswordField value={confirmation} onChange={setConfirmation} label="Confirm password" autoComplete="new-password" /></>}
            </>
          ) : (
            <>
              <div><h2 className="mb-2 font-display text-[28px]">{step === "phone" ? "Verify your mobile." : "Check your inbox."}</h2><p className="text-xs leading-6 text-muted">Enter the code sent to {step === "phone" ? `+91 ${mobile}` : email} to finish setting up your profile.</p></div>
              <CodeField value={code} onChange={setCode} />
            </>
          )}
        </fieldset>
        <div id="clerk-captcha" data-cl-size="flexible" />
        {error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{error}</p>}
        {!isLoaded && <p role="status" className="mt-4 text-[10px] text-muted">Preparing secure sign-up…</p>}
        <AuthSubmit pending={pending}>{step === "details" ? "Continue" : step === "password" ? "Create profile" : step === "profile" ? "Save & continue" : "Verify & continue"}</AuthSubmit>
      </form>
      {(step === "email" || step === "phone") && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[10px] text-muted"><button type="button" disabled={pending || cooldown.seconds > 0} onClick={resend} className="min-h-9 underline decoration-line underline-offset-4 disabled:opacity-40">{cooldown.seconds ? `Resend in ${cooldown.seconds}s` : "Resend code"}</button><button type="button" disabled={pending} onClick={async () => { await signUp?.reset(); setStep("details"); setCode(""); setPassword(""); setConfirmation(""); setError(""); }} className="min-h-9">Change details</button></div>}
      <p className="mt-6 text-center text-[11px] text-muted">Already have a profile? <Link href={`/sign-in?${new URLSearchParams({ redirect: destination })}`} className="text-accent underline decoration-line underline-offset-4">Sign in</Link></p>
    </>
  );
}
