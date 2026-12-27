"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Package } from "lucide-react";
import type { CustomerOrders, OrderFilter } from "@/lib/customer-orders";
import { useAccountResource } from "./use-account-resource";
import OrderCard, { OrderLoadError, OrdersLoading } from "./order-card";

const filters: { value: OrderFilter; label: string }[] = [{ value: "all", label: "All orders" }, { value: "active", label: "In progress" }, { value: "completed", label: "Delivered" }, { value: "cancelled", label: "Cancelled" }];

export default function OrdersContent() {
  const params = useSearchParams();
  const filter = filters.find((item) => item.value === params.get("filter"))?.value ?? "all";
  const page = /^[1-9]\d{0,4}$/.test(params.get("page") ?? "") ? Number(params.get("page")) : 1;
  const resource = useAccountResource<CustomerOrders>(`/api/account/orders?${new URLSearchParams({ filter, page: String(page) })}`);
  const pageHref = (next: number) => `/account/orders?${new URLSearchParams({ filter, page: String(next) })}`;
  return <>
    <h1 className="font-display text-[38px] leading-tight tracking-[-0.025em] md:text-[48px]">Your orders.</h1><p className="mt-3 text-xs leading-6 text-muted">Follow each piece from your selection to your doorstep.</p>
    <nav aria-label="Filter orders" className="mb-7 mt-8 flex gap-5 overflow-x-auto border-b border-line sm:gap-7">{filters.map((item) => <Link key={item.value} href={`/account/orders?filter=${item.value}`} prefetch={false} scroll={false} aria-current={filter === item.value ? "page" : undefined} className={`flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap border-b text-[10px] ${filter === item.value ? "border-accent text-accent" : "border-transparent text-muted hover:text-ink"}`}>{item.label}{resource.data && <span className="text-[9px] text-muted">{resource.data.counts[item.value]}</span>}</Link>)}</nav>
    {resource.loading ? <OrdersLoading /> : resource.error ? <OrderLoadError message={resource.error} retry={resource.reload} /> : resource.data.orders.length ? <>{resource.data.orders.map((order) => <OrderCard key={order.reference} order={order} />)}<nav aria-label="Order pages" className="mt-6 flex items-center justify-between gap-4"><Link href={pageHref(page - 1)} prefetch={false} scroll={false} aria-disabled={page <= 1} tabIndex={page <= 1 ? -1 : undefined} className={`inline-flex min-h-10 items-center gap-2 text-[10px] text-accent ${page <= 1 ? "pointer-events-none opacity-35" : ""}`}><ArrowLeft size={13} strokeWidth={1.2} />Previous</Link><span className="text-[10px] text-muted">Page {page}</span><Link href={pageHref(page + 1)} prefetch={false} scroll={false} aria-disabled={!resource.data.hasNext} tabIndex={!resource.data.hasNext ? -1 : undefined} className={`inline-flex min-h-10 items-center gap-2 text-[10px] text-accent ${!resource.data.hasNext ? "pointer-events-none opacity-35" : ""}`}>Next<ArrowRight size={13} strokeWidth={1.2} /></Link></nav></> : <div className="border border-line bg-cream/40 px-6 py-12"><Package size={27} strokeWidth={1} className="mb-5 text-accent" /><h2 className="font-display text-[30px]">{filter === "all" && page === 1 ? "Your story starts here." : "No orders here yet."}</h2><p className="mt-3 text-xs leading-6 text-muted">{filter === "all" && page === 1 ? "The pieces you choose will appear here, with all their order details." : "There are no orders on this page. View all orders to see your history."}</p><Link href={filter === "all" && page === 1 ? "/collections" : "/account/orders"} prefetch={false} className="mt-6 inline-flex min-h-11 items-center gap-6 bg-wine px-5 text-[10px] uppercase tracking-wider text-cream">{filter === "all" && page === 1 ? "Find your next piece" : "View all orders"}<ArrowRight size={14} strokeWidth={1.2} /></Link></div>}
  </>;
}
