import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import WhatsAppFloat from '../common/WhatsAppFloat.jsx';
import HelpAssistant from '../common/HelpAssistant.jsx';
import ScrollToTop from '../common/ScrollToTop.jsx';
import PreviewBanner from './PreviewBanner.jsx';

export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <PreviewBanner />
      <Header />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer />
      <HelpAssistant />
      <WhatsAppFloat />
    </>
  );
}
