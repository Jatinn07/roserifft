"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserAvatar } from "@clerk/nextjs";
import { ArrowUpRight, Heart, LayoutGrid, MapPin, Package, UserRound } from "lucide-react";
import { useOrderProfile } from "@/components/checkout/order-profile";
import SignOutButton from "@/components/auth/sign-out-button";

const pages = [
  { href: "/account", label: "Overview", icon: LayoutGrid },
  { href: "/account/orders", label: "My orders", icon: Package },
  { href: "/account/profile", label: "My profile", icon: UserRound },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
];

export default function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile } = useOrderProfile();
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-5 md:grid-cols-[184px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
      <aside className="relative flex min-h-0 min-w-0 flex-col md:h-full md:overflow-hidden md:border-r md:border-line md:pr-5">
        <Link href="/account" className="mb-6 hidden shrink-0 text-[9px] uppercase tracking-[0.2em] text-muted md:inline-block">Your Rose Rift account</Link>
        <div className="mb-3 flex shrink-0 items-center gap-3 pr-24 md:mb-6 md:pr-0"><UserAvatar appearance={{ elements: { avatarBox: "size-10" } }} fallback={<span className="size-10 shrink-0 rounded-full bg-cream" />} /><div className="min-w-0"><p className="truncate text-xs font-medium">{profile?.name || "Your account"}</p><p className="mt-1 truncate text-[9px] text-muted">{profile?.email || ""}</p></div></div>
        <nav aria-label="Account navigation" data-lenis-prevent className="flex min-h-0 gap-1 overflow-x-auto border-b border-line pb-2 md:block md:space-y-1 md:overflow-x-hidden md:overflow-y-auto md:border-y md:py-4">
          {pages.map(({ href, label, icon: Icon }) => {
            const active = href === "/account" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            return <Link key={href} href={href} prefetch={false} aria-current={active ? "page" : undefined} className={`flex min-h-11 shrink-0 items-center gap-3 whitespace-nowrap px-3 text-[11px] transition-colors md:px-4 ${active ? "bg-cream font-medium text-accent" : "text-muted hover:bg-cream/60 hover:text-ink"}`}><Icon size={15} strokeWidth={1.2} />{label}</Link>;
          })}
        </nav>
        <div className="absolute right-0 top-0 shrink-0 md:static md:mt-auto md:pt-6"><div className="mb-3 hidden md:block"><p className="text-[10px] leading-5 text-muted">A question about your order?</p><Link href="/contact#contact-form" className="mt-1 inline-flex min-h-9 items-center gap-3 text-[10px] text-accent">We’re here to help<ArrowUpRight size={13} strokeWidth={1.2} /></Link></div><SignOutButton className="w-full md:border-t md:border-line md:px-4 md:pt-2" /></div>
      </aside>
      <section aria-label="Dashboard content" tabIndex={0} data-lenis-prevent className="min-h-0 min-w-0 overflow-y-auto overscroll-contain pb-3 pr-1 [scrollbar-gutter:stable] md:pr-3">{children}</section>
    </div>
  );
}
