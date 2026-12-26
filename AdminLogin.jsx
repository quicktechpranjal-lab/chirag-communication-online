import { useState, useEffect } from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth, ADMIN_USERNAME } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LanguageContext.jsx';
import Logo from '../../components/common/Logo.jsx';
import { useTr, AdminLoading } from '../../components/admin/AdminUI.jsx';

// Admin login. The password is checked by Supabase Auth (never stored in this code).
export default function AdminLogin() {
  const { configured, loading, isAdmin, signIn } = useAuth();
  const { lang, toggle } = useLang();
  const tr = useTr();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { document.title = tr('एडमिन लॉगिन', 'Admin Login') + ' | Chirag Communication Online'; }, [tr]);

  if (loading) return <div className="admin-auth"><AdminLoading /></div>;
  if (isAdmin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const messages = {
    bad_credentials: tr('यूज़रनेम या पासवर्ड गलत है।', 'Wrong username or password.'),
    not_admin: tr('यह खाता एडमिन नहीं है। पहुँच की अनुमति नहीं है।', 'This account is not an admin. Access denied.'),
    no_admin_email: tr('एडमिन ईमेल सेट नहीं है (VITE_ADMIN_EMAIL)। यूज़रनेम की जगह अपना ईमेल लिखें।', 'Admin e-mail is not set (VITE_ADMIN_EMAIL). Type your e-mail instead of the username.'),
    rate_limited: tr('बहुत ज़्यादा कोशिशें हुईं। कुछ मिनट बाद दोबारा कोशिश करें।', 'Too many attempts. Please wait a few minutes.'),
    not_configured: tr('Supabase अभी जुड़ा नहीं है।', 'Supabase is not connected yet.')
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password) { setError(tr('यूज़रनेम और पासवर्ड दोनों लिखें।', 'Enter both username and password.')); return; }
    setBusy(true);
    try {
      const r = await signIn(form.username, form.password);
      if (r.error) setError(messages[r.error] || messages.bad_credentials);
    } catch {
      setError(tr('इंटरनेट कनेक्शन जाँचें और दोबारा कोशिश करें।', 'Check your internet connection and try again.'));
    } finally { setBusy(false); }
  };

  return (
    <div className="admin-auth">
      <div className="card admin-auth-card">
        <div className="row-between">
          <Logo />
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggle}>{lang === 'hi' ? 'English' : 'हिंदी'}</button>
        </div>
        <h1 className="admin-auth-title">{tr('एडमिन लॉगिन', 'Admin Login')}</h1>

        {!configured ? (
          <div className="alert alert-info" data-testid="admin-not-configured">
            <strong>{tr('Supabase अभी जुड़ा नहीं है।', 'Supabase is not connected yet.')}</strong>
            <p>{tr('एडमिन पैनल चलाने के लिए पहले Supabase सेटअप करें। आसान हिंदी गाइड: docs/SUPABASE-SETUP-HINDI.md (प्रोजेक्ट ZIP में)।',
              'Set up Supabase first to use the admin panel. Simple Hindi guide: docs/SUPABASE-SETUP-HINDI.md (inside the project ZIP).')}</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="adm-user">{tr('यूज़रनेम या ईमेल', 'Username or e-mail')}</label>
              <input id="adm-user" className="input" autoComplete="username" autoCapitalize="none" spellCheck="false"
                placeholder={ADMIN_USERNAME} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="adm-pass">{tr('पासवर्ड', 'Password')}</label>
              <div className="pass-row">
                <input id="adm-pass" className="input" type={show ? 'text' : 'password'} autoComplete="current-password"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShow(!show)}>{show ? tr('छिपाएँ', 'Hide') : tr('दिखाएँ', 'Show')}</button>
              </div>
            </div>
            {error && <div className="alert alert-error" role="alert" data-testid="login-error">{error}</div>}
            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? tr('जाँच हो रही है…', 'Checking…') : tr('लॉगिन करें', 'Log in')}</button>
          </form>
        )}
        <p className="center mt"><Link to="/">← {tr('वेबसाइट पर वापस', 'Back to website')}</Link></p>
        <p className="small muted center">{tr('यह पेज केवल दुकान मालिक के लिए है।', 'This page is only for the shop owner.')}</p>
      </div>
    </div>
  );
}
