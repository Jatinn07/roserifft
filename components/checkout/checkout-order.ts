import type { CartItem } from "@/components/common/cart-provider";
import { products } from "@/components/product/products";

type Params = { get: (key: string) => string | null };
export const giftPackagingPrice = 250;

export function directCheckoutItem(params: Params): CartItem | null {
  const product = products.find((item) => item.slug === params.get("product"));
  if (!product) return null;

  const requestedQuantity = Number(params.get("quantity") ?? "1");
  const quantity = Number.isSafeInteger(requestedQuantity) ? Math.min(10, Math.max(1, requestedQuantity)) : 1;
  const finish = product.finishOptions.find((item) => item.name === params.get("finish"))?.name ?? product.finishOptions[0].name;
  const size = product.sizeOptions.includes(params.get("size") ?? "") ? params.get("size")! : product.sizeOptions[0];

  return { image: product.image, name: product.name, price: product.price, quantity, finish, size, giftWrap: params.get("gift") === "1" };
}

export function orderTotals(items: CartItem[]) {
  const subtotal = items.reduce((total, item) => total + Number(item.price.replaceAll(",", "")) * item.quantity, 0);
  const savings = items.reduce((total, item) => {
    const product = products.find((product) => product.name === item.name);
    const original = Number((product?.compareAtPrice ?? item.price).replaceAll(",", ""));
    return total + Math.max(0, original - Number(item.price.replaceAll(",", ""))) * item.quantity;
  }, 0);
  const giftPackaging = items.reduce((total, item) => total + (item.giftWrap ? giftPackagingPrice * item.quantity : 0), 0);
  return { subtotal, savings, giftPackaging, total: subtotal + giftPackaging };
}

export function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
