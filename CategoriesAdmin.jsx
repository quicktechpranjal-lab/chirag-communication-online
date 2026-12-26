import { useState } from 'react';
import { listCategories, upsertCategory, deleteCategory, categoryProductCounts } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, useToast, errText, ConfirmButton, AdminLoading, LoadError, slugify, Field } from '../../../components/admin/AdminUI.jsx';
import { CATEGORY_GROUPS } from '../../../data/demoData.js';
import { useLang } from '../../../context/LanguageContext.jsx';
import { useSiteData } from '../../../context/SiteDataContext.jsx';

export default function CategoriesAdmin() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const site = useSiteData();
  const { data, loading, error, reload } = useAsync(async () => {
    const [cats, counts] = await Promise.all([listCategories(), categoryProductCounts()]);
    return { cats, counts };
  }, []);
  const [edit, setEdit] = useState(null);

  if (loading && !data) return <AdminLoading />;
  if (error) return <LoadError error={error} onRetry={reload} />;

  const save = async (e) => {
    e.preventDefault();
    const c = { ...edit, slug: edit.isNew ? slugify(edit.slug || edit.name_en) : edit.slug, sort_order: Number(edit.sort_order) || 0 };
    delete c.isNew; delete c.created_at; delete c.id;
    if (!c.name_hi.trim() || !c.name_en.trim() || c.slug.length < 2) { toast(tr('हिंदी और English दोनों नाम लिखें।', 'Enter both Hindi and English names.'), 'error'); return; }
    if (edit.isNew && data.cats.some((x) => x.slug === c.slug)) { toast(tr('यह कैटेगरी पहले से मौजूद है।', 'This category already exists.'), 'error'); return; }
    try { await upsertCategory(c); toast(tr('कैटेगरी सेव हो गई।', 'Category saved.')); setEdit(null); reload(); site.reload(); }
    catch (err) { toast(errText(err, tr), 'error'); }
  };

  const remove = async (slug) => {
    try { await deleteCategory(slug); toast(tr('कैटेगरी हटा दी गई।', 'Category deleted.')); reload(); site.reload(); }
    catch (err) { toast(errText(err, tr), 'error'); }
  };

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{tr('कैटेगरी', 'Categories')} <small className="muted">({data.cats.length})</small></h1>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setEdit({ isNew: true, slug: '', name_hi: '', name_en: '', icon: '📦', group_key: 'other', sort_order: data.cats.length + 1 })}>➕ {tr('नई कैटेगरी', 'New category')}</button>
      </div>

      {edit && (
        <form className="card stack" onSubmit={save} data-testid="category-form">
          <h3>{edit.isNew ? tr('नई कैटेगरी', 'New category') : tr('कैटेगरी बदलें', 'Edit category')}</h3>
          <div className="grid-2-md">
            <Field label={tr('नाम (हिंदी) *', 'Name (Hindi) *')}><input className="input" name="cat_hi" value={edit.name_hi} maxLength={80} onChange={(e) => setEdit({ ...edit, name_hi: e.target.value })} /></Field>
            <Field label={tr('नाम (English) *', 'Name (English) *')}><input className="input" name="cat_en" value={edit.name_en} maxLength={80} onChange={(e) => setEdit({ ...edit, name_en: e.target.value })} /></Field>
            <Field label={tr('आइकन (इमोजी)', 'Icon (emoji)')}><input className="input" value={edit.icon || ''} maxLength={4} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} /></Field>
            <Field label={tr('समूह', 'Group')}>
              <select className="select" value={edit.group_key} onChange={(e) => setEdit({ ...edit, group_key: e.target.value })}>
                {CATEGORY_GROUPS.map((g) => <option key={g.key} value={g.key}>{lang === 'hi' ? g.name_hi : g.name_en}</option>)}
              </select>
            </Field>
            <Field label={tr('क्रम', 'Sort order')}><input className="input" type="number" value={edit.sort_order} onChange={(e) => setEdit({ ...edit, sort_order: e.target.value })} /></Field>
          </div>
          <div className="row">
            <button className="btn btn-primary" type="submit">💾 {tr('सेव करें', 'Save')}</button>
            <button className="btn btn-ghost" type="button" onClick={() => setEdit(null)}>{tr('रद्द करें', 'Cancel')}</button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {data.cats.map((c) => {
          const n = data.counts[c.slug] || 0;
          return (
            <div key={c.slug} className="card admin-item">
              <div className="admin-thumb"><span>{c.icon}</span></div>
              <div className="admin-item-body">
                <strong>{lang === 'hi' ? c.name_hi : c.name_en}</strong>
                <small className="muted">{lang === 'hi' ? c.name_en : c.name_hi} · {n} {tr('प्रोडक्ट', 'products')}</small>
              </div>
              <div className="admin-item-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit({ ...c })}>✏️ {tr('बदलें', 'Edit')}</button>
                <ConfirmButton onConfirm={() => remove(c.slug)} disabled={n > 0}>🗑️ {tr('हटाएँ', 'Delete')}</ConfirmButton>
              </div>
              {n > 0 && <small className="muted admin-note">{tr('इसमें प्रोडक्ट हैं, इसलिए हटाई नहीं जा सकती।', 'Has products, so it cannot be deleted.')}</small>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
