import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/common/logo";
import styles from "./auth-shell.module.css";

export default function AuthShell({ children, signup = false }: { children: React.ReactNode; signup?: boolean }) {
  return (
    <main className={`${styles.shell} grid h-dvh overflow-hidden lg:grid-cols-2`}>
      <div className="relative hidden h-full lg:block">
        <Image src="/home/earring.png" alt="Violet floral earrings worn with burgundy silk" fill preload sizes="50vw" quality={90} className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-wine/85 to-transparent px-10 pb-10 pt-28 text-cream">
          <p className="mb-3 text-[9px] uppercase tracking-[0.2em]">A little more you.</p>
          <p className="max-w-sm font-display text-[40px] leading-[1.15]">Lovely things.<br /><span className="font-script">Kept close.</span></p>
        </div>
      </div>
      <div className={`${styles.panel} flex h-full min-h-0 min-w-0 flex-col px-6 sm:px-10 lg:px-12 xl:px-16`}>
        <div className={`${styles.brand} flex shrink-0 items-center justify-between gap-4`}><Logo /><Link href="/collections" className="inline-flex min-h-9 items-center gap-2 text-[10px] text-muted transition-colors hover:text-accent"><ArrowLeft size={13} strokeWidth={1.3} />Back to the collection</Link></div>
        <div data-lenis-prevent className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto overscroll-contain">
          <div className={`${styles.form} my-auto w-full max-w-[400px] shrink-0 py-2`}>
            <p className={`${styles.eyebrow} flex items-center gap-3 text-[9px] uppercase tracking-[0.18em] text-muted`}><span aria-hidden="true" className="h-px w-7 bg-accent/50" />Your Rose Rift profile</p>
            <h1 className={`${styles.heading} font-display tracking-[-0.025em]`}>{signup ? "Make it yours." : "Welcome back."}</h1>
            <p className={`${styles.intro} text-xs leading-6 text-muted`}>{signup ? "Create a profile for your favourites and the pieces you make your own." : "Sign in to keep your favourite pieces close."}</p>
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
