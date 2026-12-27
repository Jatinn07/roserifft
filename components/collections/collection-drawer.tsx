"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  side: "left" | "right";
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
};

export default function CollectionDrawer({ open, side, title, onClose, children, footer }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = `collection-${side}-title`;

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className={`fixed inset-y-0 m-0 h-dvh max-h-none w-[calc(100%-24px)] max-w-[320px] border-0 bg-cream p-0 text-ink shadow-xl transition-[translate,display,overlay] duration-300 ease-out [transition-behavior:allow-discrete] backdrop:bg-wine/30 backdrop:backdrop-blur-[2px] ${side === "left" ? "left-0 right-auto -translate-x-full open:translate-x-0 starting:open:-translate-x-full" : "left-auto right-0 translate-x-full open:translate-x-0 starting:open:translate-x-full"}`}
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 id={titleId} className="font-display text-[28px] leading-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="-mr-2 flex size-11 items-center justify-center text-accent">
            <X size={20} strokeWidth={1.3} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
        <div className="shrink-0 border-t border-line px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 sm:px-6">
          {footer}
        </div>
      </div>
    </dialog>
  );
}
