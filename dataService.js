import { supabase, isSupabaseConfigured } from './supabase.js';
import {
  DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_PHONE_MODELS,
  DEMO_REPAIR_SERVICES, DEFAULT_CONTENT
} from '../data/demoData.js';
import { BUSINESS } from '../config/business.js';

// Normalise a product row so the UI can rely on its shape.
export function normaliseProduct(row) {
  return {
    id: String(row.id),
    name: row.name || '',
    name_hi: row.name_hi || '',
    category_slug: row.category_slug || '',
    description_hi: row.description_hi || '',
    description_en: row.description_en || '',
    price: row.price === null || row.price === undefined || row.price === '' ? null : Number(row.price),
    availability: row.availability || null, // 'in_stock' | 'out_of_stock' | null (unknown)
    brand: row.brand || '',
    images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    compatibility: Array.isArray(row.compatibility) ? row.compatibility : [],
    featured: Boolean(row.featured),
    is_demo: Boolean(row.is_demo),
    sort_order: row.sort_order || 0
  };
}

function demoData(error = null) {
  return {
    source: 'demo',
    preview: false,
    error,
    categories: DEMO_CATEGORIES,
    products: DEMO_PRODUCTS.map(normaliseProduct),
    phoneBrands: [],
    phoneModels: DEMO_PHONE_MODELS,
    repairServices: DEMO_REPAIR_SERVICES,
    content: { ...DEFAULT_CONTENT },
    business: finishBusiness({ ...BUSINESS })
  };
}

// Builds the WhatsApp/Maps links from the (admin-editable) business details.
export function finishBusiness(b) {
  const out = { ...BUSINESS, ...b };
  out.name = String(out.name || '').trim() || BUSINESS.name;
  out.whatsappNumber = String(out.whatsappNumber || BUSINESS.whatsappNumber).replace(/\D/g, '') || BUSINESS.whatsappNumber;
  out.whatsappUrl = `https://wa.me/${out.whatsappNumber}`;
  if (!out.whatsappDisplay) out.whatsappDisplay = `+${out.whatsappNumber}`;
  out.mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(out.address || BUSINESS.address)}`;
  return out;
}

// Load all website data. Uses Supabase when connected, otherwise demo data.
// Visitors only receive PUBLISHED rows (enforced by Row Level Security).
// preview=true (admin only) also loads unpublished products and draft settings.
export async function loadSiteData({ preview = false } = {}) {
  if (!isSupabaseConfigured) return demoData();
  try {
    let prodQuery = supabase.from('products').select('*').order('sort_order').order('created_at', { ascending: false });
    if (!preview) prodQuery = prodQuery.eq('is_published', true);
    const [cats, prods, brands, models, compat, services, settings] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      prodQuery,
      supabase.from('phone_brands').select('*').order('sort_order').order('name'),
      supabase.from('phone_models').select('*').order('brand').order('model'),
      supabase.from('product_compatibility').select('product_id,model_id'),
      supabase.from('repair_services').select('*').order('sort_order'),
      supabase.from('site_settings').select('key,value')
    ]);
    const err = [cats, prods, brands, models, compat, services, settings].find((r) => r.error);
    if (err) throw err.error;

    const settingsMap = Object.fromEntries((settings.data || []).map((r) => [r.key, r.value]));
    const usePreview = preview && (settingsMap.content_draft || settingsMap.business_draft);
    const content = { ...DEFAULT_CONTENT, ...(settingsMap.content || {}), ...(preview ? settingsMap.content_draft || {} : {}) };
    const business = finishBusiness({ ...(settingsMap.business || {}), ...(preview ? settingsMap.business_draft || {} : {}) });

    // Compatibility = only the links the admin added (never guessed).
    const modelById = Object.fromEntries((models.data || []).map((m) => [m.id, m]));
    const compatByProduct = {};
    for (const r of compat.data || []) {
      const m = modelById[r.model_id];
      if (m) (compatByProduct[r.product_id] ||= []).push({ brand: m.brand, model: m.model });
    }

    return {
      source: 'supabase',
      preview: Boolean(preview),
      previewDrafts: Boolean(usePreview),
      error: null,
      categories: cats.data || [],
      products: (prods.data || []).map((p) => normaliseProduct({ ...p, compatibility: compatByProduct[p.id] || [] })),
      phoneBrands: (brands.data || []).map((b) => b.name),
      phoneModels: models.data || [],
      // Apple/iPhone repair can never be shown, even if added by mistake.
      repairServices: (services.data || []).filter(
        (s) => !/iphone|apple|ios/i.test(`${s.name_en} ${s.name_hi}`)
      ),
      content,
      business
    };
  } catch (e) {
    console.warn('Supabase load failed, showing demo data:', e?.message || e);
    return demoData(e?.message || 'load_failed');
  }
}

// ---------- Enquiry saving (only when Supabase is connected) ----------

function makeId() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Uploads an optional repair photo to the PRIVATE bucket "repair-photos".
// The bucket is not public, so customer photos are never shown on the website.
export async function saveRepairEnquiry(enquiry, photoFile) {
  if (!isSupabaseConfigured) return { saved: false, reason: 'not_configured' };
  try {
    let photo_path = null;
    if (photoFile) {
      const ext = (photoFile.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      photo_path = `${makeId()}.${ext || 'jpg'}`;
      const up = await supabase.storage.from('repair-photos').upload(photo_path, photoFile, {
        contentType: photoFile.type, upsert: false
      });
      if (up.error) throw up.error;
    }
    const { error } = await supabase.from('repair_enquiries').insert({ ...enquiry, photo_path });
    if (error) throw error;
    return { saved: true, photoUploaded: Boolean(photo_path) };
  } catch (e) {
    return { saved: false, reason: e?.message || 'save_failed' };
  }
}

export async function saveOrderEnquiry(order) {
  if (!isSupabaseConfigured) return { saved: false, reason: 'not_configured' };
  try {
    const { error } = await supabase.from('order_enquiries').insert(order);
    if (error) throw error;
    return { saved: true };
  } catch (e) {
    return { saved: false, reason: e?.message || 'save_failed' };
  }
}
