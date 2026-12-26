import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ProductGrid from '../components/shop/ProductGrid.jsx';
import DemoNotice from '../components/shop/DemoNotice.jsx';
import Loader from '../components/common/Loader.jsx';
import { CATEGORY_GROUPS } from '../data/demoData.js';

export function searchProducts(products, q, catName) {
  const query = q.trim().toLowerCase();
  if (!query) return products;
  const words = query.split(/\s+/);
  return products.filter((p) => {
    const hay = [
      p.name, p.name_hi, p.brand, p.description_hi, p.description_en, catName(p.category_slug),
      ...p.compatibility.map((c) => `${c.brand} ${c.model}`)
    ].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

export default function Shop() {
  const { t, lang } = useLang();
  const { loading, products, categories, catName } = useSiteData();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const byCat = category ? products.filter((p) => p.category_slug === category) : products;
    return searchProducts(byCat, q, catName);
  }, [products, category, q, catName]);

  const groups = CATEGORY_GROUPS.map((g) => ({
    ...g, items: categories.filter((c) => c.group_key === g.key)
  }));
  const ungrouped = categories.filter((c) => !CATEGORY_GROUPS.some((g) => g.key === c.group_key));

  return (
    <>
      <PageHeader title={category ? catName(category) : t('nav_shop')} />
      <section className="section pt-0">
        <div className="container">
          <div className="filters">
            <label className="sr-only" htmlFor="shop-search">{t('search_placeholder')}</label>
            <input id="shop-search" type="search" className="input" placeholder={t('search_placeholder')}
                   value={q} onChange={(e) => update('q', e.target.value)} />
            <label className="sr-only" htmlFor="shop-cat">{t('category')}</label>
            <select id="shop-cat" className="select" value={category} onChange={(e) => update('category', e.target.value)}>
              <option value="">{t('all_categories')}</option>
              {groups.map((g) => g.items.length > 0 && (
                <optgroup key={g.key} label={lang === 'hi' ? g.name_hi : g.name_en}>
                  {g.items.map((c) => <option key={c.slug} value={c.slug}>{lang === 'hi' ? c.name_hi : c.name_en}</option>)}
                </optgroup>
              ))}
              {ungrouped.map((c) => <option key={c.slug} value={c.slug}>{lang === 'hi' ? c.name_hi : c.name_en}</option>)}
            </select>
          </div>
          <div className="row-between mb">
            <span className="muted" data-testid="result-count">{filtered.length} {t('results')}</span>
            {(q || category) && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setParams({}, { replace: true })}>{t('clear_filters')}</button>
            )}
          </div>
          <DemoNotice />
          {loading ? <Loader /> : <ProductGrid products={filtered} />}
        </div>
      </section>
    </>
  );
}
