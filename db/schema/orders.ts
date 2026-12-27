import { relations, sql } from "drizzle-orm";
import { boolean, char, check, index, integer, jsonb, numeric, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import { userAddresses, users } from "./users";

export const orderStatus = pgEnum("order_status", ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]);
export const orderPaymentMethod = pgEnum("order_payment_method", ["online", "delivery"]);
export const orderPaymentStatus = pgEnum("order_payment_status", ["pending", "paid", "partially_refunded", "refunded"]);
export const paymentStatus = pgEnum("payment_status", ["created", "authorized", "captured", "failed", "refunded"]);

export type OrderAddress = {
  name: string;
  phone: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  pincode: string;
  countryCode: string;
};

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  reference: varchar("reference", { length: 40 }).notNull().unique(),
  checkoutKey: uuid("checkout_key").notNull().unique(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  addressId: uuid("address_id").references(() => userAddresses.id, { onDelete: "set null" }),
  customerName: varchar("customer_name", { length: 201 }).notNull(),
  customerEmail: varchar("customer_email", { length: 254 }).notNull(),
  customerMobile: varchar("customer_mobile", { length: 20 }).notNull(),
  shippingAddress: jsonb("shipping_address").$type<OrderAddress>().notNull(),
  status: orderStatus("status").notNull().default("pending"),
  paymentMethod: orderPaymentMethod("payment_method").notNull(),
  paymentStatus: orderPaymentStatus("payment_status").notNull().default("pending"),
  currency: char("currency", { length: 3 }).notNull().default("INR"),
  subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
  giftPackaging: numeric("gift_packaging", { precision: 12, scale: 2 }).notNull().default("0.00"),
  shipping: numeric("shipping", { precision: 12, scale: 2 }).notNull().default("0.00"),
  total: numeric("total", { precision: 12, scale: 2 }).notNull(),
  razorpayOrderId: varchar("razorpay_order_id", { length: 100 }).unique(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  index("orders_user_created_idx").on(table.userId, table.createdAt),
  index("orders_status_created_idx").on(table.status, table.createdAt),
  index("orders_payment_status_idx").on(table.paymentStatus),
  check("orders_currency_check", sql`${table.currency} = 'INR'`),
  check("orders_amounts_check", sql`${table.subtotal} > 0 and ${table.giftPackaging} >= 0 and ${table.shipping} >= 0`),
  check("orders_total_check", sql`${table.total} = ${table.subtotal} + ${table.giftPackaging} + ${table.shipping}`),
  check("orders_gateway_check", sql`${table.paymentMethod} = 'online' or ${table.razorpayOrderId} is null`),
]);

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
  position: integer("position").notNull(),
  productSlug: varchar("product_slug", { length: 200 }).notNull(),
  productSku: varchar("product_sku", { length: 100 }).notNull(),
  productName: varchar("product_name", { length: 200 }).notNull(),
  productImage: text("product_image").notNull(),
  finish: varchar("finish", { length: 100 }).notNull(),
  size: varchar("size", { length: 100 }),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
  giftWrap: boolean("gift_wrap").notNull().default(false),
  giftWrapUnitPrice: numeric("gift_wrap_unit_price", { precision: 12, scale: 2 }).notNull().default("0.00"),
  total: numeric("total", { precision: 12, scale: 2 }).notNull(),
}, (table) => [
  uniqueIndex("order_items_position_unique").on(table.orderId, table.position),
  check("order_items_position_check", sql`${table.position} >= 0`),
  check("order_items_quantity_check", sql`${table.quantity} between 1 and 99`),
  check("order_items_amounts_check", sql`${table.unitPrice} > 0 and ${table.giftWrapUnitPrice} >= 0`),
  check("order_items_gift_wrap_check", sql`${table.giftWrap} or ${table.giftWrapUnitPrice} = 0`),
  check("order_items_total_check", sql`${table.total} = (${table.unitPrice} + ${table.giftWrapUnitPrice}) * ${table.quantity}`),
]);

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }).notNull().unique(),
  status: paymentStatus("status").notNull().default("created"),
  method: varchar("method", { length: 30 }),
  currency: char("currency", { length: 3 }).notNull().default("INR"),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  refundedAmount: numeric("refunded_amount", { precision: 12, scale: 2 }).notNull().default("0.00"),
  failureCode: varchar("failure_code", { length: 100 }),
  failureDescription: text("failure_description"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  capturedAt: timestamp("captured_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  index("payments_order_created_idx").on(table.orderId, table.createdAt),
  check("payments_currency_check", sql`${table.currency} = 'INR'`),
  check("payments_amount_check", sql`${table.amount} > 0 and ${table.refundedAmount} between 0 and ${table.amount}`),
]);

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  address: one(userAddresses, { fields: [orders.addressId], references: [userAddresses.id] }),
  items: many(orderItems),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));
