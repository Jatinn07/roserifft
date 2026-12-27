import Header from "@/components/common/header";
import { Suspense } from "react";
import { clerkEnabled } from "@/lib/auth-config";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={null}><Header clerkEnabled={clerkEnabled} /></Suspense>
      {children}
    </>
  );
}
