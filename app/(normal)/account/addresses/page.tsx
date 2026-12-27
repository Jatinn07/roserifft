import type { Metadata } from "next";
import RequireAccount from "@/components/auth/require-account";
import AddressesContent from "@/components/account/addresses-content";

export const metadata: Metadata = { title: "Your Addresses — Rose Rift" };

export default function AddressesPage() {
  return <RequireAccount path="/account/addresses"><AddressesContent /></RequireAccount>;
}
