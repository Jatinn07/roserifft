"use client";

import { useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";

const fieldClass =
  "h-12 w-full rounded-[10px] border border-line bg-transparent px-4 text-sm transition-colors focus:border-accent";

export default function ContactForm({ orderNumber = "", inquiry = "general", cancellation = false }: { orderNumber?: string; inquiry?: "general" | "order"; cancellation?: boolean }) {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setStatus("");
    setPending(true);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json();
      if (!response.ok) {
        setStatus(typeof result.error === "string" ? result.error : "Your message could not be sent. Please try again.");
        return;
      }
      setStatus("Thank you. Your message has been sent to the Rose Rift team.");
      form.reset();
    } catch {
      setStatus("Your message could not be sent. Please check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      onChange={() => !pending && status && setStatus("")}
      aria-busy={pending}
      className="rounded-2xl border border-line bg-cream p-6 shadow-[0_12px_30px_-12px_#76585a40] sm:p-8 lg:p-11"
      data-contact-reveal
    >
      <h2 className="mb-7 font-display text-[32px] leading-tight lg:text-[40px]">
        Send Us a Message
      </h2>
      <fieldset disabled={pending} className="space-y-5">
        <div className="hidden" aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <div>
          <label
            htmlFor="contact-name"
            className="mb-2 block text-xs font-semibold"
          >
            Full Name
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-2 block text-xs font-semibold"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="contact-order"
            className="mb-2 block text-xs font-semibold"
          >
            Order Number <span className="font-normal">(Optional)</span>
          </label>
          <input
            id="contact-order"
            name="orderNumber"
            defaultValue={orderNumber}
            maxLength={80}
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="contact-inquiry"
            className="mb-2 block text-xs font-semibold"
          >
            Inquiry Type
          </label>
          <div className="relative">
            <select
              id="contact-inquiry"
              name="inquiry"
              defaultValue={inquiry}
              className={`${fieldClass} appearance-none pr-10`}
            >
              <option value="general">General Inquiry</option>
              <option value="order">Order &amp; Shipping</option>
              <option value="custom">Custom Commissions</option>
              <option value="press">Press &amp; Partnerships</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              size={16}
              strokeWidth={1.3}
              className="pointer-events-none absolute right-4 top-4 text-muted"
            />
          </div>
        </div>
        <div>
          <label
            htmlFor="contact-message"
            className="mb-2 block text-xs font-semibold"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            defaultValue={cancellation && orderNumber ? `I would like to request cancellation of order ${orderNumber}. Please let me know the next steps.` : ""}
            required
            maxLength={5000}
            rows={5}
            className="min-h-32 w-full resize-y rounded-[10px] border border-line bg-transparent px-4 py-3 text-sm leading-6 transition-colors focus:border-accent"
          />
        </div>
      </fieldset>
      <button
        type="submit"
        disabled={pending}
        className="mt-6 flex h-12 w-full items-center justify-center rounded-card bg-wine px-5 text-xs font-medium uppercase tracking-wide text-cream transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send Message"}
      </button>
      {status && (
        <p role="status" className="mt-4 text-xs leading-6 text-muted">
          {status}
        </p>
      )}
    </form>
  );
}
