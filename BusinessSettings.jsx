import useDraft from './useDraft.js';
import DraftBar from './DraftBar.jsx';
import { BUSINESS } from '../../../config/business.js';
import { useTr, Field, AdminLoading, LoadError } from '../../../components/admin/AdminUI.jsx';

const DEFAULTS = {
  name: BUSINESS.name, owner: BUSINESS.owner, ownerHi: BUSINESS.ownerHi, address: BUSINESS.address, addressHi: BUSINESS.addressHi,
  whatsappNumber: BUSINESS.whatsappNumber, whatsappDisplay: BUSINESS.whatsappDisplay, phone: '', email: ''
};

export default function BusinessSettings() {
  const tr = useTr();
  const draft = useDraft('business', DEFAULTS);
  if (draft.error) return <LoadError error={draft.error} onRetry={draft.load} />;
  if (draft.loading || !draft.value) return <AdminLoading />;
  const v = draft.value;
  const input = (k, label, props = {}) => (
    <Field label={label}><input className="input" name={k} value={v[k] || ''} onChange={(e) => draft.set(k, e.target.value)} {...props} /></Field>
  );
  const validate = () => {
    const wa = String(v.whatsappNumber || '').replace(/\D/g, '');
    if (!String(v.name || '').trim()) return tr('दुकान का नाम खाली नहीं हो सकता।', 'Business name cannot be empty.');
    if (!/^\d{11,15}$/.test(wa)) return tr('WhatsApp नंबर देश कोड के साथ लिखें, जैसे 919927500435।', 'Enter the WhatsApp number with country code, e.g. 919927500435.');
    if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return tr('ईमेल सही नहीं है।', 'E-mail is not valid.');
    return null;
  };

  return (
    <section>
      <h1 className="admin-head">{tr('दुकान की जानकारी', 'Business information')}</h1>
      <p className="small muted">{tr('यह जानकारी वेबसाइट के फ़ुटर, संपर्क पेज और सभी WhatsApp बटन में इस्तेमाल होती है। केवल सही जानकारी लिखें।', 'Used in the footer, contact page and all WhatsApp buttons. Only enter correct information.')}</p>
      <div className="card stack">
        <div className="grid-2-md">
          {input('name', tr('दुकान का नाम', 'Business name'), { maxLength: 80 })}
          {input('owner', tr('मालिक का नाम (English)', 'Owner name (English)'))}
          {input('ownerHi', tr('मालिक का नाम (हिंदी)', 'Owner name (Hindi)'))}
          {input('whatsappNumber', tr('WhatsApp नंबर (देश कोड सहित, केवल अंक)', 'WhatsApp number (with country code, digits only)'), { inputMode: 'numeric' })}
          {input('whatsappDisplay', tr('WhatsApp नंबर (दिखाने के लिए)', 'WhatsApp number (display)'))}
          {input('phone', tr('कॉल नंबर (वैकल्पिक)', 'Call number (optional)'), { inputMode: 'tel' })}
          {input('email', tr('ईमेल (वैकल्पिक)', 'E-mail (optional)'), { type: 'email' })}
        </div>
        <Field label={tr('पता (English)', 'Address (English)')}><textarea className="textarea" rows={2} value={v.address || ''} onChange={(e) => draft.set('address', e.target.value)} /></Field>
        <Field label={tr('पता (हिंदी)', 'Address (Hindi)')}><textarea className="textarea" rows={2} value={v.addressHi || ''} onChange={(e) => draft.set('addressHi', e.target.value)} /></Field>
        <p className="small muted">{tr('Google Maps लिंक अपने-आप English पते से बनता है।', 'The Google Maps link is created automatically from the English address.')}</p>
      </div>
      <DraftBar draft={draft} validate={validate} previewPath="/contact" />
    </section>
  );
}
