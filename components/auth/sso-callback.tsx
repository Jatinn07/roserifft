"use client";

import { useState } from "react";
import Link from "next/link";
import { HandleSSOCallback } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { safeAuthRedirect } from "@/lib/auth-helpers";

export default function SsoCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const destination = safeAuthRedirect(params.get("redirect"));
  const query = new URLSearchParams({ redirect: destination });
  const [error, setError] = useState("");

  return (
    <>
      <p role="status" className="text-xs leading-6 text-muted">Finishing your secure Google sign-in…</p>
      <HandleSSOCallback
        navigateToApp={({ session, decorateUrl }) => {
          if (session?.currentTask) { setError("Your account needs an additional security step before you can continue."); return; }
          const url = decorateUrl(`/complete-profile?${query}`);
          if (url.startsWith("http")) window.location.assign(url);
          else router.replace(url);
        }}
        navigateToSignIn={() => router.replace(`/sign-in?${query}&continue=1`)}
        navigateToSignUp={() => router.replace(`/sign-up?${query}&continue=1`)}
      />
      {error && <p role="alert" className="mt-4 text-xs leading-6 text-accent">{error}</p>}
      <Link href={`/sign-in?${query}`} className="mt-6 inline-flex min-h-10 items-center text-[10px] text-accent underline decoration-line underline-offset-4">Back to sign in</Link>
    </>
  );
}
