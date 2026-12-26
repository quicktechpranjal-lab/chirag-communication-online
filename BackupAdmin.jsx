import { useState } from 'react';
import { fullBackup } from '../../../lib/adminApi.js';
import { downloadFile, toCSV, stamp } from '../../../utils/download.js';
import { useTr, useToast, errText } from '../../../components/admin/AdminUI.jsx';

export default function BackupAdmin() {
  const tr = useTr();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    try { const b = await fullBackup(); fn(b); toast(tr('फ़ाइल डाउनलोड हो गई (Downloads फ़ोल्डर देखें)।', 'File downloaded (check the Downloads folder).')); }
    catch (e) { toast(errText(e, tr), 'error'); } finally { setBusy(false); }
  };
  const json = (name, data) => downloadFile(`cco-${name}-${stamp()}.json`, JSON.stringify(data, null, 2));
  const csv = (name, rows, cols) => downloadFile(`cco-${name}-${stamp()}.csv`, toCSV(rows, cols), 'text/csv');

  const buttons = [
    ['full', tr('पूरा बैकअप (JSON) — सब कुछ', 'Full backup (JSON) — everything'), (b) => json('full-backup', b)],
    ['p-json', tr('प्रोडक्ट (JSON)', 'Products (JSON)'), (b) => json('products', b.products)],
    ['p-csv', tr('प्रोडक्ट (CSV / Excel)', 'Products (CSV / Excel)'), (b) => csv('products', b.products, ['id', 'name', 'name_hi', 'category_slug', 'brand', 'price', 'availability', 'is_published', 'featured', 'description_hi', 'description_en', 'specs', 'images', 'sort_order', 'created_at'])],
    ['c-csv', tr('कैटेगरी (CSV)', 'Categories (CSV)'), (b) => csv('categories', b.categories, ['slug', 'group_key', 'name_hi', 'name_en', 'icon', 'sort_order'])],
    ['compat', tr('कम्पैटिबिलिटी (CSV)', 'Compatibility (CSV)'), (b) => {
      const pm = Object.fromEntries(b.products.map((p) => [p.id, p.name])); const mm = Object.fromEntries(b.phone_models.map((m) => [m.id, m]));
      csv('compatibility', b.product_compatibility.map((l) => ({ product: pm[l.product_id], brand: mm[l.model_id]?.brand, model: mm[l.model_id]?.model, product_id: l.product_id, model_id: l.model_id })), ['product', 'brand', 'model', 'product_id', 'model_id']);
    }],
    ['o-csv', tr('ऑर्डर पूछताछ (CSV)', 'Order enquiries (CSV)'), (b) => csv('order-enquiries', b.order_enquiries, ['created_at', 'customer_name', 'customer_phone', 'status', 'subtotal', 'items', 'note', 'language', 'id'])],
    ['r-csv', tr('रिपेयर पूछताछ (CSV)', 'Repair enquiries (CSV)'), (b) => csv('repair-enquiries', b.repair_enquiries, ['created_at', 'customer_name', 'customer_phone', 'status', 'phone_brand', 'phone_model', 'problem_category', 'description', 'photo_path', 'id'])],
    ['s-json', tr('सेटिंग्स (JSON)', 'Settings (JSON)'), (b) => json('settings', b.site_settings)]
  ];

  return (
    <section>
      <h1 className="admin-head">{tr('बैकअप और एक्सपोर्ट', 'Backup and export')}</h1>
      <p className="small muted">{tr('हर हफ़्ते कम से कम एक बार "पूरा बैकअप" डाउनलोड करें और Google Drive में रखें।', 'Download a "Full backup" at least once a week and keep it in Google Drive.')}</p>
      <div className="admin-list">
        {buttons.map(([k, label, fn]) => (
          <button key={k} type="button" className={`btn ${k === 'full' ? 'btn-primary' : 'btn-ghost'} btn-block`} disabled={busy} onClick={() => run(fn)} data-testid={`backup-${k}`}>⬇️ {label}</button>
        ))}
      </div>
      <div className="card stack mt">
        <h3>📷 {tr('फ़ोटो का बैकअप कैसे लें', 'How to back up photos')}</h3>
        <ol className="small">
          <li>{tr('सबसे आसान: प्रोडक्ट की असली फ़ोटो अपने फ़ोन की गैलरी से Google Photos / Google Drive में एक फ़ोल्डर "Chirag Products" में भी रखें।', 'Easiest: also keep the original product photos from your phone gallery in a Google Drive / Google Photos folder "Chirag Products".')}</li>
          <li>{tr('Supabase से: supabase.com पर लॉगिन → अपना प्रोजेक्ट → Storage → product-images → फ़ोल्डर खोलें → फ़ोटो पर ⋮ → Download।', 'From Supabase: log in at supabase.com → your project → Storage → product-images → open folder → ⋮ on a photo → Download.')}</li>
          <li>{tr('JSON बैकअप में हर फ़ोटो का पूरा लिंक भी सेव होता है।', 'The JSON backup also contains the full link of every photo.')}</li>
          <li>{tr('रिपेयर फ़ोटो (repair-photos) निजी हैं — इन्हें केवल ज़रूरत हो तो Supabase से डाउनलोड करें।', 'Repair photos (repair-photos) are private — download them from Supabase only if needed.')}</li>
        </ol>
      </div>
    </section>
  );
}
