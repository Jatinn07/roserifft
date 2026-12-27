"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Sample reviews
const reviews = [
  {
    image: "review1",
    alt: "Rose Rift earrings and pendant worn together",
    quote: "Absolutely stunning pieces. The quality is beyond expectations!",
    author: "Aditi S.",
  },
  {
    image: "review2",
    alt: "A delicate Rose Rift necklace on silk",
    quote: "Delicate, beautiful, and so easy to wear. My new everyday favourite.",
    author: "Meera K.",
  },
  {
    image: "review3",
    alt: "A closer look at our statement earrings",
    quote: "The earrings make every outfit feel a little more special.",
    author: "Naina R.",
  },
  {
    image: "review4",
    alt: "A deep burgundy flower in bloom",
    quote: "A beautiful little gift to myself. I fell in love with every detail.",
    author: "Sana M.",
  },
];

export default function Reviews() {
  const [active, setActive] = useState(0);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const firstRender = useRef(true);

  useEffect(() => {
    const elements = slides.current.filter((slide) => slide !== null);
    const selected = slides.current[active];
    if (!selected) return;

    const words = selected.querySelectorAll("[data-review-word]");
    const author = selected.querySelector("[data-review-author]");

    if (
      firstRender.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      firstRender.current = false;
      gsap.set(elements, { autoAlpha: 0, y: 0 });
      gsap.set(selected, { autoAlpha: 1 });
      gsap.set([...words, author], { clearProps: "transform,opacity,visibility" });
      return;
    }

    const timeline = gsap.timeline();
    timeline.to(elements, {
      autoAlpha: 0,
      y: -8,
      duration: 0.18,
      ease: "power2.in",
      force3D: false,
    });
    timeline.set(elements, { y: 0 });
    timeline.set(selected, { autoAlpha: 1 });
    timeline.fromTo(words, { yPercent: 110, opacity: 0 }, {
      yPercent: 0,
      opacity: 1,
      duration: 0.6,
      stagger: 0.025,
      ease: "power3.out",
      force3D: false,
      clearProps: "transform,opacity",
    });
    timeline.fromTo(author,
      { y: 7, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: "power2.out",
        force3D: false,
        clearProps: "transform,opacity",
      },
      "<0.2",
    );

    return () => {
      timeline.kill();
    };
  }, [active]);

  return (
    <section aria-label="Customer reviews" className="bg-white py-11 lg:py-12">
      <div className="container grid items-center gap-8 lg:grid-cols-[320px_1fr] lg:gap-10 xl:grid-cols-[400px_1fr]">
        <div className="relative max-w-[355px]" data-reveal>
          <p className="text-[10px] uppercase text-muted">What our customers say</p>
          <div
            id="review-content"
            className="mt-5 grid"
            aria-live="polite"
            aria-atomic="true"
          >
            {reviews.map((review, index) => (
              <div
                key={review.image}
                ref={(node) => {
                  slides.current[index] = node;
                }}
                style={{ visibility: index === 0 ? "visible" : "hidden" }}
                aria-hidden={index !== active}
                inert={index !== active}
                className="col-start-1 row-start-1"
              >
                <blockquote className="min-h-[132px] font-script text-[32px] leading-[1.28] italic text-accent">
                  {`“${review.quote}”`.split(" ").map((word, wordIndex) => (
                    <span key={wordIndex}>
                      <span className="inline-block overflow-hidden align-bottom py-0.5 -my-0.5">
                        <span data-review-word className="inline-block">
                          {word}
                        </span>
                      </span>{" "}
                    </span>
                  ))}
                </blockquote>
                <p data-review-author className="mt-4 text-[11px] text-muted">
                  — {review.author}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2 lg:absolute lg:-bottom-1 lg:right-0 lg:mt-0">
            <button
              type="button"
              aria-label="Previous review"
              aria-controls="review-content"
              onClick={() => setActive((active) => (active + reviews.length - 1) % reviews.length)}
              className="flex size-11 items-center justify-center text-accent transition-transform lg:size-7 hover:-translate-x-0.5"
            >
              <ArrowLeft size={16} strokeWidth={1.4} />
            </button>
            <button
              type="button"
              aria-label="Next review"
              aria-controls="review-content"
              onClick={() => setActive((active) => (active + 1) % reviews.length)}
              className="flex size-11 items-center justify-center text-accent transition-transform lg:size-7 hover:translate-x-0.5"
            >
              <ArrowRight size={16} strokeWidth={1.4} />
            </button>
          </div>
        </div>
        <div
          className="grid grid-cols-2 gap-3 py-2 [perspective:1000px] [transform-style:preserve-3d] md:grid-cols-4 md:gap-4"
          data-reveal
        >
          {reviews.map((review, index) => (
            <button
              key={review.image}
              type="button"
              aria-label={`Read review ${index + 1} from ${review.author}`}
              aria-pressed={active === index}
              aria-controls="review-content"
              onClick={() => setActive(index)}
              className={`relative aspect-[190/211] overflow-hidden rounded-card transition-[transform,box-shadow] duration-600 ease-out motion-reduce:transform-none motion-reduce:transition-none ${active === index ? "z-10 [transform:translate3d(0,-6px,24px)] shadow-[0_18px_30px_-18px_var(--color-wine)]" : "[transform:translate3d(0,0,0)] shadow-none"}`}
            >
              <Image
                quality={90}
                src={`/home/${review.image}.png`}
                alt={review.alt}
                fill
                sizes="(max-width: 767px) 50vw, (max-width: 1023px) 25vw, 220px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
