import "server-only";
import Razorpay from "razorpay";
import { HttpError } from "./http";

export function razorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new HttpError(503, "Online payments are temporarily unavailable. Please try again later.");
  return { keyId, keySecret };
}

export function getRazorpay() {
  const { keyId, keySecret } = razorpayConfig();
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}
