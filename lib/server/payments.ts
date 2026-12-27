import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, payments } from "@/db/schema/orders";
import { paiseToRupees, rupeesToPaise } from "@/lib/money";
import { HttpError } from "./http";
import { getRazorpay } from "./razorpay";

export function parsePayment(input: unknown) {
  const value = input as Record<string, unknown>;
  if (!value || typeof value !== "object" || typeof value.id !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(value.id)
    || typeof value.order_id !== "string" || !/^order_[a-zA-Z0-9]+$/.test(value.order_id)
    || !Number.isSafeInteger(value.amount) || Number(value.amount) <= 0 || value.currency !== "INR"
    || !["created", "authorized", "captured", "failed", "refunded"].includes(String(value.status))) {
    throw new HttpError(400, "Invalid payment details.");
  }
  const refunded = value.amount_refunded ?? 0;
  if (!Number.isSafeInteger(refunded) || Number(refunded) < 0 || Number(refunded) > Number(value.amount)) throw new HttpError(400, "Invalid refund amount.");
  return {
    id: value.id,
    orderId: value.order_id,
    amount: Number(value.amount),
    refunded: Number(refunded),
    status: value.status as typeof payments.$inferSelect.status,
    method: typeof value.method === "string" ? value.method.slice(0, 30) : null,
    failureCode: typeof value.error_code === "string" ? value.error_code.slice(0, 100) : null,
    failureDescription: typeof value.error_description === "string" ? value.error_description.slice(0, 1000) : null,
  };
}

export function paymentValues(payment: ReturnType<typeof parsePayment>, existing?: typeof payments.$inferSelect) {
  const captured = payment.status === "captured" || payment.status === "refunded" || Boolean(existing?.capturedAt);
  const refunded = Math.max(payment.refunded, existing ? rupeesToPaise(existing.refundedAmount) : 0);
  return {
    razorpayPaymentId: payment.id,
    status: captured ? refunded === payment.amount ? "refunded" as const : "captured" as const : payment.status,
    method: payment.method ?? existing?.method, currency: "INR", amount: paiseToRupees(payment.amount),
    refundedAmount: paiseToRupees(refunded), failureCode: captured ? null : payment.failureCode,
    failureDescription: captured ? null : payment.failureDescription,
    verifiedAt: new Date(), capturedAt: captured ? existing?.capturedAt ?? new Date() : null,
  };
}

export async function syncPayment(input: unknown) {
  const payment = parsePayment(input);
  return getDb().transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.razorpayOrderId, payment.orderId)).for("update");
    if (!order) return null;
    if (order.paymentMethod !== "online" || rupeesToPaise(order.total) !== payment.amount) throw new HttpError(400, "Payment does not match this order.");
    const [existing] = await tx.select().from(payments).where(eq(payments.razorpayPaymentId, payment.id));
    if (existing && existing.orderId !== order.id) throw new HttpError(409, "Payment is already linked to another order.");
    const values = { ...paymentValues(payment, existing), orderId: order.id };
    if (existing) await tx.update(payments).set(values).where(eq(payments.id, existing.id));
    else await tx.insert(payments).values(values);
    if (!values.capturedAt) return order;
    const refunded = rupeesToPaise(values.refundedAmount);
    const [saved] = await tx.update(orders).set({
      paymentStatus: refunded === payment.amount ? "refunded" : refunded > 0 ? "partially_refunded" : "paid",
      status: order.status === "pending" ? "confirmed" : order.status,
      paidAt: order.paidAt ?? new Date(),
    }).where(eq(orders.id, order.id)).returning();
    return saved;
  });
}

export async function reconcileOrder(order: typeof orders.$inferSelect) {
  if (order.paymentMethod !== "online" || !order.razorpayOrderId || order.paymentStatus !== "pending") return order;
  const result = await getRazorpay().orders.fetchPayments(order.razorpayOrderId);
  const captured = result.items.find((payment) => payment.status === "captured" || payment.status === "refunded");
  return captured ? await syncPayment(captured) ?? order : order;
}

export async function ownedOrder(userId: string, reference: unknown) {
  if (typeof reference !== "string" || !/^RR-[A-F0-9]{16}$/.test(reference)) throw new HttpError(400, "Choose a valid order.");
  const [order] = await getDb().select().from(orders).where(and(eq(orders.userId, userId), eq(orders.reference, reference)));
  if (!order) throw new HttpError(404, "This order could not be found.");
  return order;
}
