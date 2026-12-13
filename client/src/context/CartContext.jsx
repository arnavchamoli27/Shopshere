import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const CART_KEY = 'shopsphere_cart';

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const clamp = (qty, stock) => Math.max(1, Math.min(qty, stock));
    return {
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.product.price * i.qty, 0),
      add: (product, qty = 1) =>
        setItems((prev) => {
          const { _id, name, price, image, stock } = product;
          const slim = { _id, name, price, image, stock };
          const found = prev.find((i) => i.product._id === _id);
          if (found) return prev.map((i) => (i.product._id === _id ? { product: slim, qty: clamp(i.qty + qty, stock) } : i));
          return [...prev, { product: slim, qty: clamp(qty, stock) }];
        }),
      setQty: (id, qty) =>
        setItems((prev) => prev.map((i) => (i.product._id === id ? { ...i, qty: clamp(qty, i.product.stock) } : i))),
      remove: (id) => setItems((prev) => prev.filter((i) => i.product._id !== id)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
