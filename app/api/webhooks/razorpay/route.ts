import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils";
import { apiError, HttpError, json } from "@/lib/server/http";
import { syncPayment } from "@/lib/server/payments";
import { getRazorpay } from "@/lib/server/razorpay";

export async function POST(request: Request) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new HttpError(503, "Payment webhook is not configured.");
    const signature = request.headers.get("x-razorpay-signature");
    const raw = await request.text();
    if (raw.length > 100000) throw new HttpError(413, "Webhook payload is too large.");
    if (!signature || !/^[a-f0-9]{64}$/.test(signature) || !validateWebhookSignature(raw, signature, secret)) throw new HttpError(400, "Invalid webhook signature.");
    let event: { event?: string; payload?: { payment?: { entity?: unknown }; refund?: { entity?: { payment_id?: unknown } } } };
    try {
      event = JSON.parse(raw);
      if (!event || typeof event !== "object" || typeof event.event !== "string") throw new Error();
    } catch { throw new HttpError(400, "Invalid webhook payload."); }
    if (["payment.captured", "payment.failed", "order.paid"].includes(event.event)) {
      await syncPayment(event.payload?.payment?.entity);
    } else if (event.event === "refund.processed") {
      const paymentId = event.payload?.refund?.entity?.payment_id;
      if (typeof paymentId !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(paymentId)) throw new HttpError(400, "Invalid refund payment.");
      await syncPayment(await getRazorpay().payments.fetch(paymentId));
    }
    return json({ received: true });
  } catch (error) { return apiError(error); }
}
