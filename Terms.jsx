import { useLang } from '../context/LanguageContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';

const HI = [
  ['पूछताछ, ऑर्डर नहीं', 'वेबसाइट से भेजी गई हर पूछताछ केवल एक अनुरोध है। दुकान WhatsApp पर पुष्टि करने के बाद ही ऑर्डर पक्का माना जाएगा।'],
  ['कीमत और उपलब्धता', 'जहाँ कीमत नहीं लिखी है, वहाँ "कीमत के लिए पूछें" दिखता है। कीमत और स्टॉक बदल सकते हैं; अंतिम जानकारी दुकान देगी।'],
  ['फ़ोटो', 'प्रोडक्ट फ़ोटो दुकान द्वारा अपलोड की गई असली फ़ोटो हैं। डेमो प्रोडक्ट पर "डेमो" लिखा होता है।'],
  ['संगतता (Compatibility)', 'संगतता की जानकारी दुकान द्वारा जोड़ी जाती है। खरीदने से पहले दुकान से पुष्टि कर लें।'],
  ['रिपेयर', 'रिपेयर पूछताछ केवल Android स्मार्टफ़ोन के लिए है। iPhone रिपेयर नहीं किया जाता। रिपेयर की संभावना, खर्च और समय फ़ोन देखकर ही बताया जाएगा। किसी गारंटी का दावा नहीं किया जाता।'],
  ['पिकअप और भुगतान', 'सामान दुकान से लेना होगा (स्टोर पिकअप)। वेबसाइट पर कोई ऑनलाइन भुगतान नहीं होता।']
];
const EN = [
  ['Enquiry, not an order', 'Every request sent from this website is only an enquiry. An order is confirmed only after the shop confirms it on WhatsApp.'],
  ['Prices and availability', 'Where no price is shown, "Price on Request" appears. Prices and stock may change; the shop gives the final information.'],
  ['Photos', 'Product photos are original photos uploaded by the shop. Demo products are labelled "Demo".'],
  ['Compatibility', 'Compatibility information is added by the shop. Please confirm with the shop before buying.'],
  ['Repairs', 'Repair enquiries are for Android smartphones only. iPhone repairs are not offered. Repair possibility, cost and time are given only after checking the phone. No guarantees are claimed.'],
  ['Pickup and payment', 'Items are collected from the shop (store pickup). No online payments are taken on this website.']
];

export default function Terms() {
  const { t, lang } = useLang();
  const { business: BUSINESS } = useSiteData();
  const list = lang === 'hi' ? HI : EN;
  return (
    <>
      <PageHeader title={t('terms')} subtitle={BUSINESS.name} />
      <section className="section pt-0"><div className="container narrow">
        <div className="card legal">
          {list.map(([h, p]) => <div key={h}><h3>{h}</h3><p className="muted">{p}</p></div>)}
        </div>
      </div></section>
    </>
  );
}
