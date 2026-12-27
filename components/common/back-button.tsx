"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  const router = useRouter();
  return <button type="button" onClick={() => { if (window.history.length > 1) router.back(); else router.replace("/"); }} className="inline-flex min-h-12 items-center justify-center gap-5 bg-wine px-7 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent"><ArrowLeft size={14} strokeWidth={1.3} />Go back</button>;
}
