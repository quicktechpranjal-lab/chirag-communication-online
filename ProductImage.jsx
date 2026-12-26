import { useState } from 'react';
import { useLang } from '../../context/LanguageContext.jsx';

// Shows the ORIGINAL uploaded photo exactly as it is (object-fit: contain,
// no cropping, no filters). If there is no photo, a clean placeholder is shown.
export default function ProductImage({ src, alt, eager = false, className = '' }) {
  const { t } = useLang();
  const [failed, setFailed] = useState(false);
  const show = src && !failed;
  return (
    <div className={`img-frame ${className}`}>
      {show ? (
        <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
      ) : (
        <div className="img-placeholder" role="img" aria-label={t('no_image')}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 17l-5-5-9 8" />
          </svg>
          <span>{t('no_image')}</span>
        </div>
      )}
    </div>
  );
}
