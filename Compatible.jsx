import { Link, useParams } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ProductGrid from '../components/shop/ProductGrid.jsx';
import DemoNotice from '../components/shop/DemoNotice.jsx';
import Loader from '../components/common/Loader.jsx';
import { whatsappLink } from '../utils/whatsapp.js';

const norm = (s) => String(s || '').trim().toLowerCase();

// Only products whose admin-entered compatibility list contains this exact
// brand + model are shown. Nothing is guessed.
export function compatibleProducts(products, brand, model) {
  return products.filter((p) =>
    p.compatibility.some((c) => norm(c.brand) === norm(brand) && norm(c.model) === norm(model)));
}

export default function Compatible() {
  const params = useParams();
  const brand = decodeURIComponent(params.brand || '');
  const model = decodeURIComponent(params.model || '');
  const { t, lang } = useLang();
  const { loading, products, business } = useSiteData();
  const list = compatibleProducts(products, brand, model);
  const msg = lang === 'hi'
    ? `नमस्ते, मेरे ${brand} ${model} फ़ोन के लिए कौन-सी एक्सेसरीज़ उपलब्ध हैं?`
    : `Hello, which accessories are available for my ${brand} ${model}?`;

  return (
    <>
      <PageHeader title={`${t('compatible_for')} ${brand} ${model}`}>
        <div className="row">
          <Link to={`/brands/${encodeURIComponent(brand)}`} className="btn btn-ghost btn-sm">← {t('change_model')}</Link>
          <a className="btn btn-whatsapp btn-sm" href={whatsappLink(msg, business.whatsappNumber)} target="_blank" rel="noopener noreferrer">{t('ask_for_model')}</a>
        </div>
      </PageHeader>
      <section className="section pt-0">
        <div className="container">
          <DemoNotice />
          {loading ? <Loader /> : <ProductGrid products={list} emptyText={t('no_compatible')} />}
        </div>
      </section>
    </>
  );
}
