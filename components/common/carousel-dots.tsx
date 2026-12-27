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
        className="pointer-events-none absolute inset-y-0 left-1 my-auto h-1 w-3.5 rounded-full bg-accent transition-[left] duration-400 ease-in-out motion-reduce:transition-none lg:left-px"
        style={{ left: `calc(${active} * (100% / ${count}) + (100% / ${count} - 14px) / 2)` }}
      />
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Show product position ${index + 1}`}
          aria-current={active === index ? "true" : undefined}
          aria-controls={controls}
          onClick={() => onSelect(index)}
          className="flex h-11 w-6 items-center justify-center lg:h-5 lg:w-4"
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
