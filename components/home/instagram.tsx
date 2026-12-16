import Image from "next/image";
import { InstagramIcon } from "@/components/common/social-icons";

const photos = [
  {
    image: "instacard1",
    alt: "A delicate pendant, styled your way",
    rotation: "-rotate-6",
  },
  {
    image: "instacard2",
    alt: "The signature Rose Rift jewellery box",
    rotation: "rotate-4",
  },
  {
    image: "instacard3",
    alt: "Rose Rift earrings with a blush silk dress",
    rotation: "-rotate-4",
  },
];

export default function Instagram() {
  return (
    <section
      id="instagram"
      aria-label="Follow Rose Rift on Instagram"
      className="relative overflow-hidden py-10 lg:h-[400px] lg:py-0"
    >
      <Image
        quality={90}
        src="/home/insta_bg.png"
        alt=""
        fill
        sizes="(max-width: 1023px) 1700px, 100vw"
        className="object-cover object-left lg:object-center"
      />
      <div className="container relative grid items-center gap-7 lg:h-full lg:grid-cols-[380px_1fr] lg:gap-14">
        <div data-reveal>
          <p className="flex items-center gap-3 text-xs">
            <InstagramIcon size={18} strokeWidth={1.4} />
            Follow us on Instagram
          </p>
          <a
            href="https://www.instagram.com/roserift/"
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex items-center gap-3 text-xl"
          >
            <InstagramIcon
              size={24}
              strokeWidth={1.4}
              className="text-accent"
            />
            @roserift
          </a>
          <a
            href="https://www.instagram.com/roserift/"
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex h-11 w-[150px] items-center justify-center rounded-full border border-ink text-[11px] font-semibold uppercase transition-colors hover:bg-wine hover:text-white"
          >
            Follow
          </a>
        </div>
        <div className="relative grid grid-cols-3 gap-2 px-0 pb-4 pt-3 sm:gap-6 lg:gap-9">
          {photos.map((photo) => (
            <a
              key={photo.image}
              href="https://www.instagram.com/roserift/"
              target="_blank"
              rel="noreferrer"
              className={`relative aspect-[110/145] lg:aspect-[245/320] overflow-hidden rounded-card border border-frame bg-white p-1 transition-transform duration-500 hover:rotate-0 sm:p-2.5 ${photo.rotation}`}
              data-reveal
            >
              <div className="relative h-full w-full overflow-hidden rounded-sm">
                <Image
                  quality={90}
                  src={`/home/${photo.image}.png`}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 1024px) 30vw, 18vw"
                  className="object-cover"
                />
              </div>
            </a>
          ))}
          <span
            aria-hidden="true"
            className="absolute hidden lg:block -bottom-2 -left-5 h-4 w-6 -rotate-35 rounded-full bg-petal"
          />
          <span
            aria-hidden="true"
            className="absolute hidden lg:block -top-2 right-[35%] h-3 w-5 -rotate-30 rounded-full bg-petal"
          />
          <span
            aria-hidden="true"
            className="absolute hidden lg:block -bottom-2 left-[32%] h-5 w-3 -rotate-25 rounded-full bg-petal"
          />
        </div>
      </div>
    </section>
  );
}
