import Image from "next/image";

export default function Atelier() {
  return (
    <section
      id="private-consultations"
      className="bg-blush py-14 md:py-20 lg:py-24"
    >
      <div className="container grid max-w-[1224px] items-center gap-9 md:grid-cols-2 md:gap-0">
        <div
          className="relative aspect-square overflow-hidden rounded-card"
          data-contact-reveal
        >
          <Image
            src="/Contact/atelier_experience.png"
            alt="Jewellery pieces arranged for a personal consultation"
            fill
            quality={90}
            sizes="(max-width: 767px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="md:pl-8 lg:pl-16" data-contact-reveal>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-accent">
            A personal introduction
          </p>
          <h2 className="mt-5 font-display text-[36px] leading-tight tracking-[-0.5px] lg:text-[48px]">
            Online Consultations
          </h2>
          <p className="mt-5 max-w-[520px] text-sm leading-7 lg:text-base lg:leading-8">
            Arrange a personal jewellery consultation online. Whether choosing
            a bridal piece, exploring a custom design, or finding the right
            gift, share your ideas and our team will confirm the options
            and appointment availability with you.
          </p>
          <a
            href="#contact-form"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-card bg-wine px-7 text-[11px] font-medium uppercase tracking-wide text-cream transition-colors hover:bg-accent"
          >
            Request a Consultation
          </a>
        </div>
      </div>
    </section>
  );
}
