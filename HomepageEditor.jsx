import { useState, useRef } from 'react';
import useDraft from './useDraft.js';
import DraftBar from './DraftBar.jsx';
import { DEFAULT_CONTENT } from '../../../data/demoData.js';
import { listCategories, listProducts, checkPhoto, uploadOriginalPhoto } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, Field, AdminLoading, LoadError } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';

// Homepage text in Hindi and English + banner + featured items + announcement.
export default function HomepageEditor() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const draft = useDraft('content', DEFAULT_CONTENT);
  const meta = useAsync(async () => { const [c, p] = await Promise.all([listCategories(), listProducts()]); return { cats: c, products: p }; }, []);
  const [tab, setTab] = useState('hi');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  if (draft.error) return <LoadError error={draft.error} onRetry={draft.load} />;
  if (meta.error) return <LoadError error={meta.error} onRetry={meta.reload} />;
  if (draft.loading || !draft.value || !meta.data) return <AdminLoading />;
  const v = draft.value;
  const f = (k) => `${k}_${tab}`;
  const toggleIn = (key, item) => { const arr = Array.isArray(v[key]) ? v[key] : []; draft.set(key, arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]); };

  const uploadBanner = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    const p = checkPhoto(file);
    if (p) { toast(p === 'type' ? tr('केवल JPG, PNG या WEBP फ़ोटो।', 'Only JPG, PNG or WEBP.') : tr('फ़ोटो 10MB से बड़ी है।', 'Photo is larger than 10MB.'), 'error'); return; }
    setUploading(true);
    try { draft.set('banner_image', await uploadOriginalPhoto('banners', file)); toast(tr('बैनर फ़ोटो अपलोड हो गई। अब सेव/प्रकाशित करें।', 'Banner uploaded. Now Save / Publish.')); }
    catch (err) { toast(errText(err, tr), 'error'); } finally { setUploading(false); }
  };

  return (
    <section>
      <h1 className="admin-head">{tr('होमपेज एडिटर', 'Homepage editor')}</h1>
      <p className="small muted">{tr('"सेव करें" से ड्राफ़्ट बनता है, "प्रीव्यू" से देखें, "प्रकाशित करें" से ग्राहकों को दिखेगा।', '"Save" keeps a draft, "Preview" shows it to you, "Publish" makes it live.')}</p>

      <div className="card stack">
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'hi'} className={`chip${tab === 'hi' ? ' active' : ''}`} onClick={() => setTab('hi')}>हिंदी</button>
          <button type="button" role="tab" aria-selected={tab === 'en'} className={`chip${tab === 'en' ? ' active' : ''}`} onClick={() => setTab('en')}>English</button>
        </div>
        <Field label={tr('मुख्य हेडिंग', 'Main heading')}><input className="input" name={f('hero_title')} value={v[f('hero_title')] || ''} maxLength={120} onChange={(e) => draft.set(f('hero_title'), e.target.value)} /></Field>
        <Field label={tr('विवरण', 'Description')}><textarea className="textarea" name={f('hero_desc')} rows={3} maxLength={400} value={v[f('hero_desc')] || ''} onChange={(e) => draft.set(f('hero_desc'), e.target.value)} /></Field>
        <Field label={tr('घोषणा (ऊपर पट्टी में, खाली = नहीं दिखेगी)', 'Announcement (top bar, empty = hidden)')}><input className="input" name={f('announcement')} value={v[f('announcement')] || ''} maxLength={200} onChange={(e) => draft.set(f('announcement'), e.target.value)} /></Field>
        <Field label={tr('हमारे बारे में (About पेज)', 'About us (About page)')}><textarea className="textarea" rows={4} maxLength={2000} value={v[f('about')] || ''} onChange={(e) => draft.set(f('about'), e.target.value)} /></Field>
      </div>

      <div className="card stack">
        <h3>🖼️ {tr('बैनर फ़ोटो (दुकान/प्रोडक्ट की असली फ़ोटो)', 'Banner photo (real shop/product photo)')}</h3>
        {v.banner_image ? <div className="img-frame admin-banner"><img src={v.banner_image} alt="" /></div> : <p className="muted small">{tr('कोई बैनर नहीं।', 'No banner.')}</p>}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={uploadBanner} />
        <div className="row">
          <button type="button" className="btn btn-ghost btn-sm" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? tr('अपलोड हो रहा है…', 'Uploading…') : `📷 ${v.banner_image ? tr('बैनर बदलें', 'Replace banner') : tr('बैनर अपलोड करें', 'Upload banner')}`}</button>
          {v.banner_image && <button type="button" className="btn btn-danger btn-sm" onClick={() => draft.set('banner_image', '')}>🗑️ {tr('बैनर हटाएँ', 'Remove banner')}</button>}
        </div>
      </div>

      <div className="card stack">
        <h3>🗂️ {tr('होमपेज पर लोकप्रिय कैटेगरी', 'Featured categories on homepage')}</h3>
        <div className="check-grid">
          {meta.data.cats.map((c) => (
            <label key={c.slug} className="check"><input type="checkbox" checked={(v.featured_category_slugs || []).includes(c.slug)} onChange={() => toggleIn('featured_category_slugs', c.slug)} /> {c.icon} {lang === 'hi' ? c.name_hi : c.name_en}</label>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h3>⭐ {tr('होमपेज पर फ़ीचर्ड प्रोडक्ट', 'Featured products on homepage')}</h3>
        <p className="small muted">{tr('कोई न चुनें तो "फ़ीचर्ड" निशान वाले प्रोडक्ट दिखेंगे। केवल प्रकाशित प्रोडक्ट ग्राहकों को दिखते हैं।', 'If none are selected, products marked "Featured" are shown. Only published products are visible to customers.')}</p>
        {!meta.data.products.length ? <p className="muted small">{tr('अभी कोई प्रोडक्ट नहीं।', 'No products yet.')}</p> : (
          <div className="check-grid">
            {meta.data.products.map((p) => (
              <label key={p.id} className="check"><input type="checkbox" checked={(v.featured_product_ids || []).includes(p.id)} onChange={() => toggleIn('featured_product_ids', p.id)} /> {lang === 'hi' && p.name_hi ? p.name_hi : p.name}{!p.is_published && <small className="muted"> ({tr('ड्राफ़्ट', 'draft')})</small>}</label>
            ))}
          </div>
        )}
      </div>

      <DraftBar draft={draft} validate={() => (!v.hero_title_hi?.trim() || !v.hero_title_en?.trim() ? tr('हिंदी और English दोनों हेडिंग लिखें।', 'Enter the heading in both Hindi and English.') : null)} />
    </section>
  );
}
