import type { Metadata } from "next";
import ContactHero from "@/components/contact/contact-hero";
import ContactDetails from "@/components/contact/contact-details";
import Atelier from "@/components/contact/atelier";
import ContactFaq from "@/components/contact/contact-faq";
import ContactInstagram from "@/components/contact/contact-instagram";
import ContactAnimations from "@/components/contact/contact-animations";
import Footer from "@/components/common/footer";

export const metadata: Metadata = {
  title: "Contact — Rose Rift",
  description:
    "Get in touch with Rose Rift for order enquiries, sizing, custom commissions, and private atelier consultations.",
};

export default function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <main id="contact-content">
        <ContactHero />
        <ContactDetails searchParams={searchParams} />
        <Atelier />
        <ContactFaq />
        <ContactInstagram />
      </main>
      <div className="bg-cream">
        <Footer />
      </div>
      <ContactAnimations />
    </>
  );
}
