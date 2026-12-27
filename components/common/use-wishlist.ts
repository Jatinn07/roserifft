"use client";

import { useState, useSyncExternalStore } from "react";
import { products } from "@/components/product/products";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("wishlist-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("wishlist-change", callback);
  };
}

function getSnapshot() {
  try {
    return products.filter((product) => {
      const value = localStorage.getItem(`rose-rift-favourite-${product.slug}`);
      const legacy = localStorage.getItem(`rose-rift-favourite-${product.image}`);
      return (value ?? legacy) === "true";
    }).map((product) => product.slug).join("|");
  } catch {
    return "";
  }
}

export function useWishlist() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "");
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [error, setError] = useState("");
  const ids = snapshot ? snapshot.split("|") : [];

  function setSaved(id: string, saved: boolean) {
    try {
      localStorage.setItem(`rose-rift-favourite-${id}`, String(saved));
      setError("");
      window.dispatchEvent(new Event("wishlist-change"));
      return true;
    } catch {
      setError("Your wishlist couldn’t be saved. Please allow browser storage and try again.");
      return false;
    }
  }

  return { ids, ready, error, setSaved };
}
