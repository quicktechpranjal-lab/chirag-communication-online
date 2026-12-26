import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';

export default function About() {
  const { t, lang } = useLang();
  const { content, business } = useSiteData();
  return (
    <>
      <PageHeader title={t('nav_about')} />
      <section className="section pt-0">
        <div className="container narrow stack">
          <div className="card stack">
            <h2 className="gradient-text">{business.name}</h2>
            <p>{lang === 'hi' ? content.about_hi : content.about_en}</p>
            <p><strong>{t('owner')}:</strong> {lang === 'hi' ? business.ownerHi : business.owner}</p>
            <p><strong>{t('address')}:</strong> {lang === 'hi' ? business.addressHi : business.address}</p>
            <p className="alert alert-info">{t('no_iphone_repair')}</p>
          </div>
          <div className="row">
            <Link to="/shop" className="btn btn-primary">{t('browse')}</Link>
            <Link to="/contact" className="btn btn-ghost">{t('contact_us')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
