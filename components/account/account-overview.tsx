"use client";

import Link from "next/link";
import { ArrowUpRight, Heart, MapPin, Package } from "lucide-react";
import { useOrderProfile } from "@/components/checkout/order-profile";
import { useWishlist } from "@/components/common/use-wishlist";
import type { CustomerOrders } from "@/lib/customer-orders";
import { useAccountResource } from "./use-account-resource";
import OrderCard, { OrderLoadError, OrdersLoading } from "./order-card";

export default function AccountOverview() {
  const { profile, addresses } = useOrderProfile();
  const wishlist = useWishlist();
  const orders = useAccountResource<CustomerOrders>("/api/account/orders");
  const address = addresses.find((item) => item.isDefault) ?? addresses[0];
  return <>
    <h1 className="font-display text-[38px] leading-tight tracking-[-0.025em] md:text-[48px]">Welcome back{profile?.name ? `, ${profile.firstName || profile.name.split(" ")[0]}` : ""}.</h1>
    <p className="mt-3 max-w-lg text-xs leading-6 text-muted">Your orders, favourite pieces and everyday details, all in one place.</p>
    <div className="my-8 grid grid-cols-3 border-y border-line py-6 md:my-10">{[
      { href: "/account/orders", label: "Orders", value: orders.data?.counts.all ?? "—", icon: Package },
      { href: "/account/wishlist", label: "Saved pieces", value: wishlist.ready ? wishlist.ids.length : "—", icon: Heart },
      { href: "/account/addresses", label: "Addresses", value: addresses.length, icon: MapPin },
    ].map(({ href, label, value, icon: Icon }) => <Link key={href} href={href} prefetch={false} className="group min-w-0 border-r border-line px-3 first:pl-0 last:border-0 sm:px-6"><div className="mb-3 flex items-center justify-between gap-2"><Icon size={16} strokeWidth={1.1} className="text-accent" /><ArrowUpRight size={13} strokeWidth={1.2} className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div><p className="font-display text-[32px] leading-none md:text-[40px]">{value}</p><p className="mt-2 text-[9px] leading-5 text-muted sm:text-[10px]">{label}</p></Link>)}</div>
    {!profile?.isVerified && <div className="mb-8 border border-line bg-cream p-5"><p className="text-xs leading-6 text-muted">Verify your sign-in email before placing an order.</p><Link href="/account/profile" prefetch={false} className="mt-2 inline-flex min-h-8 items-center gap-3 text-[10px] text-accent">Open your profile<ArrowUpRight size={13} strokeWidth={1.2} /></Link></div>}
    <section aria-labelledby="recent-orders-heading"><div className="mb-5 flex items-center justify-between gap-4"><h2 id="recent-orders-heading" className="font-display text-[28px]">Recent orders</h2><Link href="/account/orders" prefetch={false} className="inline-flex min-h-9 items-center gap-2 text-[10px] text-accent">View all<ArrowUpRight size={13} strokeWidth={1.2} /></Link></div>
      {orders.loading ? <OrdersLoading /> : orders.error ? <OrderLoadError message={orders.error} retry={orders.reload} /> : orders.data.orders.length ? orders.data.orders.slice(0, 3).map((order) => <OrderCard key={order.reference} order={order} />) : <div className="border-y border-line py-9"><p className="font-display text-[26px]">Your first piece is waiting.</p><p className="mt-2 text-xs leading-6 text-muted">Once you place an order, you’ll find all its details here.</p><Link href="/collections" className="mt-4 inline-flex min-h-10 items-center gap-5 text-[10px] uppercase tracking-wider text-accent">Explore the collection<ArrowUpRight size={14} strokeWidth={1.2} /></Link></div>}
    </section>
    <div className="mt-9 grid gap-4 md:grid-cols-2">
      <section className="min-w-0 border border-line p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-[24px]">Your details</h2><Link href="/account/profile" prefetch={false} aria-label="Edit your profile" className="flex size-8 items-center justify-center text-accent"><ArrowUpRight size={16} strokeWidth={1.2} /></Link></div><p className="text-xs font-medium">{profile?.name}</p><p className="mt-2 break-words text-xs leading-6 text-muted">{profile?.email}<br />{profile?.phone}</p></section>
      <section className="min-w-0 border border-line p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-[24px]">Delivery address</h2><Link href="/account/addresses" prefetch={false} aria-label="Manage delivery addresses" className="flex size-8 items-center justify-center text-accent"><ArrowUpRight size={16} strokeWidth={1.2} /></Link></div>{address ? <><p className="text-xs font-medium">{address.name}</p><p className="mt-2 text-xs leading-6 text-muted">{address.street}{address.apartment ? `, ${address.apartment}` : ""}<br />{address.city}, {address.state} – {address.pincode}</p></> : <p className="text-xs leading-6 text-muted">Add your first address for a quicker checkout.</p>}</section>
    </div>
  </>;
}
