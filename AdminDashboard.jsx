import { useEffect } from 'react';
import { Routes, Route, NavLink, Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LanguageContext.jsx';
import Logo from '../../components/common/Logo.jsx';
import { ToastProvider, useTr, AdminLoading } from '../../components/admin/AdminUI.jsx';
import Overview from './sections/Overview.jsx';
import ProductsList from './sections/ProductsList.jsx';
import ProductEdit from './sections/ProductEdit.jsx';
import CategoriesAdmin from './sections/CategoriesAdmin.jsx';
import CompatibilityAdmin from './sections/CompatibilityAdmin.jsx';
import RepairServicesAdmin from './sections/RepairServicesAdmin.jsx';
import RepairEnquiriesAdmin from './sections/RepairEnquiriesAdmin.jsx';
import OrdersAdmin from './sections/OrdersAdmin.jsx';
import HomepageEditor from './sections/HomepageEditor.jsx';
import BusinessSettings from './sections/BusinessSettings.jsx';
import BackupAdmin from './sections/BackupAdmin.jsx';
import AccountAdmin from './sections/AccountAdmin.jsx';

// Every /admin page goes through this guard:
// not logged in, or logged in but not in admin_users  ->  sent to /admin/login.
export default function AdminDashboard() {
  const { loading, isAdmin, configured } = useAuth();
  const location = useLocation();
  if (!configured) return <Navigate to="/admin/login" replace />;
  if (loading) return <div className="admin-auth"><AdminLoading /></div>;
  if (!isAdmin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <ToastProvider><AdminShell /></ToastProvider>;
}

function AdminShell() {
  const { signOut, admin } = useAuth();
  const { lang, toggle } = useLang();
  const tr = useTr();
  const { pathname } = useLocation();

  useEffect(() => { document.title = tr('एडमिन पैनल', 'Admin Panel') + ' | Chirag Communication Online'; }, [tr]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const nav = [
    ['', '📊', tr('डैशबोर्ड', 'Dashboard')],
    ['products', '🛍️', tr('प्रोडक्ट', 'Products')],
    ['categories', '🗂️', tr('कैटेगरी', 'Categories')],
    ['compatibility', '📱', tr('ब्रांड/मॉडल', 'Brands/Models')],
    ['orders', '🧾', tr('ऑर्डर पूछताछ', 'Order enquiries')],
    ['repair-enquiries', '🛠️', tr('रिपेयर पूछताछ', 'Repair enquiries')],
    ['repairs', '🔧', tr('रिपेयर सेवाएँ', 'Repair services')],
    ['homepage', '🏠', tr('होमपेज', 'Homepage')],
    ['business', '🏪', tr('दुकान की जानकारी', 'Business info')],
    ['backup', '💾', tr('बैकअप', 'Backup')],
    ['account', '🔑', tr('खाता/पासवर्ड', 'Account')]
  ];

  return (
    <div className="admin">
      <header className="admin-top">
        <div className="admin-brand"><Logo /><span className="badge">{tr("एडमिन", "Admin")}</span></div>
        <div className="row admin-top-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggle} data-testid="admin-lang">{lang === 'hi' ? 'English' : 'हिंदी'}</button>
          <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noopener noreferrer">{tr('साइट देखें', 'View site')}</a>
          <button type="button" className="btn btn-danger btn-sm" onClick={signOut} data-testid="logout">{tr('लॉगआउट', 'Logout')}</button>
        </div>
      </header>
      <div className="admin-body">
        <nav className="admin-nav" aria-label="Admin">
          {nav.map(([to, icon, label]) => (
            <NavLink key={to} to={`/admin${to ? `/${to}` : ''}`} end={to === ''} className="admin-nav-link">
              <span aria-hidden="true">{icon}</span> {label}
            </NavLink>
          ))}
        </nav>
        <main className="admin-main">
          {admin && !admin.password_changed && !pathname.startsWith('/admin/account') && (
            <div className="alert alert-error">
              🔐 {tr('सुरक्षा के लिए अभी शुरुआती पासवर्ड बदलें।', 'For safety, change the initial password now.')}{' '}
              <Link to="/admin/account">{tr('पासवर्ड बदलें', 'Change password')}</Link>
            </div>
          )}
          <Routes>
            <Route index element={<Overview />} />
            <Route path="products" element={<ProductsList />} />
            <Route path="products/new" element={<ProductEdit />} />
            <Route path="products/:id" element={<ProductEdit />} />
            <Route path="categories" element={<CategoriesAdmin />} />
            <Route path="compatibility" element={<CompatibilityAdmin />} />
            <Route path="orders" element={<OrdersAdmin />} />
            <Route path="repair-enquiries" element={<RepairEnquiriesAdmin />} />
            <Route path="repairs" element={<RepairServicesAdmin />} />
            <Route path="homepage" element={<HomepageEditor />} />
            <Route path="business" element={<BusinessSettings />} />
            <Route path="backup" element={<BackupAdmin />} />
            <Route path="account" element={<AccountAdmin />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
