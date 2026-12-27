"use client";

import { useSearchParams } from "next/navigation";
import { useCart, type CartItem } from "@/components/common/cart-provider";
import { directCheckoutItem, orderTotals } from "./checkout-order";

export function useCheckoutOrder() {
  const params = useSearchParams();
  const cart = useCart();
  const direct = params.has("product");
  const selected = directCheckoutItem(params);
  const items = direct ? selected ? [selected] : [] : cart.items;
  const query = params.toString();

  function changeQuantity(item: CartItem, quantity: number) {
    if (!direct) return cart.updateQuantity(item, quantity);
    const next = new URLSearchParams(window.location.search);
    next.set("quantity", String(quantity));
    window.history.replaceState(null, "", `/checkout${window.location.pathname.endsWith("/review") ? "/review" : ""}?${next}`);
  }

  return {
    items,
    direct,
    totals: orderTotals(items),
    changeQuantity,
    removeItem: direct ? undefined : cart.removeItem,
    addressHref: `/checkout${query ? `?${query}` : ""}`,
    reviewHref: `/checkout/review${query ? `?${query}` : ""}`,
    pincode: /^[1-9][0-9]{5}$/.test(params.get("pin") ?? "") ? params.get("pin")! : "",
  };
}
