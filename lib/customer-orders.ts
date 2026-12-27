export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "partially_refunded" | "refunded";
export type OrderFilter = "all" | "active" | "completed" | "cancelled";

export type CustomerOrder = {
  reference: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "online" | "delivery";
  total: string;
  createdAt: string;
  quantity: number;
  firstItem: { name: string; image: string } | null;
};

export type CustomerOrders = {
  orders: CustomerOrder[];
  page: number;
  hasNext: boolean;
  counts: { all: number; active: number; completed: number; cancelled: number };
};

export type CustomerOrderDetail = Omit<CustomerOrder, "quantity" | "firstItem"> & {
  customerEmail: string;
  subtotal: string;
  giftPackaging: string;
  shipping: string;
  shippingAddress: { name: string; phone: string; street: string; apartment: string; city: string; state: string; pincode: string; countryCode: string };
  items: { id: string; slug: string; sku: string; name: string; image: string; finish: string; size: string | null; quantity: number; unitPrice: string; giftWrap: boolean; total: string }[];
  payments: { reference: string; status: "created" | "authorized" | "captured" | "failed" | "refunded"; method: string | null; amount: string; refundedAmount: string; createdAt: string }[];
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Awaiting payment", confirmed: "Confirmed", processing: "Preparing your order", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: "Payment pending", paid: "Paid", partially_refunded: "Partially refunded", refunded: "Refunded",
};

export function orderDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(value));
}

export function orderSupportHref(reference?: string, cancellation = false) {
  const query = new URLSearchParams({ inquiry: "order" });
  if (reference) query.set("order", reference);
  if (cancellation) query.set("request", "cancellation");
  return `/contact?${query}#contact-form`;
}
