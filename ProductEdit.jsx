import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getProduct, saveProduct, deleteProduct, listCategories, listModels, listBrands, listCompat, setProductCompat
} from '../../../lib/adminApi.js';
import { useTr, useToast, errText, Field, ConfirmButton, AdminLoading, LoadError } from '../../../components/admin/AdminUI.jsx';
import ImageManager from '../../../components/admin/ImageManager.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';
import { useSiteData } from '../../../context/SiteDataContext.jsx';

const EMPTY = {
  name: '', name_hi: '', category_slug: '', brand: '', description_hi: '', description_en: '',
  price: '', availability: '', specs: [], images: [], featured: false, is_published: false, sort_order: 0
};

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const site = useSiteData();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [meta, setMeta] = useState(null); // categories, models, brands
  const [compat, setCompat] = useState([]); // selected model ids
  const [compatBrand, setCompatBrand] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const [categories, models, brands, links, product] = await Promise.all([
        listCategories(), listModels(), listBrands(), isNew ? [] : listCompat(), isNew ? null : getProduct(id)
      ]);
      if (!isNew && !product) throw new Error(tr('प्रोडक्ट नहीं मिला।', 'Product not found.'));
      setMeta({ categories, models, brands: brands.map((b) => b.name) });
      if (product) {
        setForm({ ...EMPTY, ...product, price: product.price ?? '', availability: product.availability || '', specs: product.specs || [], images: product.images || [] });
        setCompat(links.filter((l) => l.product_id === id).map((l) => l.model_id));
      } else setForm({ ...EMPTY, category_slug: categories[0]?.slug || '' });
      setDirty(false);
    } catch (e) { setError(e); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setDirty(true); };
  const modelsById = useMemo(() => Object.fromEntries((meta?.models || []).map((m) => [m.id, m])), [meta]);

  if (error) return <LoadError error={error} onRetry={load} />;
  if (!meta) return <AdminLoading />;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = tr('प्रोडक्ट का नाम लिखें।', 'Enter the product name.');
    if (!form.category_slug) e.category_slug = tr('कैटेगरी चुनें।', 'Choose a category.');
    if (form.price !== '' && (Number.isNaN(Number(form.price)) || Number(form.price) < 0)) e.price = tr('कीमत सही नंबर में लिखें, या खाली छोड़ें।', 'Enter a valid price, or leave it empty.');
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async (overrides = {}, message) => {
    if (!validate()) { toast(tr('कृपया लाल रंग वाले फ़ील्ड ठीक करें।', 'Please fix the fields marked in red.'), 'error'); return null; }
    setBusy(true);
    try {
      const row = {
        id: isNew ? undefined : id,
        name: form.name.trim(), name_hi: form.name_hi.trim(), category_slug: form.category_slug, brand: form.brand.trim(),
        description_hi: form.description_hi, description_en: form.description_en,
        price: form.price === '' ? null : Number(form.price),
        availability: form.availability || null,
        specs: form.specs.filter((s) => s.label.trim() && s.value.trim()).map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
        featured: form.featured, sort_order: Number(form.sort_order) || 0,
        is_published: form.is_published,
        ...overrides
      };
      if (!isNew) delete row.images; // photos are saved separately by the photo manager
      const saved = await saveProduct(row);
      await setProductCompat(saved.id, compat);
      setDirty(false);
      toast(message || tr('बदलाव सेव हो गए।', 'Changes saved.'));
      site.reload();
      if (isNew) navigate(`/admin/products/${saved.id}`, { replace: true });
      else setForm((f) => ({ ...f, ...saved, price: saved.price ?? '', availability: saved.availability || '' }));
      return saved;
    } catch (e) { toast(errText(e, tr), 'error'); return null; }
    finally { setBusy(false); }
  };

  const preview = async () => {
    const saved = await save({}, tr('सेव हो गया, प्रीव्यू खुल रहा है…', 'Saved, opening preview…'));
    if (saved) window.open(`/product/${saved.id}?preview=1`, '_blank', 'noopener');
  };

  const remove = async () => {
    try {
      await deleteProduct({ id, images: form.images });
      toast(tr('प्रोडक्ट और उसकी फ़ोटो हटा दी गईं।', 'Product and its photos deleted.'));
      site.reload();
      navigate('/admin/products', { replace: true });
    } catch (e) { toast(errText(e, tr), 'error'); }
  };

  const brandModels = meta.models.filter((m) => m.brand === compatBrand);
  const toggleModel = (mid) => { setCompat((c) => (c.includes(mid) ? c.filter((x) => x !== mid) : [...c, mid])); setDirty(true); };
  const catLabel = (c) => `${c.icon || ''} ${lang === 'hi' ? c.name_hi : c.name_en}`;

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{isNew ? tr('नया प्रोडक्ट', 'New product') : tr('प्रोडक्ट बदलें', 'Edit product')}</h1>
        <Link to="/admin/products" className="btn btn-ghost btn-sm">← {tr('सूची', 'List')}</Link>
      </div>
      {!isNew && (
        <p className="small">
          {tr('स्थिति:', 'Status:')}{' '}
          <span className={`badge ${form.is_published ? 'badge-success' : 'badge-muted'}`} data-testid="publish-state">{form.is_published ? tr('वेबसाइट पर प्रकाशित', 'Published on website') : tr('ड्राफ़्ट (ग्राहकों को नहीं दिखता)', 'Draft (hidden from customers)')}</span>
          {dirty && <span className="badge badge-demo"> {tr('बिना सेव बदलाव', 'Unsaved changes')}</span>}
        </p>
      )}

      <form className="admin-form" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <div className="card stack">
          <h3>📝 {tr('मुख्य जानकारी', 'Main details')}</h3>
          <div className="grid-2-md">
            <Field label={tr('प्रोडक्ट नाम (English) *', 'Product name (English) *')}>
              <input className="input" name="name" value={form.name} maxLength={150} onChange={(e) => set('name', e.target.value)} aria-invalid={Boolean(errors.name)} />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </Field>
            <Field label={tr('प्रोडक्ट नाम (हिंदी)', 'Product name (Hindi)')}>
              <input className="input" name="name_hi" value={form.name_hi} maxLength={150} onChange={(e) => set('name_hi', e.target.value)} />
            </Field>
            <Field label={tr('कैटेगरी *', 'Category *')}>
              <select className="select" name="category_slug" value={form.category_slug} onChange={(e) => set('category_slug', e.target.value)}>
                <option value="">—</option>
                {meta.categories.map((c) => <option key={c.slug} value={c.slug}>{catLabel(c)}</option>)}
              </select>
              {errors.category_slug && <span className="error-text">{errors.category_slug}</span>}
            </Field>
            <Field label={tr('प्रोडक्ट का ब्रांड (जैसे boAt)', 'Product brand (e.g. boAt)')}>
              <input className="input" name="brand" value={form.brand} maxLength={60} onChange={(e) => set('brand', e.target.value)} />
            </Field>
          </div>
          <Field label={tr('विवरण (हिंदी)', 'Description (Hindi)')}>
            <textarea className="textarea" name="description_hi" rows={4} maxLength={3000} value={form.description_hi} onChange={(e) => set('description_hi', e.target.value)} />
          </Field>
          <Field label={tr('विवरण (English)', 'Description (English)')}>
            <textarea className="textarea" name="description_en" rows={4} maxLength={3000} value={form.description_en} onChange={(e) => set('description_en', e.target.value)} />
          </Field>
        </div>

        <div className="card stack">
          <h3>💰 {tr('कीमत और स्टॉक', 'Price and stock')}</h3>
          <div className="grid-2-md">
            <Field label={tr('कीमत (₹)', 'Price (₹)')} hint={tr('खाली छोड़ें तो वेबसाइट पर "कीमत पूछें" दिखेगा।', 'Leave empty to show "Price on Request".')}>
              <input className="input" name="price" type="number" inputMode="decimal" min="0" step="1" value={form.price} onChange={(e) => set('price', e.target.value)} />
              {errors.price && <span className="error-text">{errors.price}</span>}
            </Field>
            <Field label={tr('उपलब्धता', 'Availability')}>
              <select className="select" name="availability" value={form.availability} onChange={(e) => set('availability', e.target.value)}>
                <option value="">{tr('पता नहीं / पूछें', 'Unknown / ask')}</option>
                <option value="in_stock">{tr('उपलब्ध है', 'In stock')}</option>
                <option value="out_of_stock">{tr('उपलब्ध नहीं', 'Out of stock')}</option>
              </select>
            </Field>
            <Field label={tr('क्रम (छोटा नंबर पहले दिखेगा)', 'Sort order (smaller shows first)')}>
              <input className="input" type="number" inputMode="numeric" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
            </Field>
            <label className="check"><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> ⭐ {tr('होमपेज पर फ़ीचर्ड', 'Featured on homepage')}</label>
          </div>
        </div>

        <div className="card stack">
          <h3>📋 {tr('स्पेसिफ़िकेशन', 'Specifications')}</h3>
          {form.specs.map((s, i) => (
            <div key={i} className="spec-row">
              <input className="input" placeholder={tr('नाम (जैसे Bluetooth)', 'Label (e.g. Bluetooth)')} value={s.label} onChange={(e) => set('specs', form.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <input className="input" placeholder={tr('मान (जैसे 5.3)', 'Value (e.g. 5.3)')} value={s.value} onChange={(e) => set('specs', form.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
              <button type="button" className="btn btn-danger btn-sm" aria-label={tr('हटाएँ', 'Remove')} onClick={() => set('specs', form.specs.filter((_, j) => j !== i))}>✖</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('specs', [...form.specs, { label: '', value: '' }])}>➕ {tr('स्पेसिफ़िकेशन जोड़ें', 'Add specification')}</button>
          <small className="muted">{tr('केवल वही लिखें जो पैकेट/प्रोडक्ट पर सच में लिखा है।', 'Only write what is actually printed on the product/box.')}</small>
        </div>

        <div className="card stack">
          <h3>📱 {tr('किन फ़ोन मॉडल में लगेगा (कम्पैटिबिलिटी)', 'Compatible phone models')}</h3>
          <p className="small muted">{tr('केवल वही मॉडल चुनें जिनकी आपने खुद जाँच की है। अंदाज़े से न चुनें।', 'Only select models you have checked yourself. Do not guess.')}</p>
          {compat.length > 0 && (
            <div className="chip-list">
              {compat.map((mid) => modelsById[mid] && (
                <button type="button" key={mid} className="chip" onClick={() => toggleModel(mid)}>{modelsById[mid].brand} {modelsById[mid].model} ✖</button>
              ))}
            </div>
          )}
          {!meta.models.length ? (
            <p className="small">{tr('अभी कोई फ़ोन मॉडल नहीं जोड़ा गया।', 'No phone models added yet.')} <Link to="/admin/compatibility">{tr('मॉडल जोड़ें', 'Add models')}</Link></p>
          ) : (
            <>
              <select className="select" value={compatBrand} onChange={(e) => setCompatBrand(e.target.value)} aria-label={tr('ब्रांड चुनें', 'Choose brand')}>
                <option value="">{tr('— ब्रांड चुनें —', '— Choose brand —')}</option>
                {meta.brands.filter((b) => meta.models.some((m) => m.brand === b)).map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              {compatBrand && (
                <div className="check-grid">
                  {brandModels.map((m) => (
                    <label key={m.id} className="check"><input type="checkbox" checked={compat.includes(m.id)} onChange={() => toggleModel(m.id)} /> {m.model}</label>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {isNew ? (
          <div className="alert alert-info">{tr('फ़ोटो जोड़ने के लिए पहले प्रोडक्ट सेव करें।', 'Save the product first, then you can add photos.')}</div>
        ) : (
          <ImageManager productId={id} images={form.images} onChange={(images) => { setForm((f) => ({ ...f, images })); site.reload(); }} />
        )}

        <div className="admin-savebar">
          <button type="submit" className="btn btn-primary" disabled={busy} data-testid="save-product">💾 {busy ? tr('सेव हो रहा है…', 'Saving…') : tr('सेव करें', 'Save')}</button>
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={preview}>👁️ {tr('प्रीव्यू', 'Preview')}</button>
          {form.is_published ? (
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={async () => { const s = await save({ is_published: false }, tr('प्रोडक्ट वेबसाइट से छिपा दिया गया।', 'Product hidden from the website.')); if (s) { setForm((f) => ({ ...f, is_published: false })); setDirty(false); } }}>🙈 {tr('छिपाएँ (Unpublish)', 'Unpublish')}</button>
          ) : (
            <button type="button" className="btn btn-whatsapp" disabled={busy} data-testid="publish-product" onClick={async () => { const s = await save({ is_published: true }, tr('प्रोडक्ट वेबसाइट पर प्रकाशित हो गया।', 'Product published on the website.')); if (s) { setForm((f) => ({ ...f, is_published: true })); setDirty(false); } }}>🚀 {tr('प्रकाशित करें (Publish)', 'Publish')}</button>
          )}
          {!isNew && <ConfirmButton onConfirm={remove} confirmText={tr('यह प्रोडक्ट और उसकी सभी फ़ोटो हमेशा के लिए हटाएँ?', 'Delete this product and all its photos permanently?')}>🗑️ {tr('प्रोडक्ट हटाएँ', 'Delete product')}</ConfirmButton>}
        </div>
      </form>
    </section>
  );
}
