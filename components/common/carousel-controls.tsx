"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import CarouselDots from "./carousel-dots";

export default function CarouselControls({
  count,
  active,
  onSelect,
  controls,
}: {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  controls: string;
}) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <button
        type="button"
        aria-label="Previous products"
        aria-controls={controls}
        onClick={() => onSelect((active + count - 1) % count)}
        className="flex size-11 items-center justify-center text-ink transition-transform hover:-translate-x-0.5 lg:size-7"
      >
        <ArrowLeft size={15} strokeWidth={1.5} />
      </button>
      <CarouselDots
        count={count}
        active={active}
        onSelect={onSelect}
        controls={controls}
      />
      <button
        type="button"
        aria-label="Next products"
        aria-controls={controls}
        onClick={() => onSelect((active + 1) % count)}
        className="flex size-11 items-center justify-center text-ink transition-transform hover:translate-x-0.5 lg:size-7"
      >
        <ArrowRight size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}
