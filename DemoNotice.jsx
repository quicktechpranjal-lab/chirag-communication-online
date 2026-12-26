import { useLang } from '../../context/LanguageContext.jsx';
import { useSiteData } from '../../context/SiteDataContext.jsx';

// Shown whenever demo data is displayed (Supabase not connected yet).
export default function DemoNotice() {
  const { t } = useLang();
  const { source, products } = useSiteData();
  if (source !== 'demo' && !products.some((p) => p.is_demo)) return null;
  return <div className="alert alert-info demo-notice" role="note">ℹ️ {t('demo_notice')}</div>;
}
