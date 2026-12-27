import { products } from "@/components/product/products";
import type { CartItem } from "@/components/common/cart-provider";

export function checkoutItems(input: unknown): CartItem[] {
  if (!Array.isArray(input) || !input.length || input.length > 50) throw new Error("Choose between 1 and 50 products before continuing.");
  let totalQuantity = 0;
  const items = input.map((item) => {
    if (!item || typeof item !== "object") throw new Error("One of your selected products is invalid.");
    const product = products.find((product) => product.slug === item.slug);
    if (!product) throw new Error("One of your selected products is no longer available.");
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error("Choose a quantity between 1 and 99.");
    if (!product.finishOptions.some((finish) => finish.name === item.finish)) throw new Error(`Choose an available finish for ${product.name}.`);
    if (product.sizeOptions.length && !product.sizeOptions.includes(item.size)) throw new Error(`Choose an available size for ${product.name}.`);
    if (!product.sizeOptions.length && item.size != null) throw new Error(`${product.name} is available in free size.`);
    if (typeof item.giftWrap !== "boolean") throw new Error("Your gift packaging selection is invalid.");
    totalQuantity += item.quantity;
    return { image: product.image, name: product.name, price: product.price, quantity: item.quantity, finish: item.finish, size: product.sizeOptions.length ? item.size : undefined, giftWrap: item.giftWrap };
  });
  if (totalQuantity > 100) throw new Error("For orders above 100 pieces, please contact us.");
  return items;
}
