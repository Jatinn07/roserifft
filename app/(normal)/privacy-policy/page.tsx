import type { Metadata } from "next";
import PolicyPage from "@/components/legal/policy-page";
import { privacyPolicy } from "@/lib/policies";

export const metadata: Metadata = { title: "Privacy Policy — Rose Rift", description: privacyPolicy.summary };

export default function PrivacyPage() { return <PolicyPage policy={privacyPolicy} />; }
