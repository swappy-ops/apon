import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { readCart, writeCart, type CartLine } from "../lib/cart";

interface CartContextValue {
  cart: CartLine[];
  add: (id: string) => void;
  setQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toast: string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [toastState, setToastState] = useState<{ id: number; message: string } | null>(null);
  const toastId = useRef(0);

  useEffect(() => {
    writeCart(cart);
  }, [cart]);

  useEffect(() => {
    if (!toastState) return;
    const timer = window.setTimeout(() => setToastState(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastState]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      add: (id) => {
        const existing = cart.find((line) => line.id === id);
        if (existing?.qty === 5) {
          setToastState({ id: ++toastId.current, message: "Maximum five per style." });
          return;
        }
        setCart((current) => {
          const currentLine = current.find((line) => line.id === id);
          if (currentLine) {
            return current.map((line) =>
              line.id === id ? { ...line, qty: Math.min(5, line.qty + 1) } : line,
            );
          }
          return [...current, { id, qty: 1 }];
        });
        setToastState({ id: ++toastId.current, message: "Added to your bag." });
      },
      setQuantity: (id, qty) =>
        setCart((current) =>
          qty < 1
            ? current.filter((line) => line.id !== id)
            : current.map((line) => (line.id === id ? { ...line, qty: Math.min(5, qty) } : line)),
        ),
      remove: (id) => setCart((current) => current.filter((line) => line.id !== id)),
      clear: () => setCart([]),
      toast: toastState?.message ?? null,
    }),
    [cart, toastState],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
