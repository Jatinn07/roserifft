"use client";

export default function AccountError({ retry }: { retry: () => void }) {
  return <div role="alert" className="py-12"><h1 className="font-display text-3xl">We couldn’t open this page.</h1><p className="mt-3 text-xs leading-6 text-muted">Please try again to load your account details.</p><button onClick={retry} className="mt-6 min-h-11 border border-line px-6 text-[10px] uppercase tracking-wider">Try again</button></div>;
}
