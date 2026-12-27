"use client";

import { useState } from "react";
import { useSignIn } from "@clerk/nextjs";
import { authErrorMessage, checkAuthResult } from "@/lib/auth-helpers";

export default function GoogleButton({ destination, disabled, onPendingChange }: { destination: string; disabled: boolean; onPendingChange: (pending: boolean) => void }) {
  const { signIn } = useSignIn();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function connect() {
    if (!signIn || disabled || pending) return;
    setPending(true); onPendingChange(true); setError("");
    const query = new URLSearchParams({ redirect: destination });
    try {
      checkAuthResult(await signIn.sso({ strategy: "oauth_google", redirectCallbackUrl: `/sso-callback?${query}`, redirectUrl: `/complete-profile?${query}` }));
    } catch (failure) { setError(authErrorMessage(failure)); }
    finally { setPending(false); onPendingChange(false); }
  }

  return (
    <div data-auth-social className="mb-6">
      <button type="button" disabled={disabled || pending || !signIn} onClick={connect} className="flex min-h-12 w-full items-center justify-center gap-3 border border-line bg-transparent px-4 text-xs text-ink transition-colors hover:border-accent/50 hover:bg-blush/40 disabled:cursor-wait disabled:opacity-50">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" /><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.12H3.04v2.59A10 10 0 0 0 12 22Z" /><path fill="#FBBC05" d="M6.39 13.92A6 6 0 0 1 6.07 12c0-.67.12-1.32.32-1.92V7.49H3.04A10 10 0 0 0 2 12c0 1.61.39 3.14 1.04 4.51l3.35-2.59Z" /><path fill="#EA4335" d="M12 5.96c1.47 0 2.79.51 3.83 1.51l2.87-2.87A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.96 5.49l3.35 2.59C7.18 7.72 9.39 5.96 12 5.96Z" /></svg>
        {pending ? "Connecting to Google…" : "Continue with Google"}
      </button>
      {error && <p role="alert" className="mt-3 text-xs leading-6 text-accent">{error}</p>}
      <div className="mt-5 flex items-center gap-4 text-[9px] text-muted"><span className="h-px flex-1 bg-line" />or continue with email<span className="h-px flex-1 bg-line" /></div>
    </div>
  );
}
