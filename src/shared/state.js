import { refreshInsights } from '../features/ats/index.js';
import { ENTRY_TYPES, ORDERS, SCHEMAS, STORE_KEY } from './config.js';

export const uid = () => Math.floor(Math.random() * 1e9);

export function newEntry(type) {
  const e = { id: uid() };
  SCHEMAS[type].fields.forEach(f => { e[f.k] = f.type === 'check' ? false : ''; });
  return e;
}

export function blankState() {
  return {
    v: 3, template: 'classic', preset: 'experienced', order: [...ORDERS.experienced],
    f: { nationality: 'Malaysian', showParticulars: false, refOnRequest: false },
    hard: [], soft: [],
    exp: [newEntry('exp')], proj: [], edu: [newEntry('edu')], cert: [], lang: [newEntry('lang')], ref: [],
    jd: '',
  };
}

export function normalise(s) {
  const base = blankState();
  const out = Object.assign(base, s || {});
  out.f = Object.assign(blankState().f, (s && s.f) || {});
  ['hard', 'soft'].forEach(k => { out[k] = Array.isArray(out[k]) ? out[k].filter(x => typeof x === 'string') : []; });
  ENTRY_TYPES.forEach(t => {
    out[t] = Array.isArray(out[t]) ? out[t].filter(e => e && typeof e === 'object').map(e => Object.assign(newEntry(t), e, { id: Number(e.id) || uid() })) : [];
  });
  const valid = ORDERS.experienced;
  const order = Array.isArray(out.order) ? out.order.filter(k => valid.includes(k)) : [];
  valid.forEach(k => { if (!order.includes(k)) order.push(k); });
  out.order = [...new Set(order)];
  if (!['classic', 'modern'].includes(out.template)) out.template = 'classic';
  if (typeof out.jd !== 'string') out.jd = '';
  return out;
}

export let state = blankState();

export let storageOk = true;

export function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) state = normalise(JSON.parse(raw));
  } catch (e) { storageOk = false; }
}

export function save() {
  const el = document.getElementById('save-status');
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    const t = new Date();
    el.textContent = `✓ Auto-saved in this browser · ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  } catch (e) {
    el.textContent = 'Auto-save unavailable (private mode?) — use Backup';
  }
}

export let updateTimer = null;

export function scheduleUpdate() {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(() => { save(); refreshInsights(); }, 250);
}

// Replace the whole state object (imports of `state` see the new value).
export function setState(next) {
  state = next;
}
