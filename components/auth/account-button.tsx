"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { UserAvatar, useUser } from "@clerk/nextjs";
import { LayoutGrid, UserRound } from "lucide-react";
import { useOrderProfile } from "@/components/checkout/order-profile";
import SignOutButton from "./sign-out-button";

export default function AccountButton() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { profile } = useOrderProfile();
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function close(event: PointerEvent) { if (ref.current && !ref.current.contains(event.target as Node)) ref.current.open = false; }
    function escape(event: KeyboardEvent) { if (event.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, []);

  if (!isLoaded || !isSignedIn) return <Link href="/sign-in?redirect=%2Faccount" aria-label="Sign in to your dashboard" className="flex size-10 items-center justify-center lg:size-8"><UserRound size={18} strokeWidth={1.5} /></Link>;
  const name = profile?.name || user.fullName || "Your profile";

  return (
    <details ref={ref} className="relative">
      <summary aria-label="Open account menu" className="flex size-10 cursor-pointer list-none items-center justify-center lg:size-8 [&::-webkit-details-marker]:hidden"><UserAvatar appearance={{ elements: { avatarBox: "size-6 lg:size-7" } }} fallback={<span className="size-6 rounded-full lg:size-7 bg-cream" />} /></summary>
      <div className="absolute -right-20 top-full mt-3 max-h-[calc(100dvh-110px)] w-60 max-w-[calc(100vw-40px)] overflow-y-auto overscroll-contain border border-line bg-cream p-5 shadow-sm sm:right-0 sm:w-64" data-lenis-prevent>
        <p className="text-xs font-medium">{name}</p>
        <p className="mt-1 break-words text-[10px] leading-5 text-muted">{profile?.email || user.primaryEmailAddress?.emailAddress}</p>
        <Link href="/account" prefetch={false} onClick={() => { if (ref.current) ref.current.open = false; }} className="mt-4 flex min-h-11 items-center gap-3 border-t border-line pt-2 text-[11px]"><LayoutGrid size={14} strokeWidth={1.3} />Dashboard</Link>
        <SignOutButton className="w-full" />
      </div>
    </details>
  );
}
