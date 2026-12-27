"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const questions = [
  {
    question: "What is your return policy?",
    answer:
      "Contact Customer Care within 7 days of delivery for an eligible unused-item return. Hygiene and custom-item restrictions apply to change-of-mind returns; your statutory rights remain protected. See our Returns & Cancellations policy for the full process.",
  },
  {
    question: "Do you offer international shipping?",
    answer:
      "Website checkout currently accepts Indian delivery addresses. Contact Customer Care before placing an order for another country.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery timing depends on your location and the item you choose. Please confirm the estimated delivery date before placing an order.",
  },
  {
    question: "Is the jewellery hypoallergenic?",
    answer:
      "Materials vary by piece. If you have a metal sensitivity, please confirm the materials of your chosen piece before purchasing.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section
      id="faq"
      className="container py-12 md:py-14 lg:py-16"
    >
      <div className="grid gap-7 md:grid-cols-[32%_1fr] md:gap-0" data-reveal>
        <div className="md:py-4 md:pr-8 lg:pr-12">
          <h2 className="font-display text-[40px] leading-[1.12] md:text-[clamp(30px,3.2vw,46px)]">
            A Few Things.
            <br />
            Answered.
          </h2>
          <p className="mt-3 max-w-[240px] text-[13px] leading-5 text-muted">
            Find quick answers to your most common questions.
          </p>
        </div>
        <div className="relative md:pl-8 lg:pl-12">
          <span
            aria-hidden="true"
            className="absolute inset-y-4 left-0 hidden w-px bg-line md:block"
          />
          {questions.map((item, index) => (
            <div key={item.question} className="border-b border-line">
              <h3>
                <button
                  id={`faq-question-${index}`}
                  aria-expanded={open === index}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpen(open === index ? null : index)}
                  className="flex min-h-[54px] w-full items-center justify-between gap-5 py-4 text-left text-[13px]"
                >
                  {item.question}
                  {open === index ? (
                    <Minus size={17} strokeWidth={1.2} className="shrink-0" />
                  ) : (
                    <Plus size={17} strokeWidth={1.2} className="shrink-0" />
                  )}
                </button>
              </h3>
              <div
                id={`faq-answer-${index}`}
                role="region"
                aria-labelledby={`faq-question-${index}`}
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
