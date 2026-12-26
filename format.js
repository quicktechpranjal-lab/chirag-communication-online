import { PRICE_ON_REQUEST } from '../config/business.js';

// Show ₹ price if known, otherwise "Price on Request".
export function formatPrice(price, lang = 'hi') {
  const n = Number(price);
  if (price === null || price === undefined || price === '' || Number.isNaN(n) || n <= 0) {
    return PRICE_ON_REQUEST[lang] || PRICE_ON_REQUEST.en;
  }
  return '₹' + n.toLocaleString('en-IN');
}

export function isValidIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits);
}
