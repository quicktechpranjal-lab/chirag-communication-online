import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useTr, useToast, Field, fmtDate } from '../../../components/admin/AdminUI.jsx';
import { useLang } from '../../../context/LanguageContext.jsx';

export default function AccountAdmin() {
  const tr = useTr();
  const toast = useToast();
  const { lang } = useLang();
  const { session, admin, changePassword, signOut } = useAuth();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    let err = null;
    if (!f.current) err = tr('पुराना (अभी वाला) पासवर्ड लिखें।', 'Enter your current password.');
    else if (f.next.length < 8 || !/[A-Za-z]/.test(f.next) || !/\d/.test(f.next)) err = tr('नया पासवर्ड कम से कम 8 अक्षर का हो और उसमें अक्षर व अंक दोनों हों।', 'New password must be at least 8 characters with letters and numbers.');
    else if (f.next !== f.confirm) err = tr('दोनों नए पासवर्ड एक जैसे नहीं हैं।', 'The two new passwords do not match.');
    else if (f.next === f.current) err = tr('नया पासवर्ड पुराने से अलग होना चाहिए।', 'New password must be different from the current one.');
    if (err) { setMsg({ type: 'error', text: err }); return; }
    setBusy(true);
    const r = await changePassword(f.current, f.next);
    setBusy(false);
    if (r.ok) { setF({ current: '', next: '', confirm: '' }); setMsg({ type: 'success', text: tr('पासवर्ड बदल गया। अगली बार नए पासवर्ड से लॉगिन करें।', 'Password changed. Use the new password next time.') }); toast(tr('पासवर्ड बदल गया।', 'Password changed.')); }
    else setMsg({ type: 'error', text: r.error === 'wrong_current' ? tr('अभी वाला पासवर्ड गलत है।', 'Current password is wrong.') : tr('पासवर्ड नहीं बदला: ', 'Could not change password: ') + r.error });
  };

  const type = show ? 'text' : 'password';
  return (
    <section>
      <h1 className="admin-head">{tr('खाता और पासवर्ड', 'Account and password')}</h1>
      <div className="card stack">
        <div><strong>{tr('यूज़रनेम:', 'Username:')}</strong> {admin?.username}</div>
        <div><strong>{tr('ईमेल:', 'E-mail:')}</strong> {session?.user?.email}</div>
        {session?.user?.last_sign_in_at && <div className="small muted">{tr('पिछला लॉगिन:', 'Last login:')} {fmtDate(session.user.last_sign_in_at, lang)}</div>}
        <div>{admin?.password_changed ? <span className="badge badge-success">{tr('पासवर्ड बदला जा चुका है', 'Password already changed')}</span> : <span className="badge badge-danger">{tr('शुरुआती पासवर्ड अभी बदलें', 'Change the initial password now')}</span>}</div>
      </div>
      <form className="card stack" onSubmit={submit} noValidate data-testid="password-form">
        <h3>🔑 {tr('पासवर्ड बदलें', 'Change password')}</h3>
        <Field label={tr('अभी वाला पासवर्ड', 'Current password')}><input className="input" name="current" type={type} autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></Field>
        <Field label={tr('नया पासवर्ड', 'New password')} hint={tr('कम से कम 8 अक्षर, अक्षर और अंक दोनों।', 'At least 8 characters, letters and numbers.')}><input className="input" name="next" type={type} autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></Field>
        <Field label={tr('नया पासवर्ड दोबारा', 'Confirm new password')}><input className="input" name="confirm" type={type} autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></Field>
        <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> {tr('पासवर्ड दिखाएँ', 'Show passwords')}</label>
        {msg && <div className={`alert alert-${msg.type}`} role="alert" data-testid="password-msg">{msg.text}</div>}
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? tr('बदल रहा है…', 'Changing…') : tr('पासवर्ड बदलें', 'Change password')}</button>
        <p className="small muted">{tr('पासवर्ड भूल जाएँ तो: supabase.com → Authentication → Users → अपना ईमेल → "Send password recovery" या नया पासवर्ड सेट करें।', 'Forgot it? supabase.com → Authentication → Users → your e-mail → "Send password recovery" or set a new password.')}</p>
      </form>
      <button type="button" className="btn btn-danger btn-block" onClick={signOut}>🚪 {tr('लॉगआउट', 'Logout')}</button>
    </section>
  );
}
