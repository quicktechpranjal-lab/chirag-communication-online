import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import { useLiveCart } from '../hooks/useLiveCart.js';
import PageHeader from '../components/common/PageHeader.jsx';
import { isValidIndianMobile } from '../utils/format.js';
import { whatsappLink } from '../utils/whatsapp.js';
import { orderEnquiryMessage } from '../utils/messages.js';
import { saveOrderEnquiry } from '../lib/dataService.js';

export default function OrderEnquiry() {
  const { t, lang } = useLang();
  const { business } = useSiteData();
  const { clear } = useCart();
  const { items, subtotal, unpricedCount, count } = useLiveCart();
  const [form, setForm] = useState({ name: '', phone: '', pickup: true, note: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [waUrl, setWaUrl] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = t('err_name');
    if (!isValidIndianMobile(form.phone)) e.phone = t('err_phone');
    if (!form.pickup) e.pickup = t('err_pickup');
    if (!items.length) e.cart = t('err_cart_empty');
    setErrors(e);
    return !Object.keys(e).length;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    const payload = {
      name: form.name.trim(), phone: form.phone.trim(), note: form.note.trim(),
      items, subtotal, unpricedCount
    };
    const message = orderEnquiryMessage(payload, lang);
    const url = whatsappLink(message, business.whatsappNumber);
    const res = await saveOrderEnquiry({
      customer_name: payload.name, customer_phone: payload.phone, note: payload.note || null,
      items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      subtotal, pickup: true, language: lang, status: 'new'
    });
    setBusy(false);
    setWaUrl(url);
    setStatus(res.saved ? 'saved' : 'wa');
    window.location.href = url;
  };

  if (!items.length && !status) {
    return (
      <>
        <PageHeader title={t('order_title')} />
        <section className="section pt-0"><div className="container">
          <div className="card placeholder-card">
            <p className="muted">{t('cart_empty')}</p>
            <Link to="/shop" className="btn btn-primary">{t('browse')}</Link>
          </div>
        </div></section>
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('order_title')} />
      <section className="section pt-0">
        <div className="container cart-layout">
          <form className="card" onSubmit={onSubmit} noValidate>
            {status && (
              <div className="alert alert-success" role="status">
                {status === 'saved' ? t('saved_ok') : t('opening_wa')}{' '}
                <a href={waUrl} target="_blank" rel="noopener noreferrer">{t('send_whatsapp')} →</a>
                <div className="row mt-sm">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => clear()}>{t('clear_cart')}</button>
                </div>
              </div>
            )}
            <div className="field">
              <label htmlFor="o-name">{t('your_name')} *</label>
              <input id="o-name" className="input" value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} aria-invalid={!!errors.name} />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="o-phone">{t('your_phone')} *</label>
              <input id="o-phone" className="input" type="tel" inputMode="numeric" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={14} placeholder="98XXXXXXXX" aria-invalid={!!errors.phone} />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
            <label className="check">
              <input type="checkbox" checked={form.pickup} onChange={set('pickup')} />
              <span>{t('pickup')}</span>
            </label>
            {errors.pickup && <span className="error-text">{errors.pickup}</span>}
            <div className="field mt">
              <label htmlFor="o-note">{t('note')}</label>
              <textarea id="o-note" className="textarea" value={form.note} onChange={set('note')} maxLength={500} />
            </div>
            {errors.cart && <p className="error-text">{errors.cart}</p>}
            <p className="alert alert-info small">{t('order_disclaimer')}</p>
            <button type="submit" className="btn btn-whatsapp btn-block" disabled={busy}>
              {busy ? t('loading') : '💬 ' + t('send_whatsapp')}
            </button>
          </form>

          <aside className="card cart-summary stack">
            <h2>{t('order_summary')}</h2>
            <ul className="summary-list">
              {items.map((i) => (
                <li key={i.id} className="row-between">
                  <span>{i.name} × {i.qty}</span>
                  <span>{typeof i.price === 'number' && i.price > 0 ? `₹${(i.price * i.qty).toLocaleString('en-IN')}` : t('price_on_request')}</span>
                </li>
              ))}
            </ul>
            <div className="row-between"><span>{t('items')}</span><strong>{count}</strong></div>
            <div className="row-between"><span>{t('subtotal')}</span><strong>₹{subtotal.toLocaleString('en-IN')}</strong></div>
            {unpricedCount > 0 && <p className="muted small">{t('unpriced_note')}</p>}
            <Link to="/cart" className="btn btn-ghost btn-block">← {t('cart_title')}</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
