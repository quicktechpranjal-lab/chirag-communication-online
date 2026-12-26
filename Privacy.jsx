import { useLang } from '../context/LanguageContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';

const HI = [
  ['हम कौन-सी जानकारी लेते हैं', 'पूछताछ फ़ॉर्म में आप जो नाम, मोबाइल नंबर, फ़ोन मॉडल, समस्या का विवरण और (वैकल्पिक) फ़ोटो देते हैं, वही ली जाती है।'],
  ['जानकारी का उपयोग', 'यह जानकारी केवल आपकी पूछताछ का जवाब देने, ऑर्डर/रिपेयर की पुष्टि करने और आपसे WhatsApp पर संपर्क करने के लिए है।'],
  ['सुरक्षा', 'पूछताछ की जानकारी सुरक्षित डेटाबेस में रखी जाती है, जिसे केवल दुकान का एडमिन देख सकता है। रिपेयर फ़ोटो निजी स्टोरेज में रहती हैं और वेबसाइट पर सार्वजनिक नहीं होतीं।'],
  ['WhatsApp', 'WhatsApp बटन दबाने पर संदेश WhatsApp ऐप के माध्यम से जाता है। WhatsApp की अपनी प्राइवेसी नीति लागू होती है।'],
  ['ब्राउज़र स्टोरेज', 'आपका कार्ट और भाषा की पसंद केवल आपके फ़ोन/ब्राउज़र में सेव होती है।'],
  ['जानकारी हटवाना', 'अपनी जानकारी हटवाने के लिए WhatsApp पर संपर्क करें।'],
  ['भुगतान', 'वेबसाइट पर कोई ऑनलाइन भुगतान नहीं लिया जाता।']
];
const EN = [
  ['Information we collect', 'Only what you enter in enquiry forms: name, mobile number, phone model, problem description and an optional photo.'],
  ['How it is used', 'Only to respond to your enquiry, confirm orders/repairs and contact you on WhatsApp.'],
  ['Security', 'Enquiry data is stored in a secure database that only the shop admin can view. Repair photos are kept in private storage and are never public.'],
  ['WhatsApp', 'When you tap a WhatsApp button, the message is sent through the WhatsApp app, and WhatsApp’s own privacy policy applies.'],
  ['Browser storage', 'Your cart and language choice are saved only on your own device/browser.'],
  ['Deleting your data', 'Contact us on WhatsApp to request deletion of your data.'],
  ['Payments', 'No online payments are taken on this website.']
];

export default function Privacy() {
  const { t, lang } = useLang();
  const { business: BUSINESS } = useSiteData();
  const list = lang === 'hi' ? HI : EN;
  return (
    <>
      <PageHeader title={t('privacy')} subtitle={BUSINESS.name} />
      <section className="section pt-0"><div className="container narrow">
        <div className="card legal">
          {list.map(([h, p]) => <div key={h}><h3>{h}</h3><p className="muted">{p}</p></div>)}
          <p>WhatsApp: <a href={BUSINESS.whatsappUrl} target="_blank" rel="noopener noreferrer">{BUSINESS.whatsappDisplay}</a></p>
        </div>
      </div></section>
    </>
  );
}
