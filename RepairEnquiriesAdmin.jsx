import { useState } from 'react';
import { listRepairs, updateRepairStatus, deleteRepair, repairPhotoUrl } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, ConfirmButton, AdminLoading, LoadError, fmtDate } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';
import { REPAIR_STATUSES, useStatusLabel, customerWa } from './EnquiryParts.jsx';

export default function RepairEnquiriesAdmin() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const label = useStatusLabel();
  const { data, loading, error, reload, setData } = useAsync(listRepairs, []);
  const [filter, setFilter] = useState('all');
  const [photos, setPhotos] = useState({});

  if (loading && !data) return <AdminLoading />;
  if (error) return <LoadError error={error} onRetry={reload} />;

  const setStatus = async (r, status) => {
    try { await updateRepairStatus(r.id, status); setData((d) => d.map((x) => (x.id === r.id ? { ...x, status } : x))); toast(tr('स्थिति अपडेट हो गई।', 'Status updated.')); }
    catch (e) { toast(errText(e, tr), 'error'); }
  };
  const showPhoto = async (r) => {
    try { const url = await repairPhotoUrl(r.photo_path); setPhotos((p) => ({ ...p, [r.id]: url })); }
    catch (e) { toast(errText(e, tr), 'error'); }
  };
  const list = data.filter((r) => filter === 'all' || r.status === filter);

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{tr('रिपेयर पूछताछ', 'Repair enquiries')} <small className="muted">({data.length})</small></h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>↻ {tr('रीफ़्रेश', 'Refresh')}</button>
      </div>
      <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={tr('स्थिति फ़िल्टर', 'Status filter')}>
        <option value="all">{tr('सभी', 'All')}</option>
        {REPAIR_STATUSES.map((s) => <option key={s} value={s}>{label(s)} ({data.filter((r) => r.status === s).length})</option>)}
      </select>
      {!list.length && <p className="muted mt">{tr('कोई पूछताछ नहीं।', 'No enquiries.')}</p>}
      <div className="admin-list mt" data-testid="repairs-list">
        {list.map((r) => (
          <article key={r.id} className={`card stack enquiry${r.status === 'new' ? ' enquiry-new' : ''}`}>
            <div className="row-between"><strong>{r.customer_name}</strong><span className="badge">{label(r.status)}</span></div>
            <small className="muted">{fmtDate(r.created_at, lang)}</small>
            <a href={`tel:${r.customer_phone}`}>📞 {r.customer_phone}</a>
            <div>📱 <strong>{r.phone_brand} {r.phone_model}</strong> · {r.problem_category}</div>
            <p className="small">{r.description}</p>
            {r.photo_path && (photos[r.id]
              ? <div className="img-frame enquiry-photo"><img src={photos[r.id]} alt={tr('ग्राहक की फ़ोटो', 'Customer photo')} /></div>
              : <button type="button" className="btn btn-ghost btn-sm" onClick={() => showPhoto(r)} data-testid="show-repair-photo">🖼️ {tr('फ़ोटो देखें', 'View photo')}</button>)}
            <div className="row">
              <select className="select" value={r.status} onChange={(e) => setStatus(r, e.target.value)} aria-label={tr('स्थिति', 'Status')}>
                {REPAIR_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
              </select>
              <a className="btn btn-whatsapp btn-sm" href={customerWa(r.customer_phone, tr(`नमस्ते ${r.customer_name}, Chirag Communication Online से — आपके ${r.phone_brand} ${r.phone_model} रिपेयर के बारे में:`, `Hello ${r.customer_name}, Chirag Communication Online here about your ${r.phone_brand} ${r.phone_model} repair:`))} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
              <ConfirmButton onConfirm={async () => { try { await deleteRepair(r); setData((d) => d.filter((x) => x.id !== r.id)); toast(tr('पूछताछ हटा दी गई।', 'Enquiry deleted.')); } catch (e) { toast(errText(e, tr), 'error'); } }}>🗑️ {tr('हटाएँ', 'Delete')}</ConfirmButton>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
