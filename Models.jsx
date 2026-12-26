import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { whatsappLink } from '../utils/whatsapp.js';

export default function Models() {
  const brand = decodeURIComponent(useParams().brand || '');
  const { t, lang } = useLang();
  const { loading, phoneModels, business } = useSiteData();
  const [q, setQ] = useState('');
  const models = phoneModels
    .filter((m) => m.brand === brand)
    .filter((m) => m.model.toLowerCase().includes(q.trim().toLowerCase()));

  const msg = lang === 'hi'
    ? `नमस्ते, मेरे ${brand} फ़ोन के लिए कौन-सी एक्सेसरीज़ मिलेंगी?`
    : `Hello, which accessories are available for my ${brand} phone?`;

  return (
    <>
      <PageHeader title={`${brand} — ${t('models_of')}`}>
        <Link to="/brands" className="btn btn-ghost btn-sm">← {t('change_brand')}</Link>
      </PageHeader>
      <section className="section pt-0">
        <div className="container">
          {loading ? <Loader /> : (
            <>
              <input type="search" className="input mb" aria-label={t('phone_model')} placeholder={t('phone_model') + '…'}
                     value={q} onChange={(e) => setQ(e.target.value)} />
              {models.length ? (
                <div className="model-grid">
                  {models.map((m) => (
                    <Link key={m.id || m.model} className="model-tile"
                          to={`/compatible/${encodeURIComponent(brand)}/${encodeURIComponent(m.model)}`}>
                      📱 {m.model}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="card center stack">
                  <p className="muted">{t('no_models')}</p>
                  <a className="btn btn-whatsapp" href={whatsappLink(msg, business.whatsappNumber)} target="_blank" rel="noopener noreferrer">{t('whatsapp_chat')}</a>
                </div>
              )}
              {brand === 'Apple' && <p className="alert alert-info mt">{t('no_iphone_repair')}</p>}
            </>
          )}
        </div>
      </section>
    </>
  );
}
