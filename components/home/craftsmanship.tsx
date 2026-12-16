import Image from "next/image";
import SectionLabel from "@/components/common/section-label";

export default function Craftsmanship() {
  return (
    <section
      id="craftsmanship"
      className="relative flex h-[340px] items-start pt-8 md:h-[300px] md:items-center md:pt-0 overflow-hidden"
    >
      <Image
        quality={90}
        src="/home/craftmenship_bg.png"
        alt="An artisan carefully setting a gemstone by hand beside burgundy silk"
        fill
        sizes="(max-width: 767px) 1320px, 100vw"
        className="object-cover object-[66%_center] md:object-center"
      />
      <div className="absolute inset-0 bg-linear-to-r from-wine/35 to-transparent md:hidden" />
      <div className="container relative" data-reveal>
        <SectionLabel light>Crafted with care</SectionLabel>
        <h2 className="mt-2 font-display text-[43px] leading-[1.08] text-cream md:text-[54px]">
          A story of
          <br />
          craftsmanship.
        </h2>
      </div>
    </section>
  );
}
