import { InstagramIcon } from "./social-icons";
import Logo from "./logo";
import { storeInfo } from "@/lib/store-info";

const groups = [
  {
    title: "Shop",
    links: [
      { name: "New In", href: "/collections?edit=new-arrivals" },
      { name: "Collections", href: "/collections" },
      { name: "Bestsellers", href: "/collections?edit=most-loved" },
      { name: "Wishlist", href: "/wishlist" },
    ],
  },
  {
    title: "Help",
    links: [
      { name: "Contact", href: "/contact" },
      { name: "FAQs", href: "/#faq" },
      { name: "Shipping", href: "/#faq-question-2" },
      { name: storeInfo.email, href: `mailto:${storeInfo.email}` },
      { name: storeInfo.phone, href: storeInfo.phoneHref },
    ],
  },
  {
    title: "About",
    links: [
      { name: "Our Story", href: "/#craftsmanship" },
      { name: "Get in Touch", href: "/contact" },
      { name: "Instagram", href: "https://www.instagram.com/roserift/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy", href: "/privacy-policy" },
      { name: "Terms", href: "/terms-and-conditions" },
      { name: "Returns", href: "/returns-policy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      id="footer"
      className="container border-t border-line pt-8 lg:border-t-0 lg:pt-12"
    >
      <div className="grid gap-8 pb-8 sm:grid-cols-[auto_1fr] xl:grid-cols-[160px_minmax(0,1fr)_64px] xl:gap-10 xl:pb-10">
        <div
          className="flex items-start justify-center sm:justify-start xl:border-r xl:border-line xl:pr-8"
          data-reveal
        >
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
        <div className="flex justify-self-center sm:col-start-2 sm:row-start-1 sm:justify-self-end xl:col-start-auto xl:row-start-auto xl:border-l xl:border-line xl:pl-5">
          <div
            className="flex text-accent"
            data-reveal
          >
            <a
              href="https://www.instagram.com/roserift/"
              target="_blank"
              rel="noreferrer"
              aria-label="Rose Rift on Instagram"
              className="flex size-11 items-center justify-center"
            >
              <InstagramIcon size={20} strokeWidth={1.5} />
            </a>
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
