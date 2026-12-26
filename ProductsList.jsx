import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listProducts, listCategories, saveProduct } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, AdminLoading, LoadError } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';
import { useSiteData } from '../../../context/SiteDataContext.jsx';
import { formatPrice } from '../../../utils/format.js';

export default function ProductsList() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const site = useSiteData();
  const { data, loading, error, reload, setData } = useAsync(async () => {
    const [products, categories] = await Promise.all([listProducts(), listCategories()]);
    return { products, categories };
  }, []);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  if (loading && !data) return <AdminLoading />;
  if (error) return <LoadError error={error} onRetry={reload} />;

  const catName = (slug) => { const c = data.categories.find((x) => x.slug === slug); return c ? (lang === 'hi' ? c.name_hi : c.name_en) : slug; };
  const list = data.products.filter((p) => {
    const text = `${p.name} ${p.name_hi} ${p.brand} ${catName(p.category_slug)}`.toLowerCase();
    if (q && !text.includes(q.toLowerCase())) return false;
    if (filter === 'published') return p.is_published;
    if (filter === 'draft') return !p.is_published;
    if (filter === 'out') return p.availability === 'out_of_stock';
    if (filter === 'nophoto') return !(p.images || []).length;
    return true;
  });

  const togglePublish = async (p) => {
    try {
      const saved = await saveProduct({ id: p.id, is_published: !p.is_published });
      setData((d) => ({ ...d, products: d.products.map((x) => (x.id === p.id ? saved : x)) }));
      toast(saved.is_published ? tr('प्रोडक्ट वेबसाइट पर प्रकाशित हो गया।', 'Product published on the website.') : tr('प्रोडक्ट वेबसाइट से छिपा दिया गया।', 'Product hidden from the website.'));
      site.reload();
    } catch (e) { toast(errText(e, tr), 'error'); }
  };

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{tr('प्रोडक्ट', 'Products')} <small className="muted">({data.products.length})</small></h1>
        <Link className="btn btn-primary btn-sm" to="/admin/products/new">➕ {tr('नया प्रोडक्ट', 'New product')}</Link>
      </div>
      <div className="admin-filters">
        <input className="input" type="search" placeholder={tr('प्रोडक्ट खोजें…', 'Search products…')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">{tr('सभी', 'All')}</option>
          <option value="published">{tr('प्रकाशित', 'Published')}</option>
          <option value="draft">{tr('अप्रकाशित (ड्राफ़्ट)', 'Unpublished (draft)')}</option>
          <option value="out">{tr('उपलब्ध नहीं', 'Out of stock')}</option>
          <option value="nophoto">{tr('बिना फ़ोटो', 'Without photo')}</option>
        </select>
      </div>
      {!data.products.length && (
        <div className="card center">
          <p>{tr('अभी कोई प्रोडक्ट नहीं है। पहला प्रोडक्ट जोड़ें और उसकी असली फ़ोटो अपलोड करें।', 'No products yet. Add your first product and upload its original photo.')}</p>
          <Link className="btn btn-primary" to="/admin/products/new">➕ {tr('नया प्रोडक्ट जोड़ें', 'Add new product')}</Link>
        </div>
      )}
      <div className="admin-list" data-testid="admin-products">
        {list.map((p) => (
          <div key={p.id} className="card admin-item">
            <div className="admin-thumb">
              {p.images?.[0] ? <img src={p.images[0]} alt="" loading="lazy" /> : <span aria-hidden="true">📷</span>}
            </div>
            <div className="admin-item-body">
              <strong>{lang === 'hi' && p.name_hi ? p.name_hi : p.name}</strong>
              <small className="muted">{catName(p.category_slug)}{p.brand ? ` · ${p.brand}` : ''}</small>
              <div className="row small">
                <span>{formatPrice(p.price, lang)}</span>
                <span className={`badge ${p.availability === 'in_stock' ? 'badge-success' : p.availability === 'out_of_stock' ? 'badge-danger' : 'badge-muted'}`}>
                  {p.availability === 'in_stock' ? tr('उपलब्ध', 'In stock') : p.availability === 'out_of_stock' ? tr('उपलब्ध नहीं', 'Out of stock') : tr('उपलब्धता अज्ञात', 'Unknown')}
                </span>
                <span className={`badge ${p.is_published ? 'badge-success' : 'badge-muted'}`}>{p.is_published ? tr('प्रकाशित', 'Published') : tr('ड्राफ़्ट', 'Draft')}</span>
                {p.featured && <span className="badge">⭐</span>}
              </div>
            </div>
            <div className="admin-item-actions">
              <Link className="btn btn-ghost btn-sm" to={`/admin/products/${p.id}`}>✏️ {tr('बदलें', 'Edit')}</Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => togglePublish(p)}>
                {p.is_published ? tr('छिपाएँ', 'Unpublish') : tr('प्रकाशित करें', 'Publish')}
              </button>
            </div>
          </div>
        ))}
        {data.products.length > 0 && !list.length && <p className="muted">{tr('कोई प्रोडक्ट नहीं मिला।', 'No products found.')}</p>}
      </div>
    </section>
  );
}
