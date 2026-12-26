import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext.jsx';
import { useLang } from '../../context/LanguageContext.jsx';

// Shown only while the admin is previewing drafts / unpublished products.
export default function PreviewBanner() {
  const { preview, setPreview } = useSiteData();
  const { lang } = useLang();
  if (!preview) return null;
  return (
    <div className="preview-banner" role="status">
      <span>👁️ {lang === 'hi' ? 'प्रीव्यू मोड: आप ड्राफ़्ट और अप्रकाशित प्रोडक्ट देख रहे हैं। ग्राहकों को यह नहीं दिखता।' : 'Preview mode: you are seeing drafts and unpublished products. Customers cannot see this.'}</span>
      <span className="row">
        <Link className="btn btn-sm btn-ghost" to="/admin">{lang === 'hi' ? 'एडमिन पर वापस' : 'Back to admin'}</Link>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => setPreview(false)}>{lang === 'hi' ? 'प्रीव्यू बंद करें' : 'Exit preview'}</button>
      </span>
    </div>
  );
}
