import BannerImage from "@/components/common/banner-image";
import SectionLabel from "@/components/common/section-label";

export default function Craftsmanship() {
  return (
    <section
      id="craftsmanship"
      className="relative flex h-[clamp(320px,100vw,520px)] items-start pt-8 md:h-[300px] md:items-center md:pt-0 overflow-hidden"
    >
      <BannerImage
        src="/home/craftmenship_bg.png"
        mobileSrc="/home/craftmenship_mobile.png"
        alt="An artisan carefully setting a gemstone by hand beside burgundy silk"
        className="object-cover object-bottom md:object-center"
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
