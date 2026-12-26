import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext.jsx';

// Temporary page shell used in Part 1 only. Each page file is replaced
// with its complete version in Part 2 (public pages) and Part 3 (admin).
export default function PagePlaceholder({ titleHi, titleEn }) {
  const { lang, t } = useLang();
  return (
    <section className="section">
      <div className="container">
        <div className="card placeholder-card">
          <span className="badge">Part 1</span>
          <h1>{lang === 'hi' ? titleHi : titleEn}</h1>
          <p className="muted">{t('coming_next')}</p>
          <Link className="btn btn-primary" to="/">{t('back_home')}</Link>
        </div>
      </div>
    </section>
  );
}
