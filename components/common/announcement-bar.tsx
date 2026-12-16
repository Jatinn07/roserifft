"use client";

import { useEffect, useState } from "react";

const messages = [
  "Complimentary shipping on all orders",
  "Jewellery that feels like you — forever",
  "A little more you. Every day.",
];

export default function AnnouncementBar({ collapsed }: { collapsed: boolean }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (
      collapsed ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(
      () => setActive((active) => (active + 1) % messages.length),
      4000,
    );
    return () => window.clearInterval(timer);
  }, [collapsed]);

  return (
    <div
      aria-hidden={collapsed}
      className={`overflow-hidden bg-wine text-light transition-[height,opacity] duration-300 ${collapsed ? "h-0 opacity-0" : "h-[22px] opacity-100"}`}
    >
      <div className="relative h-[22px] text-center text-[8px] uppercase tracking-[0.08em]">
        {messages.map((message, index) => (
          <span
            key={message}
            aria-hidden={index !== active}
            className={`absolute inset-0 flex items-center justify-center gap-1 px-3 transition-[opacity,transform] duration-500 ease-in-out motion-reduce:transition-none ${index === active ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"}`}
          >
            <span aria-hidden="true">✦</span>
            {message}
          </span>
        ))}
      </div>
    </div>
  );
}
