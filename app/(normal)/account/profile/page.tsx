import type { Metadata } from "next";
import RequireAccount from "@/components/auth/require-account";
import ProfileContent from "@/components/account/profile-content";

export const metadata: Metadata = { title: "Your Profile — Rose Rift" };

export default function ProfilePage() {
  return <RequireAccount path="/account/profile"><ProfileContent /></RequireAccount>;
}
