import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./social-icons";
import Logo from "./logo";

const groups = [
  {
    title: "Shop",
    links: [
      { name: "New In", href: "#new-arrivals" },
      { name: "Collections", href: "#categories" },
      { name: "Bestsellers", href: "#most-loved" },
    ],
  },
  {
    title: "Help",
    links: [
      { name: "Contact", href: "https://www.instagram.com/roserift/" },
      { name: "FAQs", href: "#faq" },
      { name: "Shipping", href: "#faq-question-2" },
    ],
  },
  {
    title: "About",
    links: [
      { name: "Our Story", href: "#craftsmanship" },
      { name: "Journal", href: "#craftsmanship" },
      { name: "Careers", href: "https://www.instagram.com/roserift/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy", href: "#faq" },
      { name: "Terms", href: "#faq" },
      { name: "Returns", href: "#faq-question-0" },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      id="footer"
      className="container border-t border-line pt-8 lg:border-t-0 lg:pt-12"
    >
      <div className="grid gap-8 pb-8 sm:grid-cols-[auto_1fr] xl:grid-cols-[160px_minmax(0,1fr)_260px] xl:gap-10 xl:pb-10">
        <div className="flex items-start justify-center sm:justify-start xl:border-r xl:border-line xl:pr-8" data-reveal>
          <Logo footer />
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:col-span-2 sm:row-start-2 sm:grid-cols-4 xl:col-span-1 xl:row-start-auto">
          {groups.map((group) => (
            <div key={group.title} data-reveal>
              <h2 className="mb-5 text-[11px] font-semibold uppercase text-accent">
                {group.title}
              </h2>
              <ul className="space-y-4">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-[12px] text-muted transition-colors hover:text-accent"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex w-full max-w-[260px] flex-col gap-5 justify-self-center sm:col-start-2 sm:row-start-1 sm:justify-self-end xl:col-start-auto xl:row-start-auto xl:max-w-none xl:border-l xl:border-line xl:pl-8">
          <div className="grid w-full grid-cols-4 gap-2 text-accent" data-reveal>
            <a
              href="https://www.instagram.com/roserift/"
              target="_blank"
              rel="noreferrer"
              aria-label="Rose Rift on Instagram"
              className="flex h-8 items-center justify-center"
            >
              <InstagramIcon size={20} strokeWidth={1.5} />
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-8 items-center justify-center"
            >
              <FacebookIcon size={18} strokeWidth={1.5} fill="currentColor" />
            </a>
            <a
              href="https://www.pinterest.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Pinterest"
              className="flex h-8 items-center justify-center"
            >
              <span className="flex size-5 items-center justify-center rounded-full border border-accent font-display text-lg italic leading-none">p</span>
            </a>
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-8 items-center justify-center"
            >
              <YoutubeIcon size={21} strokeWidth={1.5} />
            </a>
          </div>
          <div
            className="grid w-full grid-cols-4 gap-2"
            aria-label="Payment methods"
            data-reveal
          >
            <span className="flex h-8 items-center justify-center rounded-[5px] border border-line bg-white px-1 text-[11px] font-semibold text-blue-900">
              VISA
            </span>
            <span
              aria-label="Mastercard"
              className="flex h-8 items-center justify-center rounded-[5px] border border-line bg-white px-1"
            >
              <span className="size-[17px] rounded-full bg-red-600" />
              <span className="-ml-1.5 size-[17px] rounded-full bg-amber-400/90" />
            </span>
            <span className="flex h-8 items-center justify-center rounded-[5px] border border-line bg-white px-1 text-[11px] font-semibold">
              Pay
            </span>
            <span className="flex h-8 items-center justify-center rounded-[5px] border border-line bg-white px-1 text-[11px] font-semibold text-gray-600">
              G Pay
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-line py-5">
        <p className="text-[9px] text-muted">© ROSE RIFT 2026</p>
        <p className="font-script text-xl italic text-accent">
          Timeless. Always.
        </p>
      </div>
    </footer>
  );
}
