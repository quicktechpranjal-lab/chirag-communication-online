import { useLang } from '../../context/LanguageContext.jsx';
import { useSiteData } from '../../context/SiteDataContext.jsx';
import { whatsappLink } from '../../utils/whatsapp.js';

export default function ContactBlock() {
  const { t, lang } = useLang();
  const { business } = useSiteData();
  const msg = lang === 'hi' ? 'नमस्ते Chirag Communication Online, मुझे जानकारी चाहिए।' : 'Hello Chirag Communication Online, I need some information.';
  return (
    <div className="contact-grid">
      <div className="card">
        <h3 className="gradient-text">{business.name}</h3>
        <dl className="info-list">
          <dt>{t('owner')}</dt><dd>{lang === 'hi' ? business.ownerHi : business.owner}</dd>
          <dt>{t('address')}</dt><dd>{lang === 'hi' ? business.addressHi : business.address}</dd>
          <dt>{t('whatsapp')}</dt>
          <dd><a href={business.whatsappUrl} target="_blank" rel="noopener noreferrer">{business.whatsappDisplay}</a></dd>
        </dl>
      </div>
      <div className="card stack">
        <a className="btn btn-whatsapp btn-block" href={whatsappLink(msg, business.whatsappNumber)} target="_blank" rel="noopener noreferrer">💬 {t('whatsapp_chat')}</a>
        <a className="btn btn-ghost btn-block" href={business.mapsUrl} target="_blank" rel="noopener noreferrer">🗺️ {t('open_maps')}</a>
        <a className="btn btn-ghost btn-block" href={`tel:+${business.whatsappNumber}`}>📞 {business.whatsappDisplay}</a>
      </div>
    </div>
  );
}
