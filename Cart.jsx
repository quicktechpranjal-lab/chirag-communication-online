import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ProductImage from '../components/shop/ProductImage.jsx';
import { Price } from '../components/shop/PriceStock.jsx';
import { useLiveCart } from '../hooks/useLiveCart.js';

export default function Cart() {
  const { t, lang } = useLang();
  const { increase, decrease, remove, clear } = useCart();
  const { productName } = useSiteData();
  const { items, subtotal, unpricedCount, count } = useLiveCart();

  if (!items.length) {
    return (
      <>
        <PageHeader title={t('cart_title')} />
        <section className="section pt-0"><div className="container">
          <div className="card placeholder-card">
            <p className="muted">🛒 {t('cart_empty')}</p>
            <Link to="/shop" className="btn btn-primary">{t('browse')}</Link>
          </div>
        </div></section>
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('cart_title')} />
      <section className="section pt-0">
        <div className="container cart-layout">
          <ul className="cart-list">
            {items.map((i) => (
              <li key={i.id} className="card cart-item" data-testid="cart-item">
                <Link to={`/product/${encodeURIComponent(i.id)}`} className="cart-thumb"><ProductImage src={i.image} alt={i.name} /></Link>
                <div className="cart-info">
                  <Link to={`/product/${encodeURIComponent(i.id)}`} className="cart-name">{productName(i)}</Link>
                  <Price value={i.price} />
                  <div className="row-between">
                    <div className="qty">
                      <button type="button" onClick={() => decrease(i.id)} aria-label={t('decrease')}>−</button>
                      <span data-testid="qty">{i.qty}</span>
                      <button type="button" onClick={() => increase(i.id)} aria-label={t('increase')}>+</button>
                    </div>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(i.id)}>{t('remove')}</button>
                  </div>
                  {typeof i.price === 'number' && i.price > 0 && (
                    <small className="muted">= ₹{(i.price * i.qty).toLocaleString('en-IN')}</small>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <aside className="card cart-summary stack">
            <h2>{t('order_summary')}</h2>
            <div className="row-between"><span>{t('items')}</span><strong>{count}</strong></div>
            <div className="row-between"><span>{t('subtotal')}</span><strong data-testid="subtotal">₹{subtotal.toLocaleString('en-IN')}</strong></div>
            {unpricedCount > 0 && <p className="muted small">{t('unpriced_note')}</p>}
            <Link to="/order-enquiry" className="btn btn-primary btn-block">{t('proceed_enquiry')}</Link>
            <Link to="/shop" className="btn btn-ghost btn-block">{t('continue_shopping')}</Link>
            <button type="button" className="btn btn-danger btn-block" onClick={() => { if (window.confirm(lang === 'hi' ? 'कार्ट खाली करें?' : 'Clear the cart?')) clear(); }}>{t('clear_cart')}</button>
          </aside>
        </div>
      </section>
    </>
  );
}
