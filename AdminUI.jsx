import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useLang } from '../../context/LanguageContext.jsx';

// Small shared helpers for the admin panel.
// tr('हिंदी', 'English') returns text in the selected language.
export function useTr() {
  const { lang } = useLang();
  return useCallback((hi, en) => (lang === 'hi' ? hi : en), [lang]);
}

const ToastContext = createContext(() => {});
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const show = useCallback((text, type = 'success') => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 7000 : 3500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`} onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
            {t.type === 'error' ? '⚠️ ' : '✅ '}{t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);

// Friendly error text (Hindi/English) for common Supabase errors.
export function errText(e, tr) {
  const m = String(e?.message || e || '');
  if (m === 'IPHONE_BLOCKED' || /no_iphone|iphone/i.test(m)) return tr('iPhone/Apple रिपेयर सेवा जोड़ना मना है।', 'iPhone/Apple repair services are not allowed.');
  if (/violates foreign key|still referenced/i.test(m)) return tr('यह आइटम कहीं और इस्तेमाल हो रहा है, इसलिए हटाया नहीं जा सकता।', 'This item is used elsewhere, so it cannot be deleted.');
  if (/duplicate key|already exists/i.test(m)) return tr('यह नाम पहले से मौजूद है।', 'This already exists.');
  if (/row-level security|permission denied|JWT|not authorized/i.test(m)) return tr('अनुमति नहीं है। दोबारा लॉगिन करें।', 'Permission denied. Please log in again.');
  if (/Failed to fetch|NetworkError|network/i.test(m)) return tr('इंटरनेट कनेक्शन जाँचें और दोबारा कोशिश करें।', 'Check your internet connection and try again.');
  if (/check constraint/i.test(m)) return tr('कुछ जानकारी सही नहीं है। कृपया फ़ील्ड जाँचें।', 'Some details are not valid. Please check the fields.');
  return tr('सेव नहीं हुआ: ', 'Could not save: ') + m;
}

export function Field({ label, hint, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}

// Delete button that asks "Are you sure?" first.
export function ConfirmButton({ onConfirm, children, confirmText, className = 'btn btn-danger btn-sm', disabled }) {
  const tr = useTr();
  const [busy, setBusy] = useState(false);
  const click = async () => {
    if (!window.confirm(confirmText || tr('क्या आप सच में हटाना चाहते हैं? यह वापस नहीं होगा।', 'Are you sure? This cannot be undone.'))) return;
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); }
  };
  return <button type="button" className={className} onClick={click} disabled={disabled || busy}>{busy ? '…' : children}</button>;
}

export function AdminLoading() {
  const tr = useTr();
  return <div className="admin-loading"><span className="spinner" /> {tr('लोड हो रहा है…', 'Loading…')}</div>;
}

export function LoadError({ error, onRetry }) {
  const tr = useTr();
  return (
    <div className="alert alert-error">
      {errText(error, tr)} <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>{tr('दोबारा कोशिश करें', 'Retry')}</button>
    </div>
  );
}

export const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
export const fmtDate = (d, lang) => {
  try { return new Date(d).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' }); } catch { return d; }
};
