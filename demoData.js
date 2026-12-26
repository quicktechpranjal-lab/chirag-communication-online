// =====================================================================
// DEMO DATA — used ONLY when Supabase is not connected yet.
// Products here are clearly marked as demo (is_demo: true).
// - No prices (shown as "Price on Request").
// - No stock (shown as "Contact for Availability").
// - No product photos (a clean placeholder is shown, never a fake photo).
// - Only the two "DEMO TEST" items carry sample compatibility so that the
//   phone filter can be tested. It is NOT real compatibility information.
// The owner replaces all of this with real products from the Admin Panel.
// =====================================================================

export const CATEGORY_GROUPS = [
  { key: 'audio', name_hi: 'ऑडियो', name_en: 'Audio' },
  { key: 'wearables', name_hi: 'वियरेबल्स', name_en: 'Wearables' },
  { key: 'charging', name_hi: 'चार्जिंग', name_en: 'Charging' },
  { key: 'protection', name_hi: 'सुरक्षा (प्रोटेक्शन)', name_en: 'Protection' },
  { key: 'power', name_hi: 'पावर', name_en: 'Power' },
  { key: 'other', name_hi: 'अन्य एक्सेसरीज़', name_en: 'Other Accessories' }
];

const c = (slug, group_key, name_hi, name_en, icon, sort_order) =>
  ({ id: slug, slug, group_key, name_hi, name_en, icon, sort_order });

export const DEMO_CATEGORIES = [
  c('wireless-earbuds', 'audio', 'वायरलेस ईयरबड्स', 'Wireless Earbuds', '🎧', 1),
  c('bluetooth-earphones', 'audio', 'ब्लूटूथ ईयरफ़ोन', 'Bluetooth Earphones', '🎧', 2),
  c('neckbands', 'audio', 'नेकबैंड', 'Neckbands', '🎧', 3),
  c('wired-earphones', 'audio', 'वायर्ड ईयरफ़ोन', 'Wired Earphones', '🎧', 4),
  c('smartwatches', 'wearables', 'स्मार्टवॉच', 'Smartwatches', '⌚', 5),
  c('smart-bands', 'wearables', 'स्मार्ट बैंड', 'Smart Bands', '⌚', 6),
  c('mobile-chargers', 'charging', 'मोबाइल चार्जर', 'Mobile Chargers', '🔌', 7),
  c('fast-chargers', 'charging', 'फ़ास्ट चार्जर', 'Fast Chargers', '⚡', 8),
  c('usb-cables', 'charging', 'USB केबल', 'USB Cables', '🔗', 9),
  c('type-c-cables', 'charging', 'Type-C केबल', 'Type-C Cables', '🔗', 10),
  c('lightning-cables', 'charging', 'लाइटनिंग केबल', 'Lightning Cables', '🔗', 11),
  c('mobile-covers', 'protection', 'मोबाइल कवर', 'Mobile Covers', '📱', 12),
  c('back-covers', 'protection', 'बैक कवर', 'Back Covers', '📱', 13),
  c('tempered-glass', 'protection', 'टेम्पर्ड ग्लास', 'Tempered Glass', '🛡️', 14),
  c('screen-protectors', 'protection', 'स्क्रीन प्रोटेक्टर', 'Screen Protectors', '🛡️', 15),
  c('power-banks', 'power', 'पावर बैंक', 'Power Banks', '🔋', 16),
  c('bluetooth-speakers', 'power', 'ब्लूटूथ स्पीकर', 'Bluetooth Speakers', '🔊', 17),
  c('mobile-stands', 'other', 'मोबाइल स्टैंड', 'Mobile Stands', '📐', 18),
  c('mobile-holders', 'other', 'मोबाइल होल्डर', 'Mobile Holders', '🚗', 19),
  c('otg-accessories', 'other', 'OTG एक्सेसरीज़', 'OTG Accessories', '💾', 20),
  c('other-accessories', 'other', 'अन्य मोबाइल एक्सेसरीज़', 'Other Mobile Accessories', '✨', 21)
];

const p = (id, name, category_slug, extra = {}) => ({
  id, name, name_hi: '', category_slug,
  description_hi: 'यह एक डेमो प्रोडक्ट है। असली जानकारी एडमिन पैनल से जोड़ी जाएगी।',
  description_en: 'This is a demo product. Real details will be added from the Admin Panel.',
  price: null, availability: null, brand: '', images: [], specs: [],
  compatibility: [], featured: false, is_demo: true, sort_order: 0,
  ...extra
});

export const DEMO_PRODUCTS = [
  p('demo-earbuds', 'Demo Wireless Earbuds', 'wireless-earbuds', { featured: true }),
  p('demo-neckband', 'Demo Neckband', 'neckbands', { featured: true }),
  p('demo-smartwatch', 'Demo Smartwatch', 'smartwatches', { featured: true }),
  p('demo-charger', 'Demo Fast Charger', 'fast-chargers', { featured: true }),
  p('demo-typec', 'Demo Type-C Cable', 'type-c-cables'),
  p('demo-lightning', 'Demo Lightning Cable', 'lightning-cables'),
  p('demo-powerbank', 'Demo Power Bank', 'power-banks', { featured: true }),
  p('demo-speaker', 'Demo Bluetooth Speaker', 'bluetooth-speakers'),
  p('demo-stand', 'Demo Mobile Stand', 'mobile-stands'),
  p('demo-otg', 'Demo OTG Adapter', 'otg-accessories'),
  p('demo-test-cover', 'DEMO TEST – Back Cover', 'back-covers', {
    featured: true,
    description_hi: 'सिर्फ़ फ़िल्टर टेस्ट के लिए डेमो प्रोडक्ट। इसकी संगतता (compatibility) असली नहीं है।',
    description_en: 'Demo product for testing the filter only. Its compatibility is NOT real.',
    specs: [{ label: 'Note', value: 'Demo data – for testing only' }],
    compatibility: [
      { brand: 'Samsung', model: 'Galaxy A15' },
      { brand: 'Redmi', model: 'Note 13' }
    ]
  }),
  p('demo-test-glass', 'DEMO TEST – Tempered Glass', 'tempered-glass', {
    featured: true,
    description_hi: 'सिर्फ़ फ़िल्टर टेस्ट के लिए डेमो प्रोडक्ट। इसकी संगतता (compatibility) असली नहीं है।',
    description_en: 'Demo product for testing the filter only. Its compatibility is NOT real.',
    specs: [{ label: 'Note', value: 'Demo data – for testing only' }],
    compatibility: [
      { brand: 'Samsung', model: 'Galaxy A15' },
      { brand: 'Apple', model: 'iPhone 13' }
    ]
  })
];

// Example model list (real model names). The owner edits this in the Admin Panel.
const m = (brand, models) => models.map((model) => ({ id: `${brand}-${model}`, brand, model }));
export const DEMO_PHONE_MODELS = [
  ...m('Samsung', ['Galaxy A15', 'Galaxy A25', 'Galaxy M14', 'Galaxy S23']),
  ...m('Xiaomi', ['Xiaomi 14', 'Xiaomi 13 Pro']),
  ...m('Redmi', ['Note 13', 'Note 12', 'Redmi 13C']),
  ...m('Realme', ['Narzo 60', 'Realme 12 Pro']),
  ...m('Vivo', ['Y28', 'V29']),
  ...m('Oppo', ['A78', 'Reno 11']),
  ...m('OnePlus', ['Nord CE 3', 'OnePlus 12']),
  ...m('Motorola', ['Moto G54', 'Edge 40']),
  ...m('Nothing', ['Phone (2)', 'Phone (2a)']),
  ...m('Google Pixel', ['Pixel 7a', 'Pixel 8']),
  ...m('Apple', ['iPhone 13', 'iPhone 14', 'iPhone 15'])
];

export const DEMO_REPAIR_SERVICES = [
  { id: 'display', icon: '📱', enabled: true, sort_order: 1,
    name_hi: 'डिस्प्ले और स्क्रीन की समस्या', name_en: 'Display and screen problems',
    desc_hi: 'टूटी स्क्रीन, लाइन आना, टच न चलना जैसी समस्याओं के लिए पूछताछ करें।',
    desc_en: 'Enquire about broken screens, lines on display or touch issues.' },
  { id: 'battery', icon: '🔋', enabled: true, sort_order: 2,
    name_hi: 'बैटरी की समस्या', name_en: 'Battery problems',
    desc_hi: 'बैटरी जल्दी खत्म होना या फूलना जैसी समस्याओं के लिए पूछताछ करें।',
    desc_en: 'Enquire about fast drain or swollen battery issues.' },
  { id: 'charging-port', icon: '🔌', enabled: true, sort_order: 3,
    name_hi: 'चार्जिंग पोर्ट की समस्या', name_en: 'Charging port problems',
    desc_hi: 'चार्जिंग न होना या ढीला पोर्ट जैसी समस्याओं के लिए पूछताछ करें।',
    desc_en: 'Enquire about phones not charging or loose ports.' },
  { id: 'speaker', icon: '🔊', enabled: true, sort_order: 4,
    name_hi: 'स्पीकर की समस्या', name_en: 'Speaker problems',
    desc_hi: 'आवाज़ न आना या धीमी आवाज़ की समस्या के लिए पूछताछ करें।',
    desc_en: 'Enquire about no sound or low sound issues.' },
  { id: 'microphone', icon: '🎙️', enabled: true, sort_order: 5,
    name_hi: 'माइक्रोफ़ोन की समस्या', name_en: 'Microphone problems',
    desc_hi: 'कॉल पर सामने वाले को आवाज़ न जाने की समस्या के लिए पूछताछ करें।',
    desc_en: 'Enquire when callers cannot hear you.' },
  { id: 'software', icon: '⚙️', enabled: true, sort_order: 6,
    name_hi: 'सॉफ़्टवेयर समस्या', name_en: 'Software troubleshooting',
    desc_hi: 'फ़ोन हैंग होना, अटकना या सॉफ़्टवेयर से जुड़ी समस्याओं के लिए पूछताछ करें।',
    desc_en: 'Enquire about hanging, freezing or software issues.' },
  { id: 'other', icon: '🛠️', enabled: true, sort_order: 7,
    name_hi: 'अन्य Android रिपेयर पूछताछ', name_en: 'Other supported Android repair enquiries',
    desc_hi: 'किसी अन्य समस्या के लिए पूछताछ करें। दुकान पुष्टि करेगी कि रिपेयर संभव है या नहीं।',
    desc_en: 'Enquire about other issues. The shop will confirm whether repair is possible.' }
];

// Default editable website content (Admin Panel > Homepage Editor overrides this).
export const DEFAULT_CONTENT = {
  hero_title_hi: 'आपके स्मार्टफ़ोन की हर ज़रूरत',
  hero_title_en: 'Everything Your Smartphone Needs',
  hero_desc_hi: 'Chirag Communication Online पर मोबाइल एक्सेसरीज़ देखें और स्मार्टफ़ोन रिपेयर पूछताछ के लिए हमसे संपर्क करें।',
  hero_desc_en: 'Explore mobile accessories and contact us for smartphone repair enquiries at Chirag Communication Online.',
  banner_image: '',
  announcement_hi: '',
  announcement_en: '',
  featured_category_slugs: ['wireless-earbuds', 'smartwatches', 'fast-chargers', 'back-covers', 'tempered-glass', 'power-banks'],
  about_hi: 'Chirag Communication Online पिनौनी, उत्तर प्रदेश में एक मोबाइल एक्सेसरीज़ दुकान है। यहाँ ईयरबड्स, चार्जर, केबल, कवर, स्मार्टवॉच जैसी एक्सेसरीज़ मिलती हैं और Android स्मार्टफ़ोन रिपेयर के लिए पूछताछ की जा सकती है।',
  about_en: 'Chirag Communication Online is a mobile accessories shop in Pinauni, Uttar Pradesh. We offer accessories such as earbuds, chargers, cables, covers and smartwatches, and accept Android smartphone repair enquiries.'
};
