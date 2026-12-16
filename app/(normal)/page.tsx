import { CartProvider } from "@/components/common/cart-provider";
import Header from "@/components/common/header";
import Hero from "@/components/home/hero";
import Categories from "@/components/home/categories";
import MostLoved from "@/components/home/most-loved";
import NewArrivals from "@/components/home/new-arrivals";
import StyleEdit from "@/components/home/style-edit";
import Craftsmanship from "@/components/home/craftsmanship";
import Reviews from "@/components/home/reviews";
import Instagram from "@/components/home/instagram";
import Faq from "@/components/home/faq";
import HomeAnimations from "@/components/home/home-animations";
import Footer from "@/components/common/footer";

export default function Home() {
  return (
    <CartProvider>
      <Header />
      <a
        href="#categories"
        className="sr-only fixed left-4 top-8 z-50 bg-cream px-4 py-3 text-sm focus:not-sr-only"
      >
        Skip to collections
      </a>
      <main>
        <Hero />
        <Categories />
        <MostLoved />
        <NewArrivals />
        <StyleEdit />
        <Craftsmanship />
        <Reviews />
        <Instagram />
        <Faq />
      </main>
      <Footer />
      <HomeAnimations />
    </CartProvider>
  );
}
