import { refreshInsights } from '../ats/index.js';
import { renderEntries } from './entries.js';
import { renderTags } from './tags.js';
import { applyOrder } from '../templates/index.js';
import { ENTRY_TYPES } from '../../shared/config.js';
import { scheduleUpdate, state } from '../../shared/state.js';
export { addEntry, moveEntry, removeEntry } from './entries.js';
export { decorateSections, initDrag } from './sections.js';
export { addTag, removeTag, tagKey } from './tags.js';

// Single delegated listener for every input on the page.
export function onFieldInput(ev) {
  const el = ev.target;
  if (el.dataset.field) {
    state.f[el.dataset.field] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.field === 'showParticulars') syncParticulars();
  } else if (el.dataset.entry) {
    const entry = state[el.dataset.entry].find(x => x.id === Number(el.dataset.id));
    if (!entry) return;
    const val = el.type === 'checkbox' ? el.checked : el.value;
    entry[el.dataset.k] = val;
    if (el.dataset.k === 'current') {
      const to = el.closest('.entry-card').querySelector('[data-k="to"]');
      if (to) to.disabled = val;
    }
  } else if (el.id === 'jd') {
    state.jd = el.value;
  } else return;
  scheduleUpdate();
}

export function syncParticulars() {
  document.getElementById('particulars-group').classList.toggle('off', !state.f.showParticulars);
}

export function hydrate() {
  document.querySelectorAll('[data-field]').forEach(el => {
    const v = state.f[el.dataset.field];
    if (el.type === 'checkbox') el.checked = !!v; else el.value = v ?? '';
  });
  document.getElementById('jd').value = state.jd || '';
  renderTags('hard'); renderTags('soft');
  ENTRY_TYPES.forEach(renderEntries);
  syncParticulars();
  applyOrder();
  document.querySelectorAll('.tpl-btn').forEach(b => b.classList.toggle('active', b.dataset.tpl === state.template));
  refreshInsights();
}
