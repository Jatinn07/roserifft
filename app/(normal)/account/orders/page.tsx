import type { Metadata } from "next";
import RequireAccount from "@/components/auth/require-account";
import OrdersContent from "@/components/account/orders-content";

export const metadata: Metadata = { title: "Your Orders — Rose Rift" };

export default function OrdersPage() {
  return <RequireAccount path="/account/orders"><OrdersContent /></RequireAccount>;
}
