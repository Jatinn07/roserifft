"use client";

import { useEffect, useRef } from "react";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

export default function CollectionSort({ value, options, onChange }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) ref.current.open = false;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && ref.current?.open) {
        ref.current.open = false;
        ref.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function selectOption(next: string) {
    onChange(next);
    if (ref.current) {
      ref.current.open = false;
      ref.current.querySelector("summary")?.focus();
    }
  }

  return (
    <details
      ref={ref}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false;
      }}
      className="group relative justify-self-end"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 py-2 text-[10px] uppercase tracking-[0.12em] transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
        Sort
        <span className="sr-only">: {options.find((option) => option.value === value)?.label}</span>
        <ChevronDown size={15} strokeWidth={1.3} className="transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <fieldset className="absolute right-0 top-full z-30 mt-2 w-[220px] border border-line bg-cream p-2 shadow-[0_8px_24px_#39051012]">
        <legend className="sr-only">Sort products</legend>
        {options.map((option) => (
          <label key={option.value} className="block cursor-pointer">
            <input
              type="radio"
              name="collection-sort"
              value={option.value}
              checked={value === option.value}
              onClick={() => { if (value === option.value) selectOption(option.value); }}
              onChange={() => selectOption(option.value)}
              className="peer sr-only"
            />
            <span className={`flex min-h-11 items-center justify-between gap-4 px-3 text-[11px] transition-colors hover:bg-blush peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-[-2px] ${value === option.value ? "bg-blush/70 text-wine" : "text-muted"}`}>
              {option.label}
              {value === option.value && <Check size={13} strokeWidth={1.5} aria-hidden="true" />}
            </span>
          </label>
        ))}
      </fieldset>
    </details>
  );
}
