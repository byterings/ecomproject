"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type CartContextValue = {
  cartCount: number;
  refreshCart: () => Promise<void>;
  setCartCount: (count: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartCount, setCartCount] = useState(0);

  async function refreshCart() {
    try {
      const response = await fetch("/api/cart", { cache: "no-store" });

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as {
        totals?: { itemCount?: number };
      };

      setCartCount(data.totals?.itemCount ?? 0);
    } catch {
      setCartCount(0);
    }
  }

  useEffect(() => {
    void refreshCart();
  }, []);

  const value = useMemo(
    () => ({
      cartCount,
      refreshCart,
      setCartCount,
    }),
    [cartCount],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartState() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCartState must be used within CartProvider.");
  }

  return context;
}
