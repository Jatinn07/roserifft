"use client";

export default function CarouselDots({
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
    <div
      className="relative flex items-center"
      role="group"
      aria-label="Product positions"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-px top-2 h-1 w-3.5 rounded-full bg-accent transition-transform duration-400 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(${active * 16}px)` }}
      />
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Show product position ${index + 1}`}
          aria-current={active === index ? "true" : undefined}
          aria-controls={controls}
          onClick={() => onSelect(index)}
          className="flex h-5 w-4 items-center justify-center"
        >
          <span
            aria-hidden="true"
            className={`size-1 rounded-full transition-colors ${active === index ? "bg-transparent" : "bg-accent/25"}`}
          />
        </button>
      ))}
    </div>
  );
}
