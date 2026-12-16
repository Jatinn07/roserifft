import Image from "next/image";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex h-svh min-h-[700px] flex-col overflow-hidden md:block md:min-h-[640px]"
    >
      <div className="relative min-h-0 flex-1 md:absolute md:inset-0" data-hero-image>
        <Image
          quality={90}
          src="/home/hero_bg.png"
          alt="Rose Rift jewellery worn with burgundy silk"
          fill
          preload
          sizes="(max-width: 767px) max(100vw, 150vh), 100vw"
          className="object-cover object-[80%_center] md:object-center"
        />
      </div>
      <div className="container relative flex shrink-0 items-center pb-8 pt-6 md:h-full md:pb-0 md:pt-16">
        <div className="w-full pb-0 md:w-auto md:pb-2" data-hero>
          <h1 className="font-display text-[clamp(44px,15vw,60px)] leading-[1.08] tracking-[-2px] md:text-[64px] lg:text-[72px]">
            A LITTLE
            <br />
            MORE <span className="ml-2 text-accent lg:ml-6">YOU.</span>
          </h1>
          <p className="mt-1 font-script text-[24px] md:mt-3 md:text-[25px] italic text-accent">
            Jewellery that feels like you — forever.
          </p>
          <a
            href="#categories"
            className="mt-6 inline-flex h-12 w-full md:mt-5 md:h-[46px] md:w-[236px] items-center justify-between overflow-hidden rounded-card bg-wine px-7 text-[11px] uppercase text-white transition-colors hover:bg-accent"
          >
            Explore Collection
            <ArrowRight size={15} strokeWidth={1.4} />
          </a>
        </div>
      </div>
      <a
        href="#categories"
        className="absolute right-8 top-[40%] hidden flex-col items-center gap-6 lg:flex"
        aria-label="Scroll to collections"
      >
        <span className="text-[8px] [writing-mode:vertical-rl] rotate-180">
          SCROLL
        </span>
        <span className="relative h-25 w-px bg-muted">
          <span className="absolute -left-[7px] top-0 size-[15px] rounded-full border border-muted bg-transparent" />
        </span>
      </a>
    </section>
  );
}
