import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';

export default function Repair() {
  const { t, lang } = useLang();
  const { loading, repairServices } = useSiteData();
  return (
    <>
      <PageHeader title={t('repair_title')} subtitle={t('repair_overview_sub')} />
      <section className="section pt-0">
        <div className="container">
          <p className="alert alert-info">🚫 {t('no_iphone_repair')}</p>
          {loading ? <Loader /> : repairServices.length ? (
            <div className="service-grid">
              {repairServices.map((s) => (
                <div key={s.id} className="card service-card stack">
                  <span className="service-icon" aria-hidden="true">{s.icon || '🛠️'}</span>
                  <h3>{lang === 'hi' ? s.name_hi : s.name_en}</h3>
                  <p className="muted">{lang === 'hi' ? s.desc_hi : s.desc_en}</p>
                  <Link className="btn btn-primary btn-sm" to={`/repair-enquiry?problem=${encodeURIComponent(s.id)}`}>{t('enquire_now')}</Link>
                </div>
              ))}
            </div>
          ) : <div className="card center muted">{t('no_services')}</div>}
          <p className="muted small mt">{t('repair_disclaimer')}</p>
          <Link to="/repair-enquiry" className="btn btn-primary">{t('repair_enquiry')}</Link>
        </div>
      </section>
    </>
  );
}
