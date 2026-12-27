"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

export const authInputClass = "mt-2 min-h-12 w-full rounded-none border border-line bg-transparent px-3 py-3 text-xs text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent disabled:opacity-50";

export function PasswordField({ value, onChange, label = "Password", autoComplete = "current-password" }: { value: string; onChange: (value: string) => void; label?: string; autoComplete?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-[10px] text-muted">{label}
      <span className="relative block"><input type={visible ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} required minLength={autoComplete === "new-password" ? 8 : undefined} maxLength={128} className={`${authInputClass} pr-12`} /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"} className="absolute bottom-0 right-0 flex size-12 items-center justify-center">{visible ? <EyeOff size={15} strokeWidth={1.3} /> : <Eye size={15} strokeWidth={1.3} />}</button></span>
    </label>
  );
}

export function CodeField({ value, onChange, backup = false }: { value: string; onChange: (value: string) => void; backup?: boolean }) {
  return <label className="block text-[10px] text-muted">{backup ? "Backup code" : "Verification code"}<input autoComplete="one-time-code" inputMode={backup ? "text" : "numeric"} value={value} onChange={(event) => onChange(backup ? event.target.value : event.target.value.replace(/\D/g, "").slice(0, 6))} required minLength={backup ? 1 : 6} maxLength={backup ? 32 : 6} className={`${authInputClass} text-base tracking-[0.25em]`} /></label>;
}

export function AuthSubmit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return <button type="submit" disabled={pending} className="mt-6 flex min-h-12 w-full items-center justify-between gap-4 bg-wine px-5 text-[10px] uppercase tracking-[0.12em] text-cream transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-50"><span>{pending ? "Please wait…" : children}</span><ArrowRight size={15} strokeWidth={1.3} /></button>;
}

export function useResendCooldown() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!seconds) return;
    const timer = window.setTimeout(() => setSeconds((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);
  return { seconds, restart: () => setSeconds(30) };
}
