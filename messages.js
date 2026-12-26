import { formatPrice } from './format.js';

// Pre-filled WhatsApp messages. Prices are only included when the shop has set them.

export function productEnquiryMessage(product, lang, categoryName = '') {
  const url = typeof window !== 'undefined' ? `${window.location.origin}/product/${encodeURIComponent(product.id)}` : '';
  if (lang === 'hi') {
    return [
      'नमस्ते Chirag Communication Online,',
      `मुझे इस प्रोडक्ट के बारे में जानकारी चाहिए: ${product.name}`,
      categoryName && `कैटेगरी: ${categoryName}`,
      `कीमत: ${formatPrice(product.price, 'hi')}`,
      'कृपया कीमत और उपलब्धता बताएँ।',
      url && `लिंक: ${url}`
    ].filter(Boolean).join('\n');
  }
  return [
    'Hello Chirag Communication Online,',
    `I would like details about: ${product.name}`,
    categoryName && `Category: ${categoryName}`,
    `Price: ${formatPrice(product.price, 'en')}`,
    'Please share price and availability.',
    url && `Link: ${url}`
  ].filter(Boolean).join('\n');
}

export function orderEnquiryMessage({ name, phone, note, items, subtotal, unpricedCount }, lang) {
  const hi = lang === 'hi';
  const lines = items.map((i, idx) => {
    const price = typeof i.price === 'number' && i.price > 0
      ? `₹${i.price.toLocaleString('en-IN')} × ${i.qty} = ₹${(i.price * i.qty).toLocaleString('en-IN')}`
      : `${hi ? 'कीमत के लिए पूछें' : 'Price on Request'} × ${i.qty}`;
    return `${idx + 1}. ${i.name} — ${price}`;
  });
  return [
    hi ? 'नमस्ते Chirag Communication Online,' : 'Hello Chirag Communication Online,',
    hi ? 'मैं स्टोर पिकअप के लिए ऑर्डर पूछताछ करना चाहता/चाहती हूँ।' : 'I would like to make a store pickup order enquiry.',
    '',
    `${hi ? 'नाम' : 'Name'}: ${name}`,
    `${hi ? 'मोबाइल' : 'Mobile'}: ${phone}`,
    '',
    hi ? 'प्रोडक्ट:' : 'Products:',
    ...lines,
    '',
    `${hi ? 'सबटोटल (जिनकी कीमत पता है)' : 'Subtotal (priced items)'}: ₹${subtotal.toLocaleString('en-IN')}`,
    unpricedCount > 0 && (hi ? `${unpricedCount} प्रोडक्ट की कीमत बतानी बाकी है।` : `${unpricedCount} item(s) need a price from the shop.`),
    hi ? 'डिलीवरी: स्टोर पिकअप (मैं दुकान से लूँगा/लूँगी)' : 'Delivery: Store pickup',
    note ? `${hi ? 'संदेश' : 'Message'}: ${note}` : null,
    '',
    hi ? 'कृपया उपलब्धता और ऑर्डर की पुष्टि करें।' : 'Please confirm availability and the order.'
  ].filter((l) => l !== false && l !== null && l !== undefined).join('\n');
}

export function repairEnquiryMessage({ name, phone, brand, model, problem, description, hasPhoto }, lang) {
  const hi = lang === 'hi';
  return [
    hi ? 'नमस्ते Chirag Communication Online,' : 'Hello Chirag Communication Online,',
    hi ? 'मुझे फ़ोन रिपेयर के बारे में पूछताछ करनी है।' : 'I have a phone repair enquiry.',
    '',
    `${hi ? 'नाम' : 'Name'}: ${name}`,
    `${hi ? 'मोबाइल' : 'Mobile'}: ${phone}`,
    `${hi ? 'फ़ोन' : 'Phone'}: ${brand} ${model}`,
    `${hi ? 'समस्या' : 'Problem'}: ${problem}`,
    `${hi ? 'विवरण' : 'Details'}: ${description}`,
    hasPhoto && (hi ? '(फ़ोटो मैं इस चैट में भेज रहा/रही हूँ)' : '(I will attach a photo in this chat)'),
    '',
    hi ? 'कृपया बताएँ कि रिपेयर संभव है या नहीं।' : 'Please let me know if the repair is possible.'
  ].filter((l) => l !== false && l !== null && l !== undefined).join('\n');
}
