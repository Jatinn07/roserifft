import { Resend } from "resend";
import { contactEmail, parseContactMessage } from "@/lib/contact-email";

const submissions = new Map<string, { count: number; expires: number }>();
const windowMs = 10 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(request.url).host) {
      return Response.json({ error: "This request is not allowed." }, { status: 403 });
    }
    const raw = await request.text();
    if (raw.length > 12000) return Response.json({ error: "Your message is too long." }, { status: 413 });

    let body: unknown;
    try { body = JSON.parse(raw); }
    catch { return Response.json({ error: "Please check your message and try again." }, { status: 400 }); }
    if (body && typeof body === "object" && "website" in body && body.website) return Response.json({ success: true });
    const message = parseContactMessage(body);
    if (!message) return Response.json({ error: "Please check your name, email, inquiry type, and message." }, { status: 400 });

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.RESEND_FROM_EMAIL?.trim();
    const to = process.env.CONTACT_TO_EMAIL?.trim();
    if (!apiKey || !from || !to) return Response.json({ error: "We’re unable to receive messages right now. Please try again later." }, { status: 503 });

    const now = Date.now();
    for (const [key, entry] of submissions) if (entry.expires <= now) submissions.delete(key);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const entry = submissions.get(ip);
    if (entry && entry.count >= 5) return Response.json({ error: "Please wait a few minutes before sending another message." }, { status: 429 });
    submissions.set(ip, { count: (entry?.count ?? 0) + 1, expires: entry?.expires ?? now + windowMs });

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({ from, to, replyTo: message.email, ...contactEmail(message) });
    if (error || !data?.id) return Response.json({ error: "Your message could not be sent. Please try again shortly." }, { status: 502 });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Your message could not be sent. Please try again shortly." }, { status: 500 });
  }
}
