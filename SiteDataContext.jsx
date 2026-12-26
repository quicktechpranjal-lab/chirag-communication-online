import { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { loadSiteData } from '../lib/dataService.js';
import { useLang } from './LanguageContext.jsx';

const SiteDataContext = createContext(null);
const PREVIEW_KEY = 'cco_preview';

// Preview mode: the admin opens the site with ?preview=1 to see drafts and
// unpublished products. Visitors cannot see drafts (blocked by Supabase RLS).
function readPreviewFlag() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') sessionStorage.setItem(PREVIEW_KEY, '1');
    if (params.get('preview') === '0') sessionStorage.removeItem(PREVIEW_KEY);
    return sessionStorage.getItem(PREVIEW_KEY) === '1';
  } catch { return false; }
}

export function SiteDataProvider({ children }) {
  const [state, setState] = useState({ loading: true, data: null });
  const [preview, setPreviewState] = useState(readPreviewFlag);

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: !s.data }));
    const data = await loadSiteData({ preview });
    setState({ loading: false, data });
  }, [preview]);

  useEffect(() => { reload(); }, [reload]);

  const setPreview = useCallback((on) => {
    try { on ? sessionStorage.setItem(PREVIEW_KEY, '1') : sessionStorage.removeItem(PREVIEW_KEY); } catch { /* ignore */ }
    setPreviewState(Boolean(on));
  }, []);

  return (
    <SiteDataContext.Provider value={{ ...state, reload, preview, setPreview }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  const { lang } = useLang();
  const d = ctx.data;

  const helpers = useMemo(() => {
    const categories = d?.categories || [];
    const products = d?.products || [];
    const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
    return {
      categories,
      products,
      phoneBrands: d?.phoneBrands || [],
      phoneModels: d?.phoneModels || [],
      repairServices: (d?.repairServices || []).filter((s) => s.enabled),
      content: d?.content || {},
      business: d?.business || {},
      source: d?.source || 'demo',
      loadError: d?.error || null,
      catName: (slug) => {
        const c = catBySlug[slug];
        return c ? (lang === 'hi' ? c.name_hi : c.name_en) : slug;
      },
      catBySlug,
      productName: (p) => (lang === 'hi' && p.name_hi ? p.name_hi : p.name),
      getProduct: (id) => products.find((p) => p.id === String(id))
    };
  }, [d, lang]);

  return { loading: ctx.loading, reload: ctx.reload, preview: ctx.preview, setPreview: ctx.setPreview, ...helpers };
}
