import ContactInformation from "./contact-information";
import ContactForm from "./contact-form";
import { Suspense } from "react";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function MessageForm({ searchParams }: { searchParams?: SearchParams }) {
  const params = searchParams ? await searchParams : {};
  const orderNumber = typeof params.order === "string" && /^RR-[A-F0-9]{16}$/.test(params.order) ? params.order : "";
  return <ContactForm orderNumber={orderNumber} inquiry={params.inquiry === "order" || orderNumber ? "order" : "general"} cancellation={params.request === "cancellation"} />;
}

export default function ContactDetails({ searchParams }: { searchParams?: SearchParams }) {
  return (
    <section
      aria-label="Contact details and message form"
      className="bg-cream py-14 md:py-20 lg:py-24"
    >
      <div className="container grid max-w-[1224px] items-center gap-12 md:grid-cols-2 md:gap-6">
        <ContactInformation />
        <Suspense fallback={<div role="status" className="min-h-[640px] content-center border border-line p-6 text-xs text-muted">Preparing your message form…</div>}><MessageForm searchParams={searchParams} /></Suspense>
      </div>
    </section>
  );
}
