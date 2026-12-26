import { BUSINESS } from '../config/business.js';

// Build a wa.me link with a pre-filled message. Works on Android and iPhone.
export function whatsappLink(message = '', number = BUSINESS.whatsappNumber) {
  const clean = String(number).replace(/\D/g, '');
  const base = `https://wa.me/${clean}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function openWhatsApp(message, number) {
  window.open(whatsappLink(message, number), '_blank', 'noopener,noreferrer');
}
