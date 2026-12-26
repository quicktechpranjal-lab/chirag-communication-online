import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext.jsx';
import { useLang } from '../../context/LanguageContext.jsx';

export default function Footer() {
  const { t, lang } = useLang();
  const { business: B } = useSiteData();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3 className="gradient-text">{B.name}</h3>
          <p className="muted">{lang === 'hi' ? B.ownerHi : B.owner}</p>
          <p className="muted">{lang === 'hi' ? B.addressHi : B.address}</p>
          <p>
            <a href={B.mapsUrl} target="_blank" rel="noopener noreferrer">{t('open_maps')}</a>
          </p>
          <p>
            <a href={B.whatsappUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp: {B.whatsappDisplay}
            </a>
          </p>
          {B.phone && <p><a href={`tel:${String(B.phone).replace(/[^0-9+]/g, '')}`}>{lang === 'hi' ? 'फ़ोन' : 'Phone'}: {B.phone}</a></p>}
          {B.email && <p><a href={`mailto:${B.email}`}>{B.email}</a></p>}
        </div>
        <div className="footer-links">
          <Link to="/shop">{t('nav_shop')}</Link>
          <Link to="/categories">{t('nav_categories')}</Link>
          <Link to="/brands">{t('nav_brands')}</Link>
          <Link to="/repair">{t('nav_repair')}</Link>
          <Link to="/repair-enquiry">{t('repair_enquiry')}</Link>
          <Link to="/cart">{t('nav_cart')}</Link>
          <Link to="/about">{t('nav_about')}</Link>
          <Link to="/contact">{t('nav_contact')}</Link>
          <Link to="/privacy">{t('privacy')}</Link>
          <Link to="/terms">{t('terms')}</Link>
        </div>
      </div>
      <div className="container footer-bottom muted">
        © {new Date().getFullYear()} {B.name}. {t('rights')}.
      </div>
    </footer>
  );
}
