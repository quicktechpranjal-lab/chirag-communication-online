import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { PHONE_BRANDS, REPAIR_BLOCKED_BRANDS } from '../config/business.js';
import { isValidIndianMobile } from '../utils/format.js';
import { whatsappLink } from '../utils/whatsapp.js';
import { repairEnquiryMessage } from '../utils/messages.js';
import { saveRepairEnquiry } from '../lib/dataService.js';
import { useBrands } from '../components/shop/BrandGrid.jsx';

// Android brands only. Apple is blocked for repairs.
export const REPAIR_BRANDS = PHONE_BRANDS.filter((b) => !REPAIR_BLOCKED_BRANDS.includes(b));
export const isAppleDevice = (text) => /\b(i\s?phone|ipad|apple|ios)\b/i.test(String(text || ''));
const MAX_PHOTO = 5 * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function RepairEnquiry() {
  const { t, lang } = useLang();
  const { repairServices, business } = useSiteData();
  const repairBrands = useBrands().filter((b) => !REPAIR_BLOCKED_BRANDS.includes(b) && !isAppleDevice(b));
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', phone: '', brand: '', model: '', problem: params.get('problem') || '', description: '' });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    setErrors((er) => ({ ...er, photo: undefined }));
    if (!file) return;
    if (!OK_TYPES.includes(file.type)) { setErrors((er) => ({ ...er, photo: t('err_photo_type') })); e.target.value = ''; return; }
    if (file.size > MAX_PHOTO) { setErrors((er) => ({ ...er, photo: t('err_photo_size') })); e.target.value = ''; return; }
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };
  const clearPhoto = () => { if (preview) URL.revokeObjectURL(preview); setPhoto(null); setPreview(''); };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = t('err_name');
    if (!isValidIndianMobile(form.phone)) e.phone = t('err_phone');
    if (!form.brand) e.brand = t('err_brand');
    else if (REPAIR_BLOCKED_BRANDS.includes(form.brand)) e.brand = t('err_iphone');
    if (!form.model.trim()) e.model = t('err_model');
    else if (isAppleDevice(form.model)) e.model = t('err_iphone');
    if (!form.problem) e.problem = t('err_problem');
    if (form.description.trim().length < 10) e.description = t('err_desc');
    setErrors(e);
    return !Object.keys(e).length;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setStatus(null);
    if (!validate()) return;
    setBusy(true);
    const service = repairServices.find((s) => s.id === form.problem);
    const problemName = service ? (lang === 'hi' ? service.name_hi : service.name_en) : form.problem;
    const message = repairEnquiryMessage({ ...form, problem: problemName, hasPhoto: Boolean(photo) }, lang);
    const url = whatsappLink(message, business.whatsappNumber);
    const res = await saveRepairEnquiry({
      customer_name: form.name.trim(), customer_phone: form.phone.trim(),
      phone_brand: form.brand, phone_model: form.model.trim(),
      problem_category: form.problem, description: form.description.trim(),
      language: lang, status: 'new'
    }, photo);
    setBusy(false);
    setStatus({ saved: res.saved, url });
    window.location.href = url;
  };

  return (
    <>
      <PageHeader title={t('repair_form_title')} subtitle={t('repair_overview_sub')} />
      <section className="section pt-0">
        <div className="container narrow">
          <p className="alert alert-info">🚫 {t('no_iphone_repair')}</p>
          <form className="card" onSubmit={onSubmit} noValidate>
            {status && (
              <div className="alert alert-success" role="status">
                {status.saved ? t('saved_ok') : t('opening_wa')}{' '}
                <a href={status.url} target="_blank" rel="noopener noreferrer">{t('send_whatsapp')} →</a>
                {photo && <p className="small mt-sm">📎 {t('photo_manual')}</p>}
              </div>
            )}
            <div className="field">
              <label htmlFor="r-name">{t('your_name')} *</label>
              <input id="r-name" className="input" value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} aria-invalid={!!errors.name} />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="r-phone">{t('your_phone')} *</label>
              <input id="r-phone" className="input" type="tel" inputMode="numeric" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={14} placeholder="98XXXXXXXX" aria-invalid={!!errors.phone} />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
            <div className="grid grid-2-md">
              <div className="field">
                <label htmlFor="r-brand">{t('phone_brand')} *</label>
                <select id="r-brand" className="select" value={form.brand} onChange={set('brand')} aria-invalid={!!errors.brand}>
                  <option value="">{t('choose')}…</option>
                  {repairBrands.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                {errors.brand && <span className="error-text">{errors.brand}</span>}
              </div>
              <div className="field">
                <label htmlFor="r-model">{t('phone_model')} *</label>
                <input id="r-model" className="input" value={form.model} onChange={set('model')} maxLength={60} placeholder="Galaxy A15 / Note 13" aria-invalid={!!errors.model} />
                {errors.model && <span className="error-text">{errors.model}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="r-problem">{t('problem_category')} *</label>
              <select id="r-problem" className="select" value={form.problem} onChange={set('problem')} aria-invalid={!!errors.problem}>
                <option value="">{t('choose')}…</option>
                {repairServices.map((s) => <option key={s.id} value={s.id}>{lang === 'hi' ? s.name_hi : s.name_en}</option>)}
              </select>
              {errors.problem && <span className="error-text">{errors.problem}</span>}
            </div>
            <div className="field">
              <label htmlFor="r-desc">{t('problem_desc')} *</label>
              <textarea id="r-desc" className="textarea" value={form.description} onChange={set('description')} maxLength={1000} aria-invalid={!!errors.description} />
              {errors.description && <span className="error-text">{errors.description}</span>}
            </div>
            <div className="field">
              <label htmlFor="r-photo">{t('photo_optional')}</label>
              <input id="r-photo" className="input file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} />
              {errors.photo && <span className="error-text">{errors.photo}</span>}
              {preview && (
                <div className="photo-preview">
                  <img src={preview} alt="preview" />
                  <button type="button" className="btn btn-danger btn-sm" onClick={clearPhoto}>{t('remove_photo')}</button>
                </div>
              )}
              <small className="muted">🔒 {t('photo_privacy')} {t('photo_manual')}</small>
            </div>
            <p className="muted small">{t('repair_disclaimer')}</p>
            <button type="submit" className="btn btn-whatsapp btn-block" disabled={busy}>
              {busy ? t('loading') : '💬 ' + t('submit_enquiry')}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
