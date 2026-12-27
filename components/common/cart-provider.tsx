"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { products } from "@/components/product/products";

type Product = { image: string; name: string; price: string; size?: string; finish?: string; giftWrap?: boolean };
export type CartItem = Product & { quantity: number };

const storageKey = "rose-rift-cart";
let memoryCart = "[]";

function subscribe(callback: () => void) {
  window.addEventListener("cart-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cart-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  try { return sessionStorage.getItem(storageKey) ?? memoryCart; }
  catch { return memoryCart; }
}

function restoreCart(snapshot: string): CartItem[] {
  try {
    const stored: unknown = JSON.parse(snapshot);
    if (!Array.isArray(stored)) return [];
    return stored.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const product = products.find((product) => product.name === item.name);
      if (!product || !Number.isInteger(item.quantity) || item.quantity < 1) return [];
      return [{
        image: product.image,
        name: product.name,
        price: product.price,
        quantity: Math.min(item.quantity, 99),
        size: product.sizeOptions.includes(item.size) ? item.size : undefined,
        finish: product.finishOptions.some((finish) => finish.name === item.finish) ? item.finish : product.specifications.finish,
        giftWrap: item.giftWrap === true,
      }];
    });
  } catch { return []; }
}

function sameItem(a: Product, b: Product) {
  const defaultFinish = products.find((item) => item.name === b.name)?.specifications.finish;
  return a.name === b.name && a.size === b.size && (a.finish ?? defaultFinish) === (b.finish ?? defaultFinish) && Boolean(a.giftWrap) === Boolean(b.giftWrap);
}

const CartContext = createContext<{
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (product: Product, quantity: number) => void;
  removeItem: (product: Product) => void;
} | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "[]");
  const items = restoreCart(snapshot);

  function setItems(update: (current: CartItem[]) => CartItem[]) {
    memoryCart = JSON.stringify(update(restoreCart(getSnapshot())));
    try { sessionStorage.setItem(storageKey, memoryCart); } catch {}
    window.dispatchEvent(new Event("cart-change"));
  }

  function addItem(product: Product, quantity = 1) {
    const count = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
    const defaultFinish = products.find((item) => item.name === product.name)?.specifications.finish;
    const finish = product.finish ?? defaultFinish;
    setItems((current) => {
      const matches = (item: CartItem) => sameItem(item, { ...product, finish });
      const exists = current.some(matches);
      return exists
        ? current.map((item) =>
            matches(item)
              ? { ...item, finish, quantity: Math.min(99, item.quantity + count) }
              : item,
          )
        : [...current, { ...product, finish, quantity: Math.min(99, count) }];
    });
  }

  function updateQuantity(product: Product, quantity: number) {
    const next = Number.isFinite(quantity) ? Math.min(99, Math.max(1, Math.floor(quantity))) : 1;
    setItems((current) => current.map((item) => sameItem(item, product) ? { ...item, quantity: next } : item));
  }

  function removeItem(product: Product) {
    setItems((current) => current.filter((item) => !sameItem(item, product)));
  }

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("CartProvider is required");
  return cart;
}
