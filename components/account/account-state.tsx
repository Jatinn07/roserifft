"use client";

import { LoaderCircle } from "lucide-react";
import { useOrderProfile } from "@/components/checkout/order-profile";

export default function AccountState({ children }: { children: React.ReactNode }) {
  const { loading, error, refresh } = useOrderProfile();
  if (loading) return <div role="status" className="flex min-h-60 items-center gap-3 text-xs text-muted"><LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" />Loading your details…</div>;
  if (error) return <div role="alert" className="py-14"><p className="max-w-md text-xs leading-6 text-accent">{error}</p><button type="button" onClick={refresh} className="mt-5 min-h-11 border border-line px-6 text-[10px] uppercase tracking-wider text-accent">Try again</button></div>;
  return children;
}
