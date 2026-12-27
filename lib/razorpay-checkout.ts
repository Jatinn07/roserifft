import type { CheckoutResult, PaymentResult } from "./checkout-types";

type CheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (result: PaymentResult) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => { open: () => void };
  }
}

export function openRazorpayCheckout(order: CheckoutResult): Promise<PaymentResult | null> {
  const checkout = order.checkout;
  if (!window.Razorpay || !checkout) throw new Error("Secure payment is still loading. Please try again.");
  return new Promise((resolve, reject) => {
    try {
      const payment = new window.Razorpay({
        key: checkout.key, amount: checkout.amount, currency: order.currency, order_id: checkout.orderId,
        name: "Rose Rift", description: `Order ${order.reference}`,
        prefill: { name: checkout.name, email: checkout.email, contact: checkout.contact },
        theme: { color: "#390510" }, handler: resolve, modal: { ondismiss: () => resolve(null) },
      });
      payment.open();
    } catch (error) { reject(error); }
  });
}
