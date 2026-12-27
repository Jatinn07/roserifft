import Image from "next/image";

const photos = [
  {
    image: "insta1",
    alt: "Rose Rift earrings presented in a burgundy jewellery box",
  },
  {
    image: "insta2",
    alt: "Floral statement earrings styled with burgundy silk",
  },
  { image: "insta3", alt: "A jewellery designer sketching a bespoke piece" },
  {
    image: "insta4",
    alt: "Rose Rift earrings and a delicate necklace on ivory silk",
  },
];

export default function ContactInstagram() {
  return (
    <section
      aria-labelledby="contact-instagram-heading"
      className="bg-blush py-14 md:py-20 lg:py-24"
    >
      <div className="container max-w-[1224px]">
        <div className="text-center" data-contact-reveal>
          <h2
            id="contact-instagram-heading"
            className="font-display text-[28px] leading-tight md:text-[36px]"
          >
            Follow our journey on Instagram
          </h2>
          <a
            href="https://www.instagram.com/roserift/"
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block font-script text-[30px] italic text-accent md:text-[36px]"
          >
            @roserift
          </a>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-4 md:mt-10 md:grid-cols-4 md:gap-6">
          {photos.map((photo) => (
            <a
              key={photo.image}
              href="https://www.instagram.com/roserift/"
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square overflow-hidden rounded-card"
              data-contact-reveal
            >
              <Image
                src={`/Contact/${photo.image}.png`}
                alt={photo.alt}
                fill
                quality={90}
                sizes="(max-width: 767px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
