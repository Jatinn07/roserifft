import "server-only";
import { and, asc, count, desc, eq, inArray, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, orderItems, payments } from "@/db/schema/orders";
import type { CustomerOrderDetail, CustomerOrders, OrderFilter } from "@/lib/customer-orders";
import { ownedOrder } from "./payments";
import { HttpError } from "./http";

export function orderFilters(url: URL) {
  const filter = url.searchParams.get("filter") ?? "all";
  const page = url.searchParams.get("page") ?? "1";
  if (!["all", "active", "completed", "cancelled"].includes(filter) || !/^[1-9]\d{0,4}$/.test(page)) throw new HttpError(400, "Choose a valid order page.");
  return { filter: filter as OrderFilter, page: Number(page) };
}

export async function customerOrders(userId: string, filter: OrderFilter, page: number): Promise<CustomerOrders> {
  const db = getDb();
  const visibleOrders = and(eq(orders.userId, userId), or(eq(orders.paymentMethod, "delivery"), inArray(orders.paymentStatus, ["paid", "partially_refunded", "refunded"])));
  const [counts] = await db.select({
    all: count(),
    active: sql<number>`count(*) filter (where ${orders.status} in ('pending', 'confirmed', 'processing', 'shipped'))`.mapWith(Number),
    completed: sql<number>`count(*) filter (where ${orders.status} = 'delivered')`.mapWith(Number),
    cancelled: sql<number>`count(*) filter (where ${orders.status} = 'cancelled')`.mapWith(Number),
  }).from(orders).where(visibleOrders);
  const condition = filter === "active" ? inArray(orders.status, ["pending", "confirmed", "processing", "shipped"])
    : filter === "completed" ? eq(orders.status, "delivered") : filter === "cancelled" ? eq(orders.status, "cancelled") : undefined;
  const rows = await db.select({
    id: orders.id, reference: orders.reference, status: orders.status, paymentStatus: orders.paymentStatus,
    paymentMethod: orders.paymentMethod, total: orders.total, createdAt: orders.createdAt,
  }).from(orders).where(and(visibleOrders, condition)).orderBy(desc(orders.createdAt), desc(orders.id)).limit(11).offset((page - 1) * 10);
  const visible = rows.slice(0, 10);
  const items = visible.length ? await db.select({ orderId: orderItems.orderId, name: orderItems.productName, image: orderItems.productImage, quantity: orderItems.quantity })
    .from(orderItems).where(inArray(orderItems.orderId, visible.map((order) => order.id))).orderBy(asc(orderItems.position)) : [];
  return {
    orders: visible.map((order) => {
      const lines = items.filter((item) => item.orderId === order.id);
      return { reference: order.reference, status: order.status, paymentStatus: order.paymentStatus, paymentMethod: order.paymentMethod, total: order.total, createdAt: order.createdAt.toISOString(), quantity: lines.reduce((sum, item) => sum + item.quantity, 0), firstItem: lines[0] ? { name: lines[0].name, image: lines[0].image } : null };
    }),
    page, hasNext: rows.length > 10, counts,
  };
}

export async function customerOrder(userId: string, reference: string): Promise<CustomerOrderDetail> {
  const order = await ownedOrder(userId, reference);
  if (order.paymentMethod === "online" && order.paymentStatus === "pending") throw new HttpError(404, "This order could not be found.");
  const db = getDb();
  const [items, attempts] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).orderBy(asc(orderItems.position)),
    db.select().from(payments).where(eq(payments.orderId, order.id)).orderBy(desc(payments.createdAt)),
  ]);
  return {
    reference: order.reference, status: order.status, paymentStatus: order.paymentStatus, paymentMethod: order.paymentMethod,
    total: order.total, createdAt: order.createdAt.toISOString(), subtotal: order.subtotal, giftPackaging: order.giftPackaging,
    shipping: order.shipping, customerEmail: order.customerEmail, shippingAddress: order.shippingAddress,
    items: items.map((item) => ({ id: item.id, slug: item.productSlug, sku: item.productSku, name: item.productName, image: item.productImage, finish: item.finish, size: item.size, quantity: item.quantity, unitPrice: item.unitPrice, giftWrap: item.giftWrap, total: item.total })),
    payments: attempts.map((payment) => ({ reference: payment.razorpayPaymentId, status: payment.status, method: payment.method, amount: payment.amount, refundedAmount: payment.refundedAmount, createdAt: payment.createdAt.toISOString() })),
  };
}
