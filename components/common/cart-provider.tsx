"use client";

import { createContext, useContext, useState } from "react";

type Product = { image: string; name: string; price: string };
type CartItem = Product & { quantity: number };

const CartContext = createContext<{
  items: CartItem[];
  addItem: (product: Product) => void;
} | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function addItem(product: Product) {
    setItems((current) => {
      const exists = current.some((item) => item.image === product.image);
      return exists
        ? current.map((item) =>
            item.image === product.image
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...current, { ...product, quantity: 1 }];
    });
  }

  return (
    <CartContext.Provider value={{ items, addItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("CartProvider is required");
  return cart;
}
