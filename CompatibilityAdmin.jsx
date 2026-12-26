import { useState } from 'react';
import { listBrands, addBrand, deleteBrand, listModels, addModel, deleteModel, listCompat, listProducts, setModelCompat } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, ConfirmButton, AdminLoading, LoadError } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';
import { useSiteData } from '../../../context/SiteDataContext.jsx';

// Brands -> models -> which products fit each model.
export default function CompatibilityAdmin() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const site = useSiteData();
  const { data, loading, error, reload } = useAsync(async () => {
    const [brands, models, links, products] = await Promise.all([listBrands(), listModels(), listCompat(), listProducts()]);
    return { brands, models, links, products };
  }, []);
  const [brand, setBrand] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newModel, setNewModel] = useState('');
  const [linkModel, setLinkModel] = useState(null);
  const [picked, setPicked] = useState([]);
  const [q, setQ] = useState('');

  if (loading && !data) return <AdminLoading />;
  if (error) return <LoadError error={error} onRetry={reload} />;

  const run = async (fn, ok) => { try { await fn(); toast(ok); await reload(); site.reload(); return true; } catch (e) { toast(errText(e, tr), 'error'); return false; } };
  const models = data.models.filter((m) => m.brand === brand);
  const countFor = (mid) => data.links.filter((l) => l.model_id === mid).length;

  const openLinks = (m) => { setLinkModel(m); setPicked(data.links.filter((l) => l.model_id === m.id).map((l) => l.product_id)); setQ(''); };

  return (
    <section>
      <h1 className="admin-head">{tr('ब्रांड, मॉडल और कम्पैटिबिलिटी', 'Brands, models and compatibility')}</h1>
      <p className="small muted">{tr('केवल वही जानकारी जोड़ें जो आपने खुद जाँची है। वेबसाइट पर ग्राहक को यही दिखेगा।', 'Only add information you have checked yourself. Customers will see exactly this.')}</p>

      <div className="card stack">
        <h3>1️⃣ {tr('फ़ोन ब्रांड', 'Phone brands')} ({data.brands.length})</h3>
        <div className="chip-list">
          {data.brands.map((b) => (
            <button type="button" key={b.name} className={`chip${brand === b.name ? ' active' : ''}`} onClick={() => { setBrand(b.name); setLinkModel(null); }}>
              {b.name} <small>({data.models.filter((m) => m.brand === b.name).length})</small>
            </button>
          ))}
        </div>
        <form className="row" onSubmit={async (e) => { e.preventDefault(); const n = newBrand.trim(); if (!n) return; if (await run(() => addBrand(n, data.brands.length + 1), tr('ब्रांड जोड़ दिया गया।', 'Brand added.'))) { setNewBrand(''); setBrand(n); } }}>
          <input className="input grow" placeholder={tr('नया ब्रांड नाम', 'New brand name')} value={newBrand} maxLength={40} onChange={(e) => setNewBrand(e.target.value)} />
          <button className="btn btn-primary btn-sm" type="submit">➕ {tr('ब्रांड जोड़ें', 'Add brand')}</button>
        </form>
      </div>

      {brand && (
        <div className="card stack" data-testid="models-card">
          <div className="row-between">
            <h3>2️⃣ {brand} {tr('के मॉडल', 'models')} ({models.length})</h3>
            <ConfirmButton onConfirm={() => run(() => deleteBrand(brand), tr('ब्रांड हटा दिया गया।', 'Brand deleted.')).then(() => setBrand(''))}
              confirmText={tr(`"${brand}" ब्रांड और उसके सभी मॉडल हटाएँ?`, `Delete brand "${brand}" and all its models?`)}>🗑️ {tr('ब्रांड हटाएँ', 'Delete brand')}</ConfirmButton>
          </div>
          <form className="row" onSubmit={async (e) => { e.preventDefault(); const n = newModel.trim(); if (!n) return; if (await run(() => addModel(brand, n), tr('मॉडल जोड़ दिया गया।', 'Model added.'))) setNewModel(''); }}>
            <input className="input grow" placeholder={tr('मॉडल नाम (जैसे Galaxy A15)', 'Model name (e.g. Galaxy A15)')} value={newModel} maxLength={60} onChange={(e) => setNewModel(e.target.value)} />
            <button className="btn btn-primary btn-sm" type="submit">➕ {tr('मॉडल जोड़ें', 'Add model')}</button>
          </form>
          {!models.length && <p className="muted small">{tr('अभी कोई मॉडल नहीं।', 'No models yet.')}</p>}
          <div className="admin-list">
            {models.map((m) => (
              <div key={m.id} className="admin-row">
                <span><strong>{m.model}</strong> <small className="muted">· {countFor(m.id)} {tr('प्रोडक्ट', 'products')}</small></span>
                <span className="row">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openLinks(m)}>🔗 {tr('प्रोडक्ट जोड़ें', 'Link products')}</button>
                  <ConfirmButton onConfirm={() => run(() => deleteModel(m.id), tr('मॉडल हटा दिया गया।', 'Model deleted.'))}>🗑️</ConfirmButton>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {linkModel && (
        <div className="card stack" data-testid="link-card">
          <h3>3️⃣ {tr('कौन से प्रोडक्ट इसमें लगेंगे:', 'Products that fit:')} {linkModel.brand} {linkModel.model}</h3>
          {!data.products.length ? <p className="muted">{tr('पहले प्रोडक्ट जोड़ें।', 'Add products first.')}</p> : (
            <>
              <input className="input" type="search" placeholder={tr('प्रोडक्ट खोजें…', 'Search products…')} value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="check-grid">
                {data.products.filter((p) => `${p.name} ${p.name_hi}`.toLowerCase().includes(q.toLowerCase())).map((p) => (
                  <label key={p.id} className="check">
                    <input type="checkbox" checked={picked.includes(p.id)} onChange={() => setPicked((x) => (x.includes(p.id) ? x.filter((y) => y !== p.id) : [...x, p.id]))} />
                    {lang === 'hi' && p.name_hi ? p.name_hi : p.name}{!p.is_published && <small className="muted"> ({tr('ड्राफ़्ट', 'draft')})</small>}
                  </label>
                ))}
              </div>
            </>
          )}
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={async () => { if (await run(() => setModelCompat(linkModel.id, picked), tr('कम्पैटिबिलिटी सेव हो गई।', 'Compatibility saved.'))) setLinkModel(null); }}>💾 {tr('सेव करें', 'Save')} ({picked.length})</button>
            <button type="button" className="btn btn-ghost" onClick={() => setLinkModel(null)}>{tr('रद्द करें', 'Cancel')}</button>
          </div>
        </div>
      )}
    </section>
  );
}
