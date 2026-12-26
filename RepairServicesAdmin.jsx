import { useState } from 'react';
import { listServices, upsertService, deleteService, IPHONE_WORDS } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, ConfirmButton, AdminLoading, LoadError, Field, slugify } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';
import { useSiteData } from '../../../context/SiteDataContext.jsx';

// Android repair services only. iPhone/Apple repair is blocked here AND in the database.
export default function RepairServicesAdmin() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const site = useSiteData();
  const { data, loading, error, reload } = useAsync(listServices, []);
  const [edit, setEdit] = useState(null);

  if (loading && !data) return <AdminLoading />;
  if (error) return <LoadError error={error} onRetry={reload} />;

  const save = async (s, msg) => {
    try { await upsertService(s); toast(msg || tr('रिपेयर सेवा सेव हो गई।', 'Repair service saved.')); setEdit(null); reload(); site.reload(); }
    catch (e) { toast(errText(e, tr), 'error'); }
  };

  const submit = (e) => {
    e.preventDefault();
    const s = { ...edit };
    if (s.isNew) s.id = slugify(s.name_en);
    delete s.isNew;
    if (!s.name_hi.trim() || !s.name_en.trim() || s.id.length < 2) { toast(tr('हिंदी और English दोनों नाम लिखें।', 'Enter both Hindi and English names.'), 'error'); return; }
    if (IPHONE_WORDS.test(`${s.name_hi} ${s.name_en} ${s.desc_hi} ${s.desc_en}`)) { toast(errText('IPHONE_BLOCKED', tr), 'error'); return; }
    if (edit.isNew && data.some((x) => x.id === s.id)) { toast(tr('यह सेवा पहले से मौजूद है।', 'This service already exists.'), 'error'); return; }
    save({ ...s, sort_order: Number(s.sort_order) || 0 });
  };

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{tr('रिपेयर सेवाएँ (केवल Android)', 'Repair services (Android only)')}</h1>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setEdit({ isNew: true, id: '', icon: '🛠️', name_hi: '', name_en: '', desc_hi: '', desc_en: '', enabled: true, sort_order: data.length + 1 })}>➕ {tr('नई सेवा', 'New service')}</button>
      </div>
      <div className="alert alert-info">🚫 {tr('iPhone / Apple रिपेयर सेवाएँ जोड़ी नहीं जा सकतीं। (iPhone की एक्सेसरीज़ बेच सकते हैं।)', 'iPhone / Apple repair services cannot be added. (iPhone accessories are allowed.)')}</div>

      {edit && (
        <form className="card stack" onSubmit={submit} data-testid="service-form">
          <div className="grid-2-md">
            <Field label={tr('नाम (हिंदी) *', 'Name (Hindi) *')}><input className="input" name="svc_hi" value={edit.name_hi} onChange={(e) => setEdit({ ...edit, name_hi: e.target.value })} /></Field>
            <Field label={tr('नाम (English) *', 'Name (English) *')}><input className="input" name="svc_en" value={edit.name_en} onChange={(e) => setEdit({ ...edit, name_en: e.target.value })} /></Field>
            <Field label={tr('विवरण (हिंदी)', 'Description (Hindi)')}><textarea className="textarea" rows={2} value={edit.desc_hi || ''} onChange={(e) => setEdit({ ...edit, desc_hi: e.target.value })} /></Field>
            <Field label={tr('विवरण (English)', 'Description (English)')}><textarea className="textarea" rows={2} value={edit.desc_en || ''} onChange={(e) => setEdit({ ...edit, desc_en: e.target.value })} /></Field>
            <Field label={tr('आइकन', 'Icon')}><input className="input" value={edit.icon || ''} maxLength={4} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} /></Field>
            <Field label={tr('क्रम', 'Sort order')}><input className="input" type="number" value={edit.sort_order} onChange={(e) => setEdit({ ...edit, sort_order: e.target.value })} /></Field>
          </div>
          <label className="check"><input type="checkbox" checked={edit.enabled} onChange={(e) => setEdit({ ...edit, enabled: e.target.checked })} /> {tr('वेबसाइट पर दिखाएँ (चालू)', 'Show on website (enabled)')}</label>
          <div className="row">
            <button className="btn btn-primary" type="submit">💾 {tr('सेव करें', 'Save')}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setEdit(null)}>{tr('रद्द करें', 'Cancel')}</button>
          </div>
        </form>
      )}

      <div className="admin-list" data-testid="services-list">
        {data.map((s) => (
          <div key={s.id} className="card admin-item">
            <div className="admin-thumb"><span>{s.icon}</span></div>
            <div className="admin-item-body">
              <strong>{lang === 'hi' ? s.name_hi : s.name_en}</strong>
              <small className="muted">{lang === 'hi' ? s.desc_hi : s.desc_en}</small>
              <span className={`badge ${s.enabled ? 'badge-success' : 'badge-muted'}`}>{s.enabled ? tr('चालू', 'Enabled') : tr('बंद', 'Disabled')}</span>
            </div>
            <div className="admin-item-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => save({ ...s, enabled: !s.enabled }, s.enabled ? tr('सेवा बंद कर दी गई।', 'Service disabled.') : tr('सेवा चालू कर दी गई।', 'Service enabled.'))}>
                {s.enabled ? tr('बंद करें', 'Disable') : tr('चालू करें', 'Enable')}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit({ ...s })}>✏️ {tr('बदलें', 'Edit')}</button>
              <ConfirmButton onConfirm={async () => { try { await deleteService(s.id); toast(tr('सेवा हटा दी गई।', 'Service deleted.')); reload(); site.reload(); } catch (e) { toast(errText(e, tr), 'error'); } }}>🗑️</ConfirmButton>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
