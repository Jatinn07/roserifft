import type { Metadata } from "next";
import RequireAccount from "@/components/auth/require-account";
import OrderDetail from "@/components/account/order-detail";

export const metadata: Metadata = { title: "Order Details — Rose Rift" };

export default async function OrderPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return <RequireAccount path={`/account/orders/${encodeURIComponent(reference)}`}><OrderDetail reference={reference} /></RequireAccount>;
}
