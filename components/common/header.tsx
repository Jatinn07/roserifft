"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Logo from "./logo";
import AnnouncementBar from "./announcement-bar";
import { useCart } from "./cart-provider";
import { useWishlist } from "./use-wishlist";
import { useOrderProfile } from "@/components/checkout/order-profile";
import AccountButton from "@/components/auth/account-button";
import entrance from "./page-entrance.module.css";

const links = [
  { label: "Home", href: "/" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/#craftsmanship" },
  { label: "Contact", href: "/contact" },
];

export default function Header({ clerkEnabled = false }: { clerkEnabled?: boolean }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isCollections = pathname === "/collections";
  const hasHero = isHome || isCollections;
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const { items } = useCart();
  const { profile } = useOrderProfile();
  const { ids: wishlistIds } = useWishlist();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<"account" | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const hero = document.getElementById(pathname === "/collections" ? "collections-hero" : "home");
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setPastHero(hero ? hero.getBoundingClientRect().bottom <= 64 : true);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setPanel(null);
        setSearchOpen(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <header
      className={`${isHome ? entrance.homeHeader : ""} fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${(hasHero ? pastHero : scrolled) ? "border-line/40 bg-cream/90 backdrop-blur-md" : "border-transparent bg-transparent"}`}
    >
      <AnnouncementBar collapsed={scrolled} />
      <div
        data-header-content
        className={`relative mx-auto flex w-[calc(100%-24px)] max-w-[1280px] items-center justify-between transition-[height] duration-300 md:w-[calc(100%-80px)] xl:w-[calc(100%-160px)] ${scrolled ? "h-16" : `h-16 md:h-[72px] ${!hasHero ? "border-b border-line/70" : ""}`}`}
      >
        <nav
          aria-label="Main navigation"
          className="hidden h-full items-center gap-7 text-[10px] font-medium uppercase tracking-[0.12em] lg:flex xl:gap-9"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onNavigate={() =>
                window.scrollTo({ top: 0, behavior: "instant" })
              }
              aria-current={pathname === link.href ? "page" : undefined}
              className={`relative flex h-full items-center transition-colors hover:text-accent after:absolute after:bottom-3 after:left-0 after:h-px after:w-full after:origin-left after:bg-accent after:transition-transform ${pathname === link.href ? "text-accent after:scale-x-100" : "text-ink after:scale-x-0 hover:after:scale-x-100"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="flex size-10 shrink-0 items-center justify-center lg:hidden"
          onClick={() => {
            setMenuOpen(!menuOpen);
            setPanel(null);
            setSearchOpen(false);
          }}
        >
          {menuOpen ? (
            <X size={22} strokeWidth={1.4} />
          ) : (
            <Menu size={22} strokeWidth={1.4} />
          )}
        </button>
        <div
          className="ml-1 mr-auto inline-flex shrink-0 items-center lg:absolute lg:left-1/2 lg:top-1/2 lg:m-0 lg:-translate-x-1/2 lg:-translate-y-1/2"
        >
          <Logo />
        </div>
        <div className="ml-auto flex min-w-0 items-center gap-0 sm:gap-1 md:gap-2 lg:gap-5">
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Search jewellery"}
            aria-expanded={searchOpen}
            aria-controls="header-search-panel"
            onClick={() => { setMenuOpen(false); setPanel(null); setSearchOpen(!searchOpen); }}
            className="flex size-10 shrink-0 items-center justify-center transition-colors hover:text-accent lg:size-8"
          >
            {searchOpen ? <X size={18} strokeWidth={1.5} /> : <Search size={18} strokeWidth={1.5} />}
          </button>
          <div
            className="flex items-center gap-0 sm:gap-1 md:gap-2 lg:gap-5"
          >
            {clerkEnabled ? <div onClick={() => { setMenuOpen(false); setSearchOpen(false); setPanel(null); }}><Suspense fallback={<Link href="/sign-in" aria-label="Sign in or create your profile" className="flex size-10 items-center justify-center lg:size-8"><UserRound size={18} strokeWidth={1.5} /></Link>}><AccountButton /></Suspense></div> : <button
              aria-label="My account"
              className="flex size-10 items-center justify-center lg:size-8"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(false);
                setPanel(panel === "account" ? null : "account");
              }}
            >
              <UserRound size={18} strokeWidth={1.5} />
            </button>}
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistIds.length} saved pieces`}
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(false);
                setPanel(null);
              }}
              className="relative flex size-10 items-center justify-center lg:size-8"
            >
              <Heart size={19} strokeWidth={1.5} />
              {wishlistIds.length > 0 && <span className="absolute right-0 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-wine px-1 text-[8px] text-cream lg:-right-1 lg:-top-1">{wishlistIds.length}</span>}
            </Link>
            <Link
              href="/cart"
              aria-label={`Shopping bag, ${itemCount} items`}
              className="relative flex size-10 items-center justify-center lg:size-8"
              onClick={() => { setMenuOpen(false); setSearchOpen(false); setPanel(null); }}
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {itemCount > 0 && <span className="absolute right-0 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-wine px-1 text-[8px] text-cream lg:-right-1 lg:-top-1">{itemCount}</span>}
            </Link>
          </div>
        </div>
      </div>
      {searchOpen && (
        <div id="header-search-panel" className="border-t border-line/60 bg-cream/95 backdrop-blur-md">
          <form action="/collections" method="get" role="search" className="container flex items-center gap-3 py-3" onSubmit={(event) => { if (!query.trim()) event.preventDefault(); }}>
            <label htmlFor="header-search" className="sr-only">Search jewellery</label>
            <input ref={searchInput} id="header-search" name="search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find your favourite piece…" className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
            <button type="submit" aria-label="Submit search" className="flex size-11 shrink-0 items-center justify-center border border-line text-accent transition-colors hover:bg-blush"><ArrowRight size={18} strokeWidth={1.4} /></button>
          </form>
        </div>
      )}
      {menuOpen && (
        <nav
          id="mobile-menu"
          data-lenis-prevent
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-86px)] overflow-y-auto border-t border-line/60 bg-cream/95 px-6 py-4 backdrop-blur-md lg:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onNavigate={() =>
                window.scrollTo({ top: 0, behavior: "instant" })
              }
              aria-current={pathname === link.href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className={`block border-b border-line/40 py-4 text-xs font-medium uppercase tracking-widest last:border-0 ${pathname === link.href ? "text-accent" : "text-muted"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
      {panel && (
        <div
          data-lenis-prevent
          className="absolute right-5 top-full mt-2 max-h-[calc(100dvh-110px)] w-[calc(100%-40px)] max-w-sm overflow-y-auto rounded-card border border-line/70 bg-cream/95 p-6 shadow-sm backdrop-blur-xl md:right-10"
        >
          <button
            aria-label="Close panel"
            onClick={() => setPanel(null)}
            className="absolute right-3 top-3 p-2"
          >
            <X size={17} />
          </button>
          <>
            <p className="mb-3 font-display text-3xl">{profile ? `Hello, ${profile.name.split(" ")[0]}.` : "Welcome to Rose Rift"}</p>
            {profile ? (
              <div className="space-y-1 text-xs leading-6 text-muted"><p>{profile.name}</p><p className="break-words">{profile.email}</p><p>{profile.phone}</p></div>
            ) : <p className="text-sm leading-6 text-muted">Your profile and delivery addresses are set up when you checkout.</p>}
            <Link href={items.length ? "/checkout" : "/collections"} onClick={() => setPanel(null)} className="mt-5 inline-block border-b border-accent pb-1 text-xs uppercase">
              {items.length ? "Continue to checkout" : "Explore collection"}
            </Link>
          </>
        </div>
      )}
    </header>
  );
}
