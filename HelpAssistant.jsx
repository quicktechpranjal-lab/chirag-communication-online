import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext.jsx';
import { useSiteData } from '../../context/SiteDataContext.jsx';

// Simple RULE-BASED helper (keyword matching). It is NOT an AI model.
const TOPICS = [
  { key: 'categories', hi: 'प्रोडक्ट कैटेगरी', en: 'Product categories',
    words: ['category', 'categories', 'product', 'कैटेगरी', 'प्रोडक्ट', 'सामान', 'earbuds', 'charger', 'cover', 'चार्जर', 'कवर'] },
  { key: 'price', hi: 'कीमत / प्रोडक्ट पूछताछ', en: 'Price / product enquiry',
    words: ['price', 'cost', 'rate', 'कीमत', 'दाम', 'रेट', 'stock', 'स्टॉक', 'available', 'उपलब्ध'] },
  { key: 'compat', hi: 'फ़ोन संगतता', en: 'Phone compatibility',
    words: ['compatible', 'compatibility', 'model', 'brand', 'संगत', 'मॉडल', 'ब्रांड', 'samsung', 'redmi', 'vivo', 'oppo', 'iphone'] },
  { key: 'repair', hi: 'रिपेयर सेवाएँ', en: 'Repair services',
    words: ['repair', 'fix', 'screen', 'battery', 'रिपेयर', 'ठीक', 'स्क्रीन', 'बैटरी', 'display', 'डिस्प्ले'] },
  { key: 'location', hi: 'दुकान का पता', en: 'Shop location',
    words: ['address', 'location', 'where', 'shop', 'map', 'पता', 'कहाँ', 'दुकान', 'लोकेशन'] },
  { key: 'whatsapp', hi: 'WhatsApp संपर्क', en: 'WhatsApp contact',
    words: ['whatsapp', 'contact', 'call', 'number', 'phone number', 'संपर्क', 'नंबर', 'व्हाट्सएप', 'बात'] }
];

function answer(key, lang, business) {
  const hi = lang === 'hi';
  switch (key) {
    case 'categories': return { text: hi ? 'हमारे पास ऑडियो, वियरेबल्स, चार्जिंग, प्रोटेक्शन, पावर और अन्य मोबाइल एक्सेसरीज़ की कैटेगरी हैं।' : 'We have Audio, Wearables, Charging, Protection, Power and Other mobile accessory categories.', link: ['/categories', hi ? 'कैटेगरी देखें' : 'View categories'] };
    case 'price': return { text: hi ? 'जिन प्रोडक्ट पर कीमत नहीं लिखी, वहाँ "कीमत के लिए पूछें" दिखता है। प्रोडक्ट पेज पर "WhatsApp पर पूछें" बटन दबाएँ।' : 'Where no price is shown you will see "Price on Request". Tap "Ask on WhatsApp" on any product.', link: ['/shop', hi ? 'शॉप खोलें' : 'Open shop'] };
    case 'compat': return { text: hi ? 'अपना फ़ोन ब्रांड और मॉडल चुनें — दुकान द्वारा जोड़ी गई संगत एक्सेसरीज़ दिखेंगी। iPhone एक्सेसरीज़ भी देख सकते हैं।' : 'Choose your phone brand and model to see compatible accessories added by the shop. iPhone accessories are included.', link: ['/brands', hi ? 'फ़ोन ब्रांड चुनें' : 'Choose phone brand'] };
    case 'repair': return { text: hi ? 'हम केवल Android स्मार्टफ़ोन की रिपेयर पूछताछ लेते हैं (स्क्रीन, बैटरी, चार्जिंग पोर्ट, स्पीकर, माइक, सॉफ़्टवेयर)। iPhone रिपेयर नहीं किया जाता।' : 'We take repair enquiries for Android smartphones only (screen, battery, charging port, speaker, mic, software). iPhone repairs are not offered.', link: ['/repair-enquiry', hi ? 'रिपेयर पूछताछ' : 'Repair enquiry'] };
    case 'location': return { text: `${hi ? 'पता' : 'Address'}: ${hi ? business.addressHi : business.address}`, href: [business.mapsUrl, hi ? 'Google Maps पर खोजें' : 'Search on Google Maps'] };
    case 'whatsapp': return { text: `WhatsApp: ${business.whatsappDisplay}`, href: [business.whatsappUrl, hi ? 'WhatsApp खोलें' : 'Open WhatsApp'] };
    default: return null;
  }
}

export function matchTopic(input) {
  const q = String(input || '').toLowerCase();
  let best = null; let score = 0;
  for (const tpc of TOPICS) {
    const s = tpc.words.filter((w) => q.includes(w)).length;
    if (s > score) { score = s; best = tpc.key; }
  }
  return best;
}

export default function HelpAssistant() {
  const { t, lang } = useLang();
  const { business } = useSiteData();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs, open]);

  const ask = (text, key) => {
    const k = key || matchTopic(text);
    const a = k ? answer(k, lang, business) : { text: t('help_unknown'), href: [business.whatsappUrl, 'WhatsApp'] };
    setMsgs((m) => [...m, { from: 'user', text }, { from: 'bot', ...a }]);
  };
  const onSubmit = (e) => { e.preventDefault(); if (input.trim()) { ask(input.trim()); setInput(''); } };

  return (
    <>
      <button type="button" className="help-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t('help_open')}>
        {open ? '✕' : '?'}
      </button>
      {open && (
        <div className="help-panel" role="dialog" aria-label={t('help_title')}>
          <div className="help-head"><strong>{t('help_title')}</strong><button type="button" onClick={() => setOpen(false)} aria-label={t('close')}>✕</button></div>
          <div className="help-body">
            <div className="help-msg bot">{t('help_intro')}</div>
            <div className="help-topics">
              {TOPICS.map((tp) => <button key={tp.key} type="button" className="chip" onClick={() => ask(tp[lang], tp.key)}>{tp[lang]}</button>)}
            </div>
            {msgs.map((m, i) => (
              <div key={i} className={`help-msg ${m.from}`}>
                {m.text}
                {m.link && <div><Link to={m.link[0]} onClick={() => setOpen(false)}>{m.link[1]} →</Link></div>}
                {m.href && <div><a href={m.href[0]} target="_blank" rel="noopener noreferrer">{m.href[1]} →</a></div>}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form className="help-form" onSubmit={onSubmit}>
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('help_placeholder')} aria-label={t('help_placeholder')} />
            <button type="submit" className="btn btn-primary btn-sm">{t('help_send')}</button>
          </form>
        </div>
      )}
    </>
  );
}
