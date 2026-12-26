import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext.jsx';
import { useSiteData } from '../../context/SiteDataContext.jsx';
import { PHONE_BRANDS } from '../../config/business.js';

// Brand list: brands saved by the admin in Supabase (if any), otherwise the
// official list. Brands that only appear on models are added at the end.
export function useBrands() {
  const { phoneModels, phoneBrands } = useSiteData();
  const base = phoneBrands && phoneBrands.length ? phoneBrands : PHONE_BRANDS;
  const extra = [...new Set(phoneModels.map((m) => m.brand))].filter((b) => !base.includes(b));
  return [...base, ...extra];
}

export default function BrandGrid() {
  const brands = useBrands();
  const { phoneModels } = useSiteData();
  const { lang } = useLang();
  return (
    <div className="brand-grid">
      {brands.map((b) => {
        const count = phoneModels.filter((m) => m.brand === b).length;
        return (
          <Link key={b} to={`/brands/${encodeURIComponent(b)}`} className="brand-tile">
            <span className="brand-initial" aria-hidden="true">{b.charAt(0)}</span>
            <span className="brand-name">{b}</span>
            <small className="muted">{count} {lang === 'hi' ? 'मॉडल' : 'models'}</small>
          </Link>
        );
      })}
    </div>
  );
}
