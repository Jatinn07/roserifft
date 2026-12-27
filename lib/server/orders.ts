import "server-only";
import { randomBytes } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, orderItems } from "@/db/schema/orders";
import { users, userAddresses } from "@/db/schema/users";
import { validId } from "@/lib/account-validation";
import { checkoutItems } from "@/lib/checkout-validation";
import type { CheckoutResult } from "@/lib/checkout-types";
import { paiseToRupees, rupeesToPaise } from "@/lib/money";
import { products } from "@/components/product/products";
import { giftPackagingPrice } from "@/components/checkout/checkout-order";
import { addressResponse } from "./account";
import { HttpError } from "./http";
import { getRazorpay, razorpayConfig } from "./razorpay";
import { reconcileOrder } from "./payments";

export function orderResponse(order: typeof orders.$inferSelect): CheckoutResult {
  return {
    reference: order.reference, status: order.status, paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus, total: order.total, currency: order.currency,
    confirmed: order.status !== "pending" && order.status !== "cancelled" && (order.paymentMethod === "delivery" || order.paymentStatus !== "pending"),
  };
}

export async function createOrder(user: typeof users.$inferSelect, body: Record<string, unknown>) {
  if (!user.isVerified) throw new HttpError(403, "Verify your sign-in email in your account before continuing.");
  if (!user.firstName || !user.mobile || !/^\+91[6-9][0-9]{9}$/.test(user.mobile)) throw new HttpError(400, "Complete your name and mobile number before continuing.");
  if (typeof body.addressId !== "string" || !validId(body.addressId)) throw new HttpError(400, "Choose a saved delivery address.");
  if (typeof body.checkoutKey !== "string" || !validId(body.checkoutKey)) throw new HttpError(400, "Refresh checkout and try again.");
  if (body.payment !== "online" && body.payment !== "delivery") throw new HttpError(400, "Choose a payment option.");
  if (body.payment === "online") razorpayConfig();
  let items: ReturnType<typeof checkoutItems>;
  try { items = checkoutItems(body.items); } catch (error) { throw new HttpError(400, (error as Error).message); }
  const db = getDb();
  const [address] = await db.select().from(userAddresses).where(and(eq(userAddresses.id, body.addressId), eq(userAddresses.userId, user.id)));
  if (!address) throw new HttpError(404, "This delivery address is no longer available. Choose another address.");
  const delivery = addressResponse(address);
  const addressId = delivery.id;
  const shippingAddress = {
    name: delivery.name, phone: delivery.phone, street: delivery.street, apartment: delivery.apartment,
    city: delivery.city, state: delivery.state, pincode: delivery.pincode, countryCode: delivery.countryCode ?? "IN",
  };
  const lines = items.map((item, position) => {
    const product = products.find((product) => product.name === item.name)!;
    const unitPrice = rupeesToPaise(product.price.replaceAll(",", ""));
    const giftPrice = item.giftWrap ? rupeesToPaise(String(giftPackagingPrice)) : 0;
    return {
      position, productSlug: product.slug, productSku: product.sku, productName: product.name, productImage: product.image,
      finish: item.finish!, size: item.size ?? null, quantity: item.quantity, unitPrice: paiseToRupees(unitPrice),
      giftWrap: Boolean(item.giftWrap), giftWrapUnitPrice: paiseToRupees(giftPrice), total: paiseToRupees((unitPrice + giftPrice) * item.quantity),
    };
  });
  const subtotal = lines.reduce((sum, item) => sum + rupeesToPaise(item.unitPrice) * item.quantity, 0);
  const giftPackaging = lines.reduce((sum, item) => sum + rupeesToPaise(item.giftWrapUnitPrice) * item.quantity, 0);
  const total = paiseToRupees(subtotal + giftPackaging);
  const order = await db.transaction(async (tx) => {
    const [created] = await tx.insert(orders).values({
      reference: `RR-${randomBytes(8).toString("hex").toUpperCase()}`, checkoutKey: body.checkoutKey as string,
      userId: user.id, addressId, customerName: [user.firstName, user.lastName].filter(Boolean).join(" "),
      customerEmail: user.email, customerMobile: user.mobile, shippingAddress,
      paymentMethod: body.payment as "online" | "delivery", status: body.payment === "delivery" ? "confirmed" : "pending",
      subtotal: paiseToRupees(subtotal), giftPackaging: paiseToRupees(giftPackaging), total,
    }).onConflictDoNothing({ target: orders.checkoutKey }).returning();
    if (created) {
      await tx.insert(orderItems).values(lines.map((line) => ({ ...line, orderId: created.id })));
      return created;
    }
    const [existing] = await tx.select().from(orders).where(eq(orders.checkoutKey, body.checkoutKey as string));
    if (!existing || existing.userId !== user.id) throw new HttpError(409, "Refresh checkout and try again.");
    const savedLines = await tx.select().from(orderItems).where(eq(orderItems.orderId, existing.id)).orderBy(asc(orderItems.position));
    const sameLines = savedLines.length === lines.length && lines.every((line, index) => Object.entries(line).every(([key, value]) => savedLines[index][key] === value));
    if (existing.paymentMethod !== body.payment || existing.addressId !== addressId || existing.total !== total || !sameLines
      || !Object.entries(shippingAddress).every(([key, value]) => existing.shippingAddress[key] === value)) {
      throw new HttpError(409, "Your selection has changed. Refresh checkout and try again.");
    }
    return existing;
  });
  if (order.paymentMethod === "delivery" || order.status === "cancelled") return orderResponse(order);
  const current = await reconcileOrder(order);
  if (current.paymentStatus !== "pending") return orderResponse(current);
  const ready = await db.transaction(async (tx) => {
    const [locked] = await tx.select().from(orders).where(eq(orders.id, order.id)).for("update");
    if (locked.razorpayOrderId) return locked;
    let remoteId: string;
    try {
      const remote = await getRazorpay().orders.create({ amount: rupeesToPaise(locked.total), currency: "INR", receipt: locked.reference, notes: { order_id: locked.id } });
      remoteId = remote.id;
    } catch { throw new HttpError(502, "We couldn’t start your payment. Please try again."); }
    const [saved] = await tx.update(orders).set({ razorpayOrderId: remoteId }).where(eq(orders.id, locked.id)).returning();
    return saved;
  });
  return {
    ...orderResponse(ready),
    checkout: { key: razorpayConfig().keyId, orderId: ready.razorpayOrderId!, amount: rupeesToPaise(ready.total), name: ready.customerName, email: ready.customerEmail, contact: ready.customerMobile },
  } satisfies CheckoutResult;
}
