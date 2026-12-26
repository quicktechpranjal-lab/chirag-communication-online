import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';

import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Categories from './pages/Categories.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Brands from './pages/Brands.jsx';
import Models from './pages/Models.jsx';
import Compatible from './pages/Compatible.jsx';
import Cart from './pages/Cart.jsx';
import OrderEnquiry from './pages/OrderEnquiry.jsx';
import Repair from './pages/Repair.jsx';
import RepairEnquiry from './pages/RepairEnquiry.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Privacy from './pages/Privacy.jsx';
import Terms from './pages/Terms.jsx';
import Loader from './components/common/Loader.jsx';
import NotFound from './pages/NotFound.jsx';

// Admin code is loaded only when /admin is opened (keeps the shop fast).
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));

// All 17 required pages are routed here. Admin routes are protected (see AdminDashboard).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/brands" element={<Brands />} />
        <Route path="/brands/:brand" element={<Models />} />
        <Route path="/compatible/:brand/:model" element={<Compatible />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order-enquiry" element={<OrderEnquiry />} />
        <Route path="/repair" element={<Repair />} />
        <Route path="/repair-enquiry" element={<RepairEnquiry />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* Admin panel: separate layout, every page protected by Supabase login */}
      <Route path="/admin/login" element={<Suspense fallback={<Loader />}><AdminLogin /></Suspense>} />
      <Route path="/admin/*" element={<Suspense fallback={<Loader />}><AdminDashboard /></Suspense>} />
    </Routes>
  );
}
