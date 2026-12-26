import { supabase } from './supabase.js';

// All admin operations. Every call is checked again by Supabase Row Level Security,
// so even a modified browser cannot change data without a real admin login.

const must = ({ data, error, count }) => { if (error) throw new Error(error.message); return count ?? data; };
export const PRODUCT_BUCKET = 'product-images';
export const REPAIR_BUCKET = 'repair-photos';
export const MAX_PRODUCT_PHOTO = 10 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const uid = () => (crypto?.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

// ---------- Overview ----------
export async function getStats() {
  const c = (q) => q.then((r) => must(r));
  const [products, published, available, categories, ordersNew, orders, repairsNew, repairs] = await Promise.all([
    c(supabase.from('products').select('id', { count: 'exact', head: true })),
    c(supabase.from('products').select('id', { count: 'exact', head: true }).eq('is_published', true)),
    c(supabase.from('products').select('id', { count: 'exact', head: true }).eq('availability', 'in_stock')),
    c(supabase.from('categories').select('slug', { count: 'exact', head: true })),
    c(supabase.from('order_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new')),
    c(supabase.from('order_enquiries').select('id', { count: 'exact', head: true })),
    c(supabase.from('repair_enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new')),
    c(supabase.from('repair_enquiries').select('id', { count: 'exact', head: true }))
  ]);
  const unavailable = must(await supabase.from('products').select('id', { count: 'exact', head: true }).eq('availability', 'out_of_stock'));
  return { products, published, available, unavailable, categories, ordersNew, orders, repairsNew, repairs };
}

// ---------- Products ----------
export const listProducts = async () => must(await supabase.from('products').select('*').order('sort_order').order('created_at', { ascending: false }));
export const getProduct = async (id) => must(await supabase.from('products').select('*').eq('id', id).maybeSingle());
export async function saveProduct(product) {
  const row = { ...product };
  delete row.created_at; delete row.updated_at;
  if (row.id) return must(await supabase.from('products').update(row).eq('id', row.id).select().single());
  delete row.id;
  return must(await supabase.from('products').insert(row).select().single());
}
export async function deleteProduct(product) {
  const paths = (product.images || []).map(pathFromPublicUrl).filter(Boolean);
  must(await supabase.from('products').delete().eq('id', product.id));
  if (paths.length) await supabase.storage.from(PRODUCT_BUCKET).remove(paths);
}

// ---------- Product photos (ORIGINAL files are uploaded unchanged) ----------
export function pathFromPublicUrl(url) {
  const marker = `/storage/v1/object/public/${PRODUCT_BUCKET}/`;
  const i = String(url || '').indexOf(marker);
  return i === -1 ? null : decodeURIComponent(String(url).slice(i + marker.length).split('?')[0]);
}
export function checkPhoto(file) {
  if (!PHOTO_TYPES.includes(file.type)) return 'type';
  if (file.size > MAX_PRODUCT_PHOTO) return 'size';
  return null;
}
export async function uploadOriginalPhoto(folder, file) {
  const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' })[file.type] || 'jpg';
  const path = `${folder}/${uid()}.${ext}`;
  must(await supabase.storage.from(PRODUCT_BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false }));
  return supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(path).data.publicUrl;
}
export async function deletePhotoByUrl(url) {
  const p = pathFromPublicUrl(url);
  if (p) await supabase.storage.from(PRODUCT_BUCKET).remove([p]);
}
export const setProductImages = async (id, images) => must(await supabase.from('products').update({ images }).eq('id', id).select('images').single());

// ---------- Categories ----------
export const listCategories = async () => must(await supabase.from('categories').select('*').order('sort_order'));
export const upsertCategory = async (c) => must(await supabase.from('categories').upsert(c).select().single());
export const deleteCategory = async (slug) => must(await supabase.from('categories').delete().eq('slug', slug));
export async function categoryProductCounts() {
  const rows = must(await supabase.from('products').select('category_slug'));
  return rows.reduce((m, r) => ({ ...m, [r.category_slug]: (m[r.category_slug] || 0) + 1 }), {});
}

// ---------- Brands, models, compatibility ----------
export const listBrands = async () => must(await supabase.from('phone_brands').select('*').order('sort_order').order('name'));
export const addBrand = async (name, sort_order = 99) => must(await supabase.from('phone_brands').insert({ name, sort_order }));
export const deleteBrand = async (name) => must(await supabase.from('phone_brands').delete().eq('name', name));
export const listModels = async () => must(await supabase.from('phone_models').select('*').order('brand').order('model'));
export const addModel = async (brand, model) => must(await supabase.from('phone_models').insert({ brand, model }).select().single());
export const deleteModel = async (id) => must(await supabase.from('phone_models').delete().eq('id', id));
export const listCompat = async () => must(await supabase.from('product_compatibility').select('product_id,model_id'));
export async function setProductCompat(productId, modelIds) {
  must(await supabase.from('product_compatibility').delete().eq('product_id', productId));
  if (modelIds.length) must(await supabase.from('product_compatibility').insert(modelIds.map((model_id) => ({ product_id: productId, model_id }))));
}
export async function setModelCompat(modelId, productIds) {
  must(await supabase.from('product_compatibility').delete().eq('model_id', modelId));
  if (productIds.length) must(await supabase.from('product_compatibility').insert(productIds.map((product_id) => ({ product_id, model_id: modelId }))));
}

// ---------- Repair services ----------
export const IPHONE_WORDS = /(iphone|ipad|apple|ios|आईफ़ोन|आईफोन)/i;
export const listServices = async () => must(await supabase.from('repair_services').select('*').order('sort_order'));
export async function upsertService(s) {
  if (IPHONE_WORDS.test(`${s.id} ${s.name_hi} ${s.name_en} ${s.desc_en} ${s.desc_hi}`)) throw new Error('IPHONE_BLOCKED');
  return must(await supabase.from('repair_services').upsert(s).select().single());
}
export const deleteService = async (id) => must(await supabase.from('repair_services').delete().eq('id', id));

// ---------- Enquiries ----------
export const listOrders = async () => must(await supabase.from('order_enquiries').select('*').order('created_at', { ascending: false }));
export const updateOrderStatus = async (id, status) => must(await supabase.from('order_enquiries').update({ status }).eq('id', id));
export const deleteOrder = async (id) => must(await supabase.from('order_enquiries').delete().eq('id', id));
export const listRepairs = async () => must(await supabase.from('repair_enquiries').select('*').order('created_at', { ascending: false }));
export const updateRepairStatus = async (id, status) => must(await supabase.from('repair_enquiries').update({ status }).eq('id', id));
export async function deleteRepair(r) {
  must(await supabase.from('repair_enquiries').delete().eq('id', r.id));
  if (r.photo_path) await supabase.storage.from(REPAIR_BUCKET).remove([r.photo_path]);
}
// Private photo: a temporary link valid for 5 minutes, only for admins.
export async function repairPhotoUrl(path) {
  const { data, error } = await supabase.storage.from(REPAIR_BUCKET).createSignedUrl(path, 300);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

// ---------- Settings: Save (draft) / Publish ----------
export async function getSettings() {
  const rows = must(await supabase.from('site_settings').select('*'));
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
export const saveDraft = async (kind, value) =>
  must(await supabase.from('site_settings').upsert({ key: `${kind}_draft`, value, updated_at: new Date().toISOString() }));
export async function publish(kind, value) {
  const now = new Date().toISOString();
  must(await supabase.from('site_settings').upsert([
    { key: kind, value, updated_at: now },
    { key: `${kind}_draft`, value, updated_at: now }
  ]));
}

// ---------- Backup ----------
export async function fullBackup() {
  const [products, categories, brands, models, compat, services, settings, orders, repairs] = await Promise.all([
    listProducts(), listCategories(), listBrands(), listModels(), listCompat(), listServices(), getSettings(), listOrders(), listRepairs()
  ]);
  return {
    exported_at: new Date().toISOString(), site: 'Chirag Communication Online', version: 1,
    products, categories, phone_brands: brands, phone_models: models, product_compatibility: compat,
    repair_services: services, site_settings: settings, order_enquiries: orders, repair_enquiries: repairs
  };
}
