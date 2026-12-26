import { useLang } from '../../context/LanguageContext.jsx';
import { formatPrice } from '../../utils/format.js';

export function Price({ value, className = '' }) {
  const { lang } = useLang();
  const known = typeof value === 'number' && value > 0;
  return <span className={`price ${known ? '' : 'price-request'} ${className}`}>{formatPrice(value, lang)}</span>;
}

export function Stock({ value }) {
  const { t } = useLang();
  if (value === 'in_stock') return <span className="badge badge-success">{t('in_stock')}</span>;
  if (value === 'out_of_stock') return <span className="badge badge-danger">{t('out_of_stock')}</span>;
  return <span className="badge badge-muted">{t('stock_unknown')}</span>;
}
