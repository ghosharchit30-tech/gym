import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CartItem, Product } from "../types";

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const stored = localStorage.getItem("cart");
    return stored ? JSON.parse(stored) : [];
  });

  const persist = (next: CartItem[]) => {
    setItems(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const addToCart = (product: Product) => {
    const existing = items.find((item) => item.product._id === product._id);
    if (existing) {
      persist(items.map((item) => (item.product._id === product._id ? { ...item, quantity: item.quantity + 1 } : item)));
      return;
    }
    persist([...items, { product, quantity: 1 }]);
  };

  const removeFromCart = (productId: string) => {
    persist(items.filter((item) => item.product._id !== productId));
  };

  const clearCart = () => persist([]);

  const value = useMemo(() => ({ items, addToCart, removeFromCart, clearCart }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};
