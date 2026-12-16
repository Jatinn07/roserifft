"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Logo from "./logo";
import AnnouncementBar from "./announcement-bar";
import { useCart } from "./cart-provider";

const links = [
  { label: "Home", href: "/" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const { items } = useCart();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = items.reduce(
    (total, item) =>
      total + Number(item.price.replaceAll(",", "")) * item.quantity,
    0,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const hero = document.getElementById("home");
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
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${pastHero ? "border-line/40 bg-cream/90 backdrop-blur-md" : "border-transparent bg-transparent"}`}
    >
      <AnnouncementBar collapsed={scrolled} />
      <div
        data-header-content
        className={`container relative flex items-center justify-between transition-[height] duration-300 ${scrolled ? "h-16" : "h-16 md:h-[72px]"}`}
      >
        <nav
          aria-label="Main navigation"
          className="hidden h-full items-center gap-7 text-[10px] font-medium uppercase tracking-[0.12em] lg:flex xl:gap-9"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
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
          className="-ml-1 p-0 lg:hidden"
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
          className={`absolute left-1/2 -translate-x-1/2 transition-opacity duration-200 ${searchOpen ? "pointer-events-none opacity-0 lg:pointer-events-auto lg:opacity-100" : "opacity-100"}`}
        >
          <Logo />
        </div>
        <div className="ml-auto flex items-center gap-2.5 md:gap-5">
          <form
            action="/collections"
            method="get"
            role="search"
            onSubmit={(event) => {
              if (!query.trim()) event.preventDefault();
            }}
            className={`flex h-8 items-center border-b transition-colors duration-300 ${searchOpen ? "border-accent/50" : "border-transparent"}`}
          >
            <div
              className={`overflow-hidden transition-[width,opacity] duration-300 ease-in-out ${searchOpen ? "w-[180px] opacity-100 md:w-[190px]" : "w-0 opacity-0"}`}
            >
              <label htmlFor="header-search" className="sr-only">
                Search jewellery
              </label>
              <input
                ref={searchInput}
                id="header-search"
                name="search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find your favourite…"
                tabIndex={searchOpen ? 0 : -1}
                className="w-full bg-transparent py-1 pr-2 font-sans text-xs text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
              />
            </div>
            <button
              type="button"
              aria-label={searchOpen ? "Close search" : "Search jewellery"}
              aria-expanded={searchOpen}
              aria-controls="header-search"
              onClick={() => {
                setMenuOpen(false);
                setPanel(null);
                setSearchOpen(!searchOpen);
              }}
              className="relative flex size-8 shrink-0 items-center justify-center"
            >
              <Search
                size={18}
                strokeWidth={1.5}
                className={`absolute transition-[transform,opacity] duration-300 ${searchOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
              />
              <X
                size={18}
                strokeWidth={1.5}
                className={`absolute transition-[transform,opacity] duration-300 ${searchOpen ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"}`}
              />
            </button>
          </form>
          <div
            className={`items-center gap-2.5 md:gap-5 ${searchOpen ? "hidden lg:flex" : "flex"}`}
          >
            <button
              aria-label="My account"
              className="hidden p-1 sm:block"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(false);
                setPanel(panel === "account" ? null : "account");
              }}
            >
              <UserRound size={18} strokeWidth={1.5} />
            </button>
            <Link
              href="/#most-loved"
              aria-label="Discover your favourites"
              className="p-1"
            >
              <Heart size={19} strokeWidth={1.5} />
            </Link>
            <button
              aria-label={`Shopping bag, ${itemCount} items`}
              className="relative p-1"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(false);
                setPanel(panel === "bag" ? null : "bag");
              }}
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {itemCount > 0 && (
                <span className="absolute -right-2 -top-1 flex min-w-4 h-4 items-center justify-center rounded-full bg-wine px-1 text-[9px] text-cream">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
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
        <div data-lenis-prevent className="absolute right-5 top-full mt-2 max-h-[calc(100dvh-110px)] w-[calc(100%-40px)] max-w-sm overflow-y-auto rounded-card border border-line/70 bg-cream/95 p-6 shadow-sm backdrop-blur-xl md:right-10">
          <button
            aria-label="Close panel"
            onClick={() => setPanel(null)}
            className="absolute right-3 top-3 p-2"
          >
            <X size={17} />
          </button>
          <>
            <p className="mb-3 font-display text-3xl">
              {panel === "bag" ? "Your shopping bag" : "Welcome to Rose Rift"}
            </p>
            {panel === "bag" && items.length > 0 ? (
              <div className="mt-4">
                <ul className="max-h-64 space-y-4 overflow-y-auto">
                  {items.map((item) => (
                    <li
                      key={item.image}
                      className="flex justify-between gap-4 text-xs leading-5"
                    >
                      <span>
                        {item.name}
                        <span className="block text-muted">
                          Quantity: {item.quantity}
                        </span>
                      </span>
                      <span className="shrink-0">
                        ₹
                        {(
                          Number(item.price.replaceAll(",", "")) * item.quantity
                        ).toLocaleString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex justify-between border-t border-line pt-4 text-sm font-medium">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                </p>
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted">
                {panel === "bag"
                  ? "Your bag is currently empty."
                  : "Online accounts are not available yet."}
              </p>
            )}
            <Link
              href="/#categories"
              onClick={() => setPanel(null)}
              className="mt-5 inline-block border-b border-accent pb-1 text-xs uppercase"
            >
              Explore collection
            </Link>
          </>
        </div>
      )}
    </header>
  );
}
