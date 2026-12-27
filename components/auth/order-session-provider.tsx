"use client";

import { useUser } from "@clerk/nextjs";
import { OrderProfileProvider } from "@/components/checkout/order-profile";

function AuthenticatedSession({ children }: { children: React.ReactNode }) {
  const { user, isSignedIn } = useUser();
  const userId = isSignedIn ? user.id : null;
  return <OrderProfileProvider userId={userId}>{children}</OrderProfileProvider>;
}

export default function OrderSessionProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  return enabled ? <AuthenticatedSession>{children}</AuthenticatedSession> : <OrderProfileProvider>{children}</OrderProfileProvider>;
}
