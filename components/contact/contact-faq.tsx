"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const questions = [
  {
    question: "How long does shipping take?",
    answer:
      "Delivery estimates depend on your destination and the piece you choose. Contact our team with your order details for an estimated arrival date.",
  },
  {
    question: "Do you offer custom designs and engraving?",
    answer:
      "Share your ideas through the enquiry form. Our team can discuss custom design and engraving options for your chosen piece.",
  },
  {
    question: "What is your return and exchange policy?",
    answer:
      "Contact Customer Care within 7 days of delivery for an eligible unused-item return. Hygiene and custom-item restrictions apply to change-of-mind returns; statutory rights remain protected. Please read our Returns & Cancellations policy and contact us before sending a piece back.",
  },
  {
    question: "How should I care for my jewellery?",
    answer:
      "Keep your jewellery dry and store pieces separately in a soft pouch. Avoid contact with perfume and cleaning products, and gently wipe with a soft cloth after wearing.",
  },
];

export default function ContactFaq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="contact-faq" className="bg-cream py-14 md:py-20 lg:py-24">
      <div className="container grid max-w-[1224px] gap-8 md:grid-cols-[0.9fr_1.9fr] md:gap-12 lg:gap-16">
        <div data-contact-reveal>
          <h2 className="font-display text-[36px] leading-[1.15] tracking-[-0.5px] lg:text-[48px]">
            A Few Things,
            <br />
            Answered.
          </h2>
          <p className="mt-4 text-sm leading-6">
            Quick answers to common inquiries.
          </p>
        </div>
        <div className="border-t border-line" data-contact-reveal>
          {questions.map((item, index) => (
            <div key={item.question} className="border-b border-line">
              <h3>
                <button
                  id={`contact-faq-question-${index}`}
                  aria-expanded={open === index}
                  aria-controls={`contact-faq-answer-${index}`}
                  onClick={() => setOpen(open === index ? null : index)}
                  className="flex min-h-16 w-full items-center justify-between gap-5 py-4 text-left text-xs leading-6 lg:text-sm"
                >
                  {item.question}
                  {open === index ? (
                    <Minus size={18} strokeWidth={1.2} className="shrink-0" />
                  ) : (
                    <Plus size={18} strokeWidth={1.2} className="shrink-0" />
                  )}
                </button>
              </h3>
              <div
                id={`contact-faq-answer-${index}`}
                role="region"
                aria-labelledby={`contact-faq-question-${index}`}
                hidden={open !== index}
                className="pb-5 pr-8 text-xs leading-6 text-muted"
              >
                {item.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
