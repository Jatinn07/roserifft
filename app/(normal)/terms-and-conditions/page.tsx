import type { Metadata } from "next";
import PolicyPage from "@/components/legal/policy-page";
import { termsPolicy } from "@/lib/policies";

export const metadata: Metadata = { title: "Terms & Conditions — Rose Rift", description: termsPolicy.summary };

export default function TermsPage() { return <PolicyPage policy={termsPolicy} />; }
