import { createContext, useContext, useEffect, useState, useMemo } from 'react';

const CartContext = createContext(null);
const KEY = 'cco_cart_v1';

function readCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((i) => i && i.id && i.qty > 0) : [];
  } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage full */ }
  }, [items]);

  const api = useMemo(() => {
    const add = (product, qty = 1) => setItems((list) => {
      const found = list.find((i) => i.id === product.id);
      if (found) return list.map((i) => (i.id === product.id ? { ...i, qty: Math.min(99, i.qty + qty) } : i));
      return [...list, {
        id: product.id, name: product.name, name_hi: product.name_hi || '',
        price: product.price, image: product.images?.[0] || '', qty: Math.min(99, qty),
        is_demo: product.is_demo
      }];
    });
    const setQty = (id, qty) => setItems((list) =>
      qty <= 0 ? list.filter((i) => i.id !== id) : list.map((i) => (i.id === id ? { ...i, qty: Math.min(99, qty) } : i)));
    const increase = (id) => setItems((list) => list.map((i) => (i.id === id ? { ...i, qty: Math.min(99, i.qty + 1) } : i)));
    const decrease = (id) => setItems((list) => list.flatMap((i) => (i.id !== id ? [i] : i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : [])));
    const remove = (id) => setItems((list) => list.filter((i) => i.id !== id));
    const clear = () => setItems([]);
    const count = items.reduce((n, i) => n + i.qty, 0);
    const priced = items.filter((i) => typeof i.price === 'number' && i.price > 0);
    const subtotal = priced.reduce((s, i) => s + i.price * i.qty, 0);
    const unpricedCount = items.length - priced.length;
    return { items, add, setQty, increase, decrease, remove, clear, count, subtotal, unpricedCount };
  }, [items]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
