import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import ProductGrid from '../components/shop/ProductGrid.jsx';
import DemoNotice from '../components/shop/DemoNotice.jsx';
import Loader from '../components/common/Loader.jsx';
import BrandGrid from '../components/shop/BrandGrid.jsx';
import ContactBlock from '../components/common/ContactBlock.jsx';
import { whatsappLink } from '../utils/whatsapp.js';

export default function Home() {
  const { t, lang } = useLang();
  const { loading, products, categories, repairServices, content, business } = useSiteData();
  const L = (k) => content[`${k}_${lang}`] || content[`${k}_en`] || '';

  const pickedIds = Array.isArray(content.featured_product_ids) ? content.featured_product_ids : [];
  const picked = pickedIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const featured = picked.length ? picked : products.filter((p) => p.featured);
  const featuredList = (featured.length ? featured : products).slice(0, 8);
  const featuredCats = (content.featured_category_slugs || [])
    .map((s) => categories.find((c) => c.slug === s)).filter(Boolean);
  const popularCats = featuredCats.length ? featuredCats : categories.slice(0, 6);
  const announcement = L('announcement');

  const why = lang === 'hi'
    ? [
        ['📍', 'स्थानीय दुकान', 'पिनौनी, दुर्गा खाद भंडार के सामने — आप दुकान पर आकर सामान देख सकते हैं।'],
        ['💬', 'सीधा WhatsApp संपर्क', 'कीमत, उपलब्धता और रिपेयर के बारे में सीधे दुकान से बात करें।'],
        ['🧩', 'कई ब्रांड की एक्सेसरीज़', 'Samsung, Redmi, Vivo, Oppo, Realme, Apple आदि फ़ोन के लिए एक्सेसरीज़ खोजें।'],
        ['🏪', 'स्टोर पिकअप', 'ऑनलाइन पूछताछ करें और दुकान से सामान लें — कोई ऑनलाइन भुगतान नहीं।']
      ]
    : [
        ['📍', 'Local Shop', 'Pinauni, in front of Durga Khad Bhandar — visit and see products in person.'],
        ['💬', 'Direct WhatsApp Contact', 'Talk directly to the shop about prices, availability and repairs.'],
        ['🧩', 'Accessories for Many Brands', 'Find accessories for Samsung, Redmi, Vivo, Oppo, Realme, Apple and more.'],
        ['🏪', 'Store Pickup', 'Enquire online and collect from the shop — no online payment.']
      ];

  return (
    <>
      {announcement && <div className="announcement">{announcement}</div>}

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy fade-in">
            <span className="badge">{business.name}</span>
            <h1 className="hero-title"><span className="gradient-text">{L('hero_title')}</span></h1>
            <p className="hero-desc">{L('hero_desc')}</p>
            <p className="hero-loc muted">📍 {lang === 'hi' ? business.addressHi : business.address}</p>
            <div className="row">
              <Link to="/shop" className="btn btn-primary">{t('browse')}</Link>
              <a href={whatsappLink(lang === 'hi' ? 'नमस्ते Chirag Communication Online, मुझे जानकारी चाहिए।' : 'Hello Chirag Communication Online, I need some information.', business.whatsappNumber)}
                 className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">{t('whatsapp_chat')}</a>
            </div>
          </div>
          <div className="hero-visual fade-in" aria-hidden={!content.banner_image}>
            {content.banner_image ? (
              <img src={content.banner_image} alt={business.name} className="hero-banner" />
            ) : (
              <div className="hero-art">
                <div className="hero-phone"><img src="/logo.svg" alt="" /></div>
                <span className="orb orb-1">🎧</span><span className="orb orb-2">⚡</span>
                <span className="orb orb-3">⌚</span><span className="orb orb-4">🔋</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>{t('featured')}</h2>
            <Link to="/shop" className="btn btn-ghost btn-sm">{t('view_all')} →</Link>
          </div>
          <DemoNotice />
          {loading ? <Loader /> : <ProductGrid products={featuredList} />}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>{t('popular_categories')}</h2>
            <Link to="/categories" className="btn btn-ghost btn-sm">{t('view_all')} →</Link>
          </div>
          <div className="cat-grid">
            {popularCats.map((c) => (
              <Link key={c.slug} to={`/shop?category=${c.slug}`} className="cat-tile">
                <span className="cat-icon" aria-hidden="true">{c.icon || '📦'}</span>
                <span>{lang === 'hi' ? c.name_hi : c.name_en}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t('repair_overview')}</h2>
              <p className="muted">{t('repair_overview_sub')}</p>
            </div>
            <Link to="/repair" className="btn btn-ghost btn-sm">{t('view_all')} →</Link>
          </div>
          <div className="service-grid">
            {repairServices.slice(0, 6).map((s) => (
              <Link key={s.id} to={`/repair-enquiry?problem=${encodeURIComponent(s.id)}`} className="card service-card">
                <span className="service-icon" aria-hidden="true">{s.icon || '🛠️'}</span>
                <h3>{lang === 'hi' ? s.name_hi : s.name_en}</h3>
              </Link>
            ))}
          </div>
          <p className="alert alert-info mt">{t('no_iphone_repair')}</p>
          <Link to="/repair-enquiry" className="btn btn-primary">{t('repair_enquiry')}</Link>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t('select_brand')}</h2>
          <p className="muted">{t('select_brand_sub')}</p>
          <BrandGrid />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{t('why_us')}</h2>
          <div className="why-grid">
            {why.map(([icon, title, text]) => (
              <div key={title} className="card why-card">
                <span className="why-icon" aria-hidden="true">{icon}</span>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t('contact_us')}</h2>
          <ContactBlock />
        </div>
      </section>
    </>
  );
}
