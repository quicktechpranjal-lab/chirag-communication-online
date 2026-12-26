import { Link } from 'react-router-dom';
import { getStats } from '../../../lib/adminApi.js';
import useAsync from '../../../components/admin/useAsync.js';
import { useTr, AdminLoading, LoadError } from '../../../components/admin/AdminUI.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';

// Dashboard numbers are counted live from Supabase (no invented numbers).
export default function Overview() {
  const tr = useTr();
  const { admin } = useAuth();
  const { data, loading, error, reload } = useAsync(getStats, []);

  return (
    <section>
      <div className="row-between admin-head">
        <h1>{tr('डैशबोर्ड', 'Dashboard')}</h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>↻ {tr('रीफ़्रेश', 'Refresh')}</button>
      </div>
      <p className="muted">{tr('नमस्ते', 'Hello')} {admin?.username || 'Admin'} 👋</p>
      {loading && <AdminLoading />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data && (
        <div className="stat-grid" data-testid="stats">
          <Stat to="/admin/products" n={data.products} label={tr('कुल प्रोडक्ट', 'Total products')} />
          <Stat to="/admin/products" n={data.published} label={tr('वेबसाइट पर दिख रहे (Published)', 'Published products')} />
          <Stat to="/admin/products" n={data.available} label={tr('उपलब्ध (In stock)', 'Available (in stock)')} />
          <Stat to="/admin/products" n={data.unavailable} label={tr('उपलब्ध नहीं', 'Out of stock')} />
          <Stat to="/admin/categories" n={data.categories} label={tr('कैटेगरी', 'Categories')} />
          <Stat to="/admin/orders" n={data.ordersNew} label={tr('नई ऑर्डर पूछताछ', 'New order enquiries')} hot />
          <Stat to="/admin/orders" n={data.orders} label={tr('कुल ऑर्डर पूछताछ', 'All order enquiries')} />
          <Stat to="/admin/repair-enquiries" n={data.repairsNew} label={tr('नई रिपेयर पूछताछ', 'New repair enquiries')} hot />
          <Stat to="/admin/repair-enquiries" n={data.repairs} label={tr('कुल रिपेयर पूछताछ', 'All repair enquiries')} />
          <Stat to="/admin" n={data.ordersNew + data.repairsNew} label={tr('कुल नई पूछताछ', 'Total new enquiries')} hot />
        </div>
      )}
      <h2 className="mt">{tr('जल्दी काम', 'Quick actions')}</h2>
      <div className="row admin-quick">
        <Link className="btn btn-primary" to="/admin/products/new">➕ {tr('नया प्रोडक्ट जोड़ें', 'Add new product')}</Link>
        <Link className="btn btn-ghost" to="/admin/homepage">🏠 {tr('होमपेज बदलें', 'Edit homepage')}</Link>
        <Link className="btn btn-ghost" to="/admin/backup">💾 {tr('बैकअप लें', 'Take backup')}</Link>
      </div>
    </section>
  );
}

function Stat({ n, label, to, hot }) {
  return (
    <Link to={to} className={`card stat${hot && n > 0 ? ' stat-hot' : ''}`}>
      <strong>{n}</strong><span>{label}</span>
    </Link>
  );
}
