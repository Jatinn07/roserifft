import type { Metadata } from "next";
import BackButton from "@/components/common/back-button";

export const metadata: Metadata = { title: "Page Not Found — Rose Rift", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-cream px-6 py-12 text-center">
      <p className="mb-7 text-[10px] uppercase tracking-[0.22em] text-muted">Rose Rift</p>
      <p aria-hidden="true" className="font-display text-[112px] leading-none tracking-[-0.06em] text-accent/35 sm:text-[152px]">404</p>
      <h1 className="mt-5 font-display text-[32px] leading-tight sm:text-[40px]">Page not found.</h1>
      <p className="mb-8 mt-3 max-w-xs text-xs leading-6 text-muted">The page you’re looking for is no longer here.</p>
      <BackButton />
    </main>
  );
}
