import { useState } from 'react';
import { listOrders, updateOrderStatus, deleteOrder } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, ConfirmButton, AdminLoading, LoadError, fmtDate } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';
import { ORDER_STATUSES, useStatusLabel, customerWa } from './EnquiryParts.jsx';

export default function OrdersAdmin() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const label = useStatusLabel();
  const { data, loading, error, reload, setData } = useAsync(listOrders, []);
  const [filter, setFilter] = useState('all');

  if (loading && !data) return <AdminLoading />;
  if (error) return <LoadError error={error} onRetry={reload} />;

  const setStatus = async (o, status) => {
    try { await updateOrderStatus(o.id, status); setData((d) => d.map((x) => (x.id === o.id ? { ...x, status } : x))); toast(tr('स्थिति अपडेट हो गई।', 'Status updated.')); }
    catch (e) { toast(errText(e, tr), 'error'); }
  };
  const list = data.filter((o) => filter === 'all' || o.status === filter);

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{tr('ऑर्डर पूछताछ', 'Order enquiries')} <small className="muted">({data.length})</small></h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>↻ {tr('रीफ़्रेश', 'Refresh')}</button>
      </div>
      <p className="small muted">{tr('ये पूछताछ ग्राहकों ने वेबसाइट से भेजी हैं (स्टोर पिकअप)। केवल आप देख सकते हैं।', 'Enquiries sent by customers from the website (store pickup). Only you can see them.')}</p>
      <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={tr('स्थिति फ़िल्टर', 'Status filter')}>
        <option value="all">{tr('सभी', 'All')}</option>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{label(s)} ({data.filter((o) => o.status === s).length})</option>)}
      </select>
      {!list.length && <p className="muted mt">{tr('कोई पूछताछ नहीं।', 'No enquiries.')}</p>}
      <div className="admin-list mt" data-testid="orders-list">
        {list.map((o) => (
          <article key={o.id} className={`card stack enquiry${o.status === 'new' ? ' enquiry-new' : ''}`}>
            <div className="row-between">
              <strong>{o.customer_name}</strong>
              <span className="badge">{label(o.status)}</span>
            </div>
            <small className="muted">{fmtDate(o.created_at, lang)} · {o.pickup ? tr('स्टोर पिकअप', 'Store pickup') : ''} · {o.language === 'hi' ? 'हिंदी' : 'English'}</small>
            <a href={`tel:${o.customer_phone}`}>📞 {o.customer_phone}</a>
            <table className="spec-table small">
              <tbody>
                {(o.items || []).map((i, k) => (
                  <tr key={k}><td>{i.name}</td><td>× {i.qty}</td><td>{i.price ? `₹${Number(i.price).toLocaleString('en-IN')}` : tr('कीमत पूछें', 'Price on request')}</td></tr>
                ))}
              </tbody>
            </table>
            <div><strong>{tr('कुल (कीमत वाले आइटम):', 'Subtotal (priced items):')}</strong> ₹{Number(o.subtotal || 0).toLocaleString('en-IN')}</div>
            {o.note && <p className="small">📝 {o.note}</p>}
            <div className="row">
              <select className="select" value={o.status} onChange={(e) => setStatus(o, e.target.value)} aria-label={tr('स्थिति', 'Status')}>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
              </select>
              <a className="btn btn-whatsapp btn-sm" href={customerWa(o.customer_phone, tr(`नमस्ते ${o.customer_name}, Chirag Communication Online से — आपकी पूछताछ के बारे में:`, `Hello ${o.customer_name}, this is Chirag Communication Online about your enquiry:`))} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
              <ConfirmButton onConfirm={async () => { try { await deleteOrder(o.id); setData((d) => d.filter((x) => x.id !== o.id)); toast(tr('पूछताछ हटा दी गई।', 'Enquiry deleted.')); } catch (e) { toast(errText(e, tr), 'error'); } }}>🗑️ {tr('हटाएँ', 'Delete')}</ConfirmButton>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
