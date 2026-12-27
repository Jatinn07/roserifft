import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";
import { requireUser } from "@/lib/server/account";
import { apiError, HttpError, json, readBody } from "@/lib/server/http";
import { orderResponse } from "@/lib/server/orders";
import { ownedOrder, parsePayment, syncPayment } from "@/lib/server/payments";
import { getRazorpay, razorpayConfig } from "@/lib/server/razorpay";
import { rupeesToPaise } from "@/lib/money";

export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    const user = await requireUser();
    const order = await ownedOrder(user.id, body.reference);
    if (order.paymentMethod !== "online" || !order.razorpayOrderId || body.razorpay_order_id !== order.razorpayOrderId
      || typeof body.razorpay_payment_id !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(body.razorpay_payment_id)
      || typeof body.razorpay_signature !== "string" || !/^[a-f0-9]{64}$/.test(body.razorpay_signature)) {
      throw new HttpError(400, "Invalid payment confirmation.");
    }
    if (!validatePaymentVerification({ order_id: order.razorpayOrderId, payment_id: body.razorpay_payment_id }, body.razorpay_signature, razorpayConfig().keySecret)) {
      throw new HttpError(400, "We couldn’t verify this payment signature.");
    }
    const client = getRazorpay();
    let payment = await client.payments.fetch(body.razorpay_payment_id);
    const details = parsePayment(payment);
    if (details.orderId !== order.razorpayOrderId || details.amount !== rupeesToPaise(order.total)) throw new HttpError(400, "Payment does not match this order.");
    if (payment.status === "authorized") {
      try { payment = await client.payments.capture(payment.id, details.amount, "INR"); }
      catch { payment = await client.payments.fetch(payment.id); }
    }
    const saved = await syncPayment(payment);
    if (!saved) throw new HttpError(404, "This order could not be found.");
    return json(orderResponse(saved));
  } catch (error) { return apiError(error); }
}
