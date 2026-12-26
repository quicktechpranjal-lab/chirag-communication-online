import { useLang } from '../context/LanguageContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import BrandGrid from '../components/shop/BrandGrid.jsx';

export default function Brands() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t('select_brand')} subtitle={t('select_brand_sub')} />
      <section className="section pt-0">
        <div className="container">
          <BrandGrid />
          <p className="alert alert-info mt">{t('no_iphone_repair')}</p>
        </div>
      </section>
    </>
  );
}
