export type PaymentResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export type CheckoutResult = {
  reference: string;
  confirmed: boolean;
  paymentMethod: "online" | "delivery";
  paymentStatus: "pending" | "paid" | "partially_refunded" | "refunded";
  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  total: string;
  currency: string;
  checkout?: {
    key: string;
    orderId: string;
    amount: number;
    name: string;
    email: string;
    contact: string;
  };
};
