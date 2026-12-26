import { useLang } from '../../context/LanguageContext.jsx';

export default function Loader() {
  const { t } = useLang();
  return <div className="loader" role="status"><span className="spinner" aria-hidden="true" />{t('loading')}</div>;
}
