import { MONTHS } from './config.js';

export function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export const tidy = s => String(s ?? '').trim();

export const join = (arr, sep) => arr.map(tidy).filter(Boolean).join(sep);

export const lines = s => String(s || '').split('\n').map(l => l.replace(/^\s*[•●▪◦\-\*–—·>]+\s*/, '').trim()).filter(Boolean);

export const wordCount = s => (String(s || '').match(/\S+/g) || []).length;

export function fmtMonth(v) {
  const m = /^(\d{4})-(\d{2})$/.exec(tidy(v));
  return m ? `${MONTHS[+m[2] - 1]} ${m[1]}` : tidy(v);
}

export function fmtDate(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tidy(v));
  return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : tidy(v);
}

export const range = (a, b) => join([a, b], ' – ');

export const cleanUrl = u => tidy(u).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

export function fileBase(name) {
  return (String(name).normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_') || 'My') + '_Resume';
}
