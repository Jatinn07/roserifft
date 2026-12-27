import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";
import Footer from "@/components/common/footer";
import ProductCard from "@/components/common/product-card";
import ProductDetails from "@/components/product/product-details";
import ProductGallery from "@/components/product/product-gallery";
import { products } from "@/components/product/products";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) return { title: "Piece not found — Rose Rift" };
  return {
    title: `${product.name} — Rose Rift`,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const related = products
    .filter((item) => item.slug !== slug)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);


  return (
    <>
      <main className="pt-28 md:pt-32">
        <div className="container">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted md:mb-8">
            <Link href="/" className="transition-colors hover:text-wine">Home</Link>
            <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
            <Link href="/collections" className="transition-colors hover:text-wine">Collections</Link>
            <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
            <Link href={`/collections?category=${product.category.toLowerCase()}`} className="transition-colors hover:text-wine">{product.category}</Link>
            <ChevronRight size={11} strokeWidth={1.2} aria-hidden="true" />
            <span aria-current="page" className="text-ink">{product.name}</span>
          </nav>
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10 xl:gap-14">
            <ProductGallery name={product.name} images={product.gallery} />
            <ProductDetails key={product.slug} product={product} />
          </div>
          <section aria-labelledby="product-description" className="my-12 grid gap-6 border-t border-line pt-9 md:my-16 md:grid-cols-[0.7fr_1.3fr] md:gap-14 md:pt-12">
            <h2 id="product-description" className="font-display text-[32px] leading-tight md:text-[38px]">About the piece.</h2>
            <div>
              <div className="max-w-2xl space-y-4">
                {product.description.split("\n\n").map((paragraph) => <p key={paragraph} className="text-[13px] leading-7 text-muted">{paragraph}</p>)}
              </div>

            </div>
          </section>
          <section className="pb-16 md:pb-24" aria-labelledby="related-heading">
            <div className="mb-7 flex items-end justify-between gap-5 md:mb-9">
              <div>
                <p className="mb-3 text-[9px] uppercase tracking-[0.2em] text-muted">Continue your discovery</p>
                <h2 id="related-heading" className="font-display text-[32px] leading-tight md:text-[44px]">A few more to fall for.</h2>
              </div>
              <Link href="/collections" aria-label="Explore all jewellery" className="mb-1 flex shrink-0 items-center gap-3 border-b border-accent/40 pb-1.5 text-[10px] uppercase tracking-wider">
                <span className="hidden sm:inline">Explore the edit</span>
                <ArrowUpRight size={17} strokeWidth={1.3} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4 md:gap-6">
              {related.map((item) => <ProductCard key={item.slug} {...item} showCartButton sizes="(max-width: 767px) 45vw, 23vw" />)}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
