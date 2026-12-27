"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { LogOut } from "lucide-react";

export default function SignOutButton({ className = "" }: { className?: string }) {
  const { signOut } = useClerk();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function leave() {
    if (pending) return;
    setPending(true); setError("");
    try { await signOut({ redirectUrl: "/" }); }
    catch { setError("Please try signing out again."); setPending(false); }
  }
  return <><button type="button" disabled={pending} onClick={leave} className={`flex min-h-11 items-center gap-3 text-[11px] text-accent disabled:opacity-50 ${className}`}><LogOut size={14} strokeWidth={1.3} />{pending ? "Signing out…" : "Sign out"}</button>{error && <p role="alert" className="mt-2 text-[10px] leading-5 text-accent">{error}</p>}</>;
}
