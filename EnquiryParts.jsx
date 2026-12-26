import { useTr } from '../../../components/admin/AdminUI.jsx';

export const ORDER_STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled'];
export const REPAIR_STATUSES = ['new', 'contacted', 'in_progress', 'completed', 'not_possible', 'cancelled'];

export function useStatusLabel() {
  const tr = useTr();
  const L = {
    new: tr('नई', 'New'), contacted: tr('संपर्क किया', 'Contacted'), confirmed: tr('पक्की', 'Confirmed'),
    in_progress: tr('काम चल रहा', 'In progress'), completed: tr('पूरी', 'Completed'),
    not_possible: tr('रिपेयर संभव नहीं', 'Not possible'), cancelled: tr('रद्द', 'Cancelled')
  };
  return (s) => L[s] || s;
}

// WhatsApp link to reply to the customer (Indian numbers get 91 added).
export function customerWa(phone, text = '') {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.length === 10) d = `91${d}`;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
