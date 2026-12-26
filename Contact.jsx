import { useLang } from '../context/LanguageContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ContactBlock from '../components/common/ContactBlock.jsx';

export default function Contact() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t('contact_us')} />
      <section className="section pt-0">
        <div className="container"><ContactBlock /></div>
      </section>
    </>
  );
}
