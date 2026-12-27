import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const categories = [
  { name: "Earrings", image: "earring" },
  { name: "Necklaces", image: "necklace" },
  { name: "Rings", image: "rings" },
  { name: "Bracelets", image: "bracelets" },
];

export default function Categories() {
  return (
    <section
      id="categories"
      aria-label="Shop by category"
      className="container grid grid-cols-2 gap-3 pt-10 md:gap-5 lg:grid-cols-4"
    >
      {categories.map((category) => (
        <Link
          key={category.name}
          id={category.name.toLowerCase()}
          href={`/collections?category=${category.name.toLowerCase()}`}
          className="group relative aspect-[305/380] overflow-hidden rounded-card"
          data-reveal
        >
          <Image
            quality={90}
            src={`/home/${category.image}.png`}
            alt={`${category.name} collection`}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-wine/80 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-4 text-white md:px-6">
            <h2 className="text-[10px] tracking-widest uppercase sm:text-sm">
              {category.name}
            </h2>
            <span className="flex h-7 w-8 items-center justify-center transition-transform duration-300 group-hover:translate-x-1">
              <ArrowRight size={22} strokeWidth={1.3} />
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}
