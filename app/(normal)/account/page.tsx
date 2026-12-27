import type { Metadata } from "next";
import RequireAccount from "@/components/auth/require-account";
import AccountOverview from "@/components/account/account-overview";

export const metadata: Metadata = { title: "Your Dashboard — Rose Rift" };

export default function AccountPage() {
  return <RequireAccount path="/account"><AccountOverview /></RequireAccount>;
}
