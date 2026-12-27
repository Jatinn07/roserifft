import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { orderDate, orderStatusLabels, paymentStatusLabels, type CustomerOrder, type OrderStatus } from "@/lib/customer-orders";
import { formatPrice } from "@/components/checkout/checkout-order";
import { productImageSource } from "@/components/product/products";

export function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex min-h-6 items-center border px-2 py-1 text-[9px] leading-4 ${status === "cancelled" ? "border-line text-muted" : "border-accent/15 bg-cream text-accent"}`}>{orderStatusLabels[status]}</span>;
}

export default function OrderCard({ order }: { order: CustomerOrder }) {
  return <article className="border-b border-line py-6 first:border-t">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><Link href={`/account/orders/${order.reference}`} prefetch={false} className="text-[10px] font-medium tracking-wide hover:text-accent">{order.reference}</Link><p className="mt-1 text-[10px] text-muted">{orderDate(order.createdAt)}</p></div><OrderBadge status={order.status} /></div>
    <div className="flex items-center gap-4">
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden bg-cream sm:size-20">{order.firstItem ? <Image src={productImageSource(order.firstItem.image)} alt={order.firstItem.name} fill sizes="80px" className="object-cover" /> : <Package size={22} strokeWidth={1} className="text-muted" />}</div>
      <div className="min-w-0 flex-1"><p className="text-xs font-medium leading-5">{order.firstItem?.name || "Your Rose Rift order"}</p><p className="mt-1 text-[10px] leading-5 text-muted">{order.quantity} {order.quantity === 1 ? "piece" : "pieces"} · {order.paymentMethod === "delivery" && order.paymentStatus === "pending" ? "Pay on delivery" : paymentStatusLabels[order.paymentStatus]}</p><p className="mt-2 text-xs sm:hidden">{formatPrice(Number(order.total))}</p></div>
      <div className="shrink-0 text-right"><p className="mb-3 hidden text-xs sm:block">{formatPrice(Number(order.total))}</p><Link href={`/account/orders/${order.reference}`} prefetch={false} aria-label={`View order ${order.reference}`} className="inline-flex min-h-9 items-center gap-2 text-[10px] text-accent"><span className="hidden sm:inline">View order</span><ArrowUpRight size={16} strokeWidth={1.2} /></Link></div>
    </div>
  </article>;
}

export function OrdersLoading() {
  return <div role="status" className="space-y-5 border-t border-line py-6"><span className="sr-only">Loading your orders…</span>{[0, 1, 2].map((item) => <div key={item} className="flex animate-pulse gap-4 motion-reduce:animate-none"><div className="size-16 shrink-0 bg-light" /><div className="flex-1 space-y-3 py-1"><div className="h-2.5 w-2/5 bg-light" /><div className="h-2 w-3/5 bg-light" /><div className="h-2 w-1/4 bg-light" /></div></div>)}</div>;
}

export function OrderLoadError({ message, retry }: { message: string; retry: () => void }) {
  return <div role="alert" className="border-y border-line py-8"><p className="text-xs leading-6 text-accent">{message}</p><button type="button" onClick={retry} className="mt-4 min-h-10 border border-line px-5 text-[10px] uppercase tracking-wider">Try again</button></div>;
}
