import { storeInfo } from "@/lib/store-info";

const contacts = [
  {
    title: "Customer Care",
    description: "For orders, delivery, returns and account support.",
  },
  {
    title: "Online Consultations",
    description: "Request a personal jewellery consultation through our team.",
  },
  {
    title: "Custom & Bespoke",
    description: "Share an idea or ask about a special commission. Availability is confirmed before ordering.",
  },
];

export default function ContactInformation() {
  return (
    <div className="max-w-[480px]" data-contact-reveal>
      <h2 className="font-display text-[36px] leading-tight tracking-[-0.5px] lg:text-[48px]">
        Contact Information
      </h2>
      <div className="mt-9 space-y-9 lg:mt-10 lg:space-y-10">
        {contacts.map((contact) => (
          <div key={contact.title}>
            <h3 className="mb-3 text-sm font-semibold lg:text-base">
              {contact.title}
            </h3>
            <a
              href={`mailto:${storeInfo.email}`}
              className="text-sm leading-7 transition-colors hover:text-accent"
            >
              {storeInfo.email}
            </a>
            <a href={storeInfo.phoneHref} className="block text-sm leading-7 transition-colors hover:text-accent">{storeInfo.phone}</a>
            <p className="mt-1 text-sm leading-7">{contact.description}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 border-t border-line pt-6 text-xs leading-6 text-muted">
        {storeInfo.location}. Send an enquiry below and our team will help you with the next steps.
      </p>
    </div>
  );
}
