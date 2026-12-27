import BannerImage from "@/components/common/banner-image";
import { ArrowRight } from "lucide-react";
import entrance from "@/components/common/page-entrance.module.css";
import heroBackground from "@/public/home/hero_bg.png";
import mobileHeroBackground from "@/public/home/hero_bg_mb.png";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative h-svh min-h-0 overflow-hidden"
    >
      <div className={`${entrance.homeImage} absolute inset-0`} data-hero-image>
        <BannerImage
          src={heroBackground}
          mobileSrc={mobileHeroBackground}
          alt="Purple floral earrings and a matching necklace styled with burgundy velvet"
          eager
          desktopMedia="(min-width: 768px), (orientation: landscape)"
          className={`${entrance.homePhoto} object-cover object-top md:object-right-top`}
        />
      </div>
      <div aria-hidden="true" className={`${entrance.homeShade} pointer-events-none absolute inset-0 md:hidden`} />
      <div className={`${entrance.homeCopy} container relative flex h-full items-start pb-[max(24px,env(safe-area-inset-bottom))] pt-[clamp(104px,15svh,128px)] md:items-center md:pb-0 md:pt-16`}>
        <div className={`${entrance.homeContent} flex h-full w-full flex-col md:block md:h-auto md:w-auto md:pb-2`} data-hero>
          <h1 className="font-display text-[clamp(36px,10vw,46px)] leading-[1.05] tracking-[-1.5px] md:text-[64px] md:leading-[1.08] md:tracking-[-2px] lg:text-[72px]">
            A LITTLE
            <br />
            MORE <span className="ml-2 text-accent lg:ml-6">YOU.</span>
          </h1>
          <p className="mt-2 max-w-[330px] font-script text-[clamp(18px,5vw,22px)] leading-[1.25] italic text-accent md:mt-3 md:max-w-none md:text-[25px] md:leading-normal">
            Jewellery that feels like you — forever.
          </p>
          <a
            href="#categories"
            className="mt-auto inline-flex h-12 w-full shrink-0 items-center justify-between overflow-hidden rounded-card border border-cream/70 bg-cream/95 px-6 text-[11px] uppercase text-wine backdrop-blur-sm transition-colors hover:bg-cream md:mt-5 md:h-[46px] md:w-[236px] md:border-transparent md:bg-wine md:px-7 md:text-white md:backdrop-blur-none md:hover:bg-accent"
          >
            Explore Collection
            <ArrowRight size={15} strokeWidth={1.4} />
          </a>
        </div>
      </div>
    </section>
  );
}
