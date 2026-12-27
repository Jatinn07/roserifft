import Image from "next/image";
import entrance from "@/components/common/page-entrance.module.css";

export default function ContactHero() {
  return (
    <section className={`${entrance.contactHero} h-svh bg-blush pb-5 pt-28 md:pb-8 md:pt-32`}>
      <div className={`${entrance.contactGrid} container grid h-full min-h-0 max-w-[1224px] grid-rows-[auto_minmax(0,1fr)] gap-5 md:grid-cols-2 md:grid-rows-1 md:gap-0`}>
        <div className="flex min-w-0 flex-col justify-between md:pr-8 lg:pr-16">
          <div className={`${entrance.contactIntro} my-auto`} data-contact-intro>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-accent">
              Get in touch
            </p>
            <h1 className="mt-4 font-display text-[clamp(28px,5svh,40px)] leading-[1.12] tracking-[-1px] md:text-[clamp(36px,6svh,48px)] lg:-mr-8 lg:text-[clamp(40px,6svh,64px)]">
              We’re here to help
              <br className="hidden xl:block" /> you find your piece.
            </h1>
            <p className="mt-4 max-w-[510px] text-xs leading-6 md:text-sm md:leading-7 lg:text-base lg:leading-8">
              Whether you have a question about an order, sizing, custom
              commissions, or choosing your next piece, our team is here
              to assist you.
            </p>
          </div>
          <p
            className="mt-4 text-[10px] leading-5 text-muted md:text-xs md:leading-6"
            data-contact-reveal
          >
            Include your order reference so our team can help you more quickly.
          </p>
        </div>
        <div
          className={`${entrance.contactImage} relative min-h-0 overflow-hidden rounded-card`}
          data-contact-image
        >
          <Image
            src="/Contact/hero.png"
            alt="Jewellery consultations beside a sunlit window, with Rose Rift pieces and flowers"
            fill
            preload
            quality={90}
            sizes="(max-width: 767px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
