import { useMemo } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';

// Cart items use the LATEST price/name/photo from the website data, so if the
// owner changes a price in the Admin Panel the cart shows the new price.
export function useLiveCart() {
  const { items } = useCart();
  const { getProduct, loading } = useSiteData();
  return useMemo(() => {
    const live = items.map((i) => {
      const p = loading ? null : getProduct(i.id);
      return p ? { ...i, name: p.name, name_hi: p.name_hi, price: p.price, image: p.images[0] || '' } : i;
    });
    const priced = live.filter((i) => typeof i.price === 'number' && i.price > 0);
    return {
      items: live,
      count: live.reduce((n, i) => n + i.qty, 0),
      subtotal: priced.reduce((s, i) => s + i.price * i.qty, 0),
      unpricedCount: live.length - priced.length
    };
  }, [items, getProduct, loading]);
}
