import type { Metadata } from "next";
import PolicyPage from "@/components/legal/policy-page";
import { returnsPolicy } from "@/lib/policies";

export const metadata: Metadata = { title: "Returns & Cancellations — Rose Rift", description: returnsPolicy.summary };

export default function ReturnsPage() { return <PolicyPage policy={returnsPolicy} />; }
