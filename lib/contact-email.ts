export const inquiryTypes: Record<string, string> = {
  general: "General Inquiry",
  order: "Order & Shipping",
  custom: "Custom Commissions",
  press: "Press & Partnerships",
};

export type ContactMessage = { name: string; email: string; orderNumber: string; inquiry: string; message: string };

export function parseContactMessage(body: unknown): ContactMessage | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const input = body as Record<string, unknown>;
  const text = (key: string) => typeof input[key] === "string" ? (input[key] as string).trim() : "";
  const values = { name: text("name"), email: text("email"), orderNumber: text("orderNumber"), inquiry: text("inquiry"), message: text("message") };
  if (!values.name || values.name.length > 120 || /[\r\n]/.test(values.name)) return null;
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return null;
  if (values.orderNumber.length > 80 || !Object.hasOwn(inquiryTypes, values.inquiry)) return null;
  if (!values.message || values.message.length > 5000) return null;
  return values;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function contactEmail(message: ContactMessage) {
  const rows = [
    ["Name", message.name],
    ["Email", message.email],
    ["Inquiry", inquiryTypes[message.inquiry]],
    ["Order number", message.orderNumber || "Not provided"],
  ];
  return {
    subject: `Rose Rift — ${inquiryTypes[message.inquiry]}`,
    text: `${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nMessage:\n${message.message}`,
    html: `<div style="background:#fff2f0;padding:32px;color:#35191e;font-family:Arial,sans-serif"><div style="max-width:600px;margin:auto"><p style="font-size:11px;letter-spacing:2px;color:#76585a">ROSE RIFT</p><h1 style="font-family:Georgia,serif;font-size:30px;font-weight:normal">A new message</h1><table style="width:100%;font-size:14px;border-collapse:collapse">${rows.map(([label, value]) => `<tr><td style="padding:10px 16px 10px 0;color:#76585a;vertical-align:top">${label}</td><td style="padding:10px 0">${escapeHtml(value)}</td></tr>`).join("")}</table><div style="margin-top:24px;padding-top:24px;border-top:1px solid #edc9ca;font-size:14px;line-height:1.8;white-space:pre-wrap">${escapeHtml(message.message)}</div></div></div>`,
  };
}
