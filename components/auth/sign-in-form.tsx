"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignIn, useUser } from "@clerk/nextjs";
import { authErrorMessage, checkAuthResult, safeAuthRedirect } from "@/lib/auth-helpers";
import { authInputClass, AuthSubmit, CodeField, PasswordField, useResendCooldown } from "./auth-fields";
import GoogleButton from "./google-button";

type Step = "credentials" | "resume" | "email" | "phone" | "totp" | "backup" | "reset-request" | "reset-code" | "reset-password";

export default function SignInForm() {
  const { signIn, fetchStatus } = useSignIn();
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const params = useSearchParams();
  const destination = safeAuthRedirect(params.get("redirect"));
  const completionUrl = `/complete-profile?${new URLSearchParams({ redirect: destination })}`;
  const [step, setStep] = useState<Step>(params.get("continue") === "1" ? "resume" : "credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const cooldown = useResendCooldown();
  const pending = busy || fetchStatus === "fetching" || !signIn || !isLoaded;
  const verifying = ["email", "phone", "totp", "backup", "reset-code"].includes(step);

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace(completionUrl);
  }, [isLoaded, isSignedIn, router, completionUrl]);

  async function advance() {
    if (!signIn) return;
    if (signIn.status === "complete") {
      checkAuthResult(await signIn.finalize({ navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) { setError("Your account needs an additional security step before you can continue."); return; }
        const url = decorateUrl(completionUrl);
        if (url.startsWith("http")) window.location.assign(url);
        else router.replace(url);
      } }));
    } else if (signIn.status === "needs_new_password") {
      setPassword(""); setConfirmation(""); setStep("reset-password");
    } else if (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor") {
      const factors = signIn.supportedSecondFactors ?? [];
      if (factors.some((factor) => factor.strategy === "email_code")) {
        checkAuthResult(await signIn.mfa.sendEmailCode()); setStep("email"); cooldown.restart();
      } else if (factors.some((factor) => factor.strategy === "totp")) {
        setStep("totp");
      } else if (factors.some((factor) => factor.strategy === "phone_code")) {
        checkAuthResult(await signIn.mfa.sendPhoneCode()); setStep("phone"); cooldown.restart();
      } else if (factors.some((factor) => factor.strategy === "backup_code")) {
        setStep("backup");
      } else throw new Error("Your account requires a verification method that is not available here yet.");
      setCode("");
    } else throw new Error("Sign-in could not be completed. Please try again.");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signIn || pending) return;
    setError(""); setBusy(true);
    try {
      if (step === "resume") {
        await advance();
      } else if (step === "credentials") {
        checkAuthResult(await signIn.password({ emailAddress: email.trim(), password }));
        await advance();
      } else if (step === "reset-request") {
        checkAuthResult(await signIn.create({ identifier: email.trim() }));
        checkAuthResult(await signIn.resetPasswordEmailCode.sendCode());
        setCode(""); setStep("reset-code"); cooldown.restart();
      } else if (step === "reset-code") {
        checkAuthResult(await signIn.resetPasswordEmailCode.verifyCode({ code }));
        setPassword(""); setConfirmation(""); setStep("reset-password");
      } else if (step === "reset-password") {
        if (password !== confirmation) throw new Error("Your passwords do not match.");
        checkAuthResult(await signIn.resetPasswordEmailCode.submitPassword({ password, signOutOfOtherSessions: true }));
        await advance();
      } else {
        if (step === "email") checkAuthResult(await signIn.mfa.verifyEmailCode({ code }));
        if (step === "phone") checkAuthResult(await signIn.mfa.verifyPhoneCode({ code }));
        if (step === "totp") checkAuthResult(await signIn.mfa.verifyTOTP({ code }));
        if (step === "backup") checkAuthResult(await signIn.mfa.verifyBackupCode({ code }));
        await advance();
      }
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  async function resend() {
    if (!signIn || pending || cooldown.seconds) return;
    setError(""); setBusy(true);
    try {
      if (step === "reset-code") checkAuthResult(await signIn.resetPasswordEmailCode.sendCode());
      else if (step === "phone") checkAuthResult(await signIn.mfa.sendPhoneCode());
      else checkAuthResult(await signIn.mfa.sendEmailCode());
      cooldown.restart();
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  if (isSignedIn) return <p role="status" className="text-xs text-muted">Taking you back to your selection…</p>;

  return (
    <>
      {step === "credentials" && <GoogleButton destination={destination} disabled={pending} onPendingChange={setBusy} />}
      <form onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending} data-auth-grid={step === "credentials" || step === "reset-password" ? true : undefined} className="space-y-4">
          {step === "resume" && <p className="text-xs leading-6 text-muted">Your account needs one more verification step. Continue to securely finish signing in.</p>}
          {(step === "credentials" || step === "reset-request") && <label className="block text-[10px] text-muted">Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} className={authInputClass} /></label>}
          {step === "credentials" && <PasswordField value={password} onChange={setPassword} />}
          {step === "reset-request" && <p className="text-xs leading-6 text-muted">We’ll send a verification code so you can choose a new password.</p>}
          {step === "reset-password" && <><h2 className="font-display text-[28px]">A fresh start.</h2><PasswordField value={password} onChange={setPassword} label="New password" autoComplete="new-password" /><PasswordField value={confirmation} onChange={setConfirmation} label="Confirm new password" autoComplete="new-password" /></>}
          {verifying && <><div><h2 className="mb-2 font-display text-[28px]">{step === "totp" ? "One more check." : "Verify it’s you."}</h2><p className="text-xs leading-6 text-muted">{step === "totp" ? "Enter the code from your authenticator app." : step === "backup" ? "Enter one of your saved backup codes." : step === "phone" ? "Enter the code sent to your registered mobile number." : "Enter the code sent to your email address."}</p></div><CodeField value={code} onChange={setCode} backup={step === "backup"} /></>}
        </fieldset>
        {step === "credentials" && <button type="button" onClick={() => { setStep("reset-request"); setPassword(""); setError(""); }} className="mt-3 min-h-8 text-[10px] text-muted underline decoration-line underline-offset-4">Forgot password?</button>}
        {error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{error}</p>}
        {!isLoaded && <p role="status" className="mt-4 text-[10px] text-muted">Preparing secure sign-in…</p>}
        <AuthSubmit pending={pending}>{step === "credentials" ? "Sign in" : step === "resume" ? "Continue verification" : step === "reset-request" ? "Send reset code" : step === "reset-password" ? "Save new password" : "Verify & continue"}</AuthSubmit>
      </form>
      {step !== "credentials" && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[10px] text-muted">{["email", "phone", "reset-code"].includes(step) && <button type="button" disabled={pending || cooldown.seconds > 0} onClick={resend} className="min-h-9 underline decoration-line underline-offset-4 disabled:opacity-40">{cooldown.seconds ? `Resend in ${cooldown.seconds}s` : "Resend code"}</button>}<button type="button" disabled={pending} onClick={async () => { await signIn?.reset(); setStep("credentials"); setCode(""); setPassword(""); setError(""); }} className="min-h-9">Back to sign in</button></div>}
      {step === "totp" && signIn?.supportedSecondFactors?.some((factor) => factor.strategy === "backup_code") && <button type="button" onClick={() => { setStep("backup"); setCode(""); setError(""); }} className="mt-2 min-h-9 text-[10px] text-muted underline decoration-line underline-offset-4">Use a backup code</button>}
      <p className="mt-6 text-center text-[11px] text-muted">New to Rose Rift? <Link href={`/sign-up?${new URLSearchParams({ redirect: destination })}`} className="text-accent underline decoration-line underline-offset-4">Create a profile</Link></p>
    </>
  );
}
