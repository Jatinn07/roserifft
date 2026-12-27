"use client";

import { useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { LoaderCircle, ShieldCheck } from "lucide-react";

export default function AuthConnection({ children }: { children: React.ReactNode }) {
  const clerk = useClerk();
  const { isLoaded } = useUser();
  const [issue, setIssue] = useState<"local-keys" | "connection" | null>(null);

  useEffect(() => {
    if (isLoaded) return;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
    const productionKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_live_");
    const localKeys = local && productionKey;
    const timer = window.setTimeout(() => setIssue(localKeys ? "local-keys" : "connection"), localKeys ? 0 : 12000);
    return () => window.clearTimeout(timer);
  }, [isLoaded]);

  if (isLoaded) return children;

  if (issue || clerk.status === "error") {
    return (
      <div role="alert" className="max-w-lg py-6">
        <ShieldCheck size={25} strokeWidth={1.2} className="mb-5 text-accent" />
        <h2 className="font-display text-[30px] leading-tight">Let’s get you connected.</h2>
        <p className="mt-3 text-xs leading-6 text-muted">{issue === "local-keys" ? "Local sign-in needs Clerk development keys. Add the Development instance keys to .env, then restart the development server." : "We couldn’t connect to secure sign-in. Check your connection and try again."}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-6 min-h-11 border border-accent/40 px-6 text-[10px] uppercase tracking-wider text-accent transition-colors hover:bg-cream">Try again</button>
      </div>
    );
  }

  return <div role="status" className="flex min-h-52 items-center gap-3 text-xs text-muted"><LoaderCircle size={17} strokeWidth={1.3} className="animate-spin motion-reduce:animate-none" />Connecting to secure sign-in…</div>;
}
