import type { Metadata } from "next";
import { Suspense } from "react";
import RequireAccount from "@/components/auth/require-account";
import OrderSuccess from "@/components/checkout/order-success";

export const metadata: Metadata = { title: "Checkout Complete — Rose Rift", robots: { index: false, follow: false } };

export default function OrderSuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <main className="container flex min-h-svh items-center justify-center pb-12 pt-28 md:pt-32"><Suspense fallback={<p role="status" className="text-xs text-muted">Finishing checkout…</p>}><RequireAccount path="/checkout/success" searchParams={searchParams}><OrderSuccess /></RequireAccount></Suspense></main>;
}
