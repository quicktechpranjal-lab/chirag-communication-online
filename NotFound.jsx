import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="section">
      <div className="container">
        <div className="card placeholder-card">
          <h1>404 — {t('not_found')}</h1>
          <Link className="btn btn-primary" to="/">{t('back_home')}</Link>
        </div>
      </div>
    </section>
  );
}
