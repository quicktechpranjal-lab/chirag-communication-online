// Official business information. Admin Panel (Part 3) can override display values
// from the database, but these are the verified defaults.
export const BUSINESS = {
  name: 'Chirag Communication Online',
  owner: 'Mr. Krishna Kumar Pathak',
  ownerHi: 'श्री कृष्ण कुमार पाठक',
  address: 'Pinauni, in front of Durga Khad Bhandar, Uttar Pradesh, India.',
  addressHi: 'पिनौनी, दुर्गा खाद भंडार के सामने, उत्तर प्रदेश, भारत।',
  whatsappDisplay: '+91 9927500435',
  whatsappNumber: '919927500435',
  whatsappUrl: 'https://wa.me/919927500435',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Durga Khad Bhandar, Pinauni, Uttar Pradesh, India')
};

// Supported phone brands for the selector.
export const PHONE_BRANDS = [
  'Samsung', 'Xiaomi', 'Redmi', 'Realme', 'Vivo', 'Oppo',
  'OnePlus', 'Motorola', 'Nothing', 'Google Pixel', 'Apple'
];

// Brands NOT allowed for repair enquiries (accessories are allowed).
export const REPAIR_BLOCKED_BRANDS = ['Apple'];

export const PRICE_ON_REQUEST = { hi: 'कीमत के लिए पूछें', en: 'Price on Request' };
export const STOCK_UNKNOWN = { hi: 'उपलब्धता के लिए संपर्क करें', en: 'Contact for Availability' };
