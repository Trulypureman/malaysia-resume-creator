import { icon } from './sections.js';
import { SCHEMAS } from '../../shared/config.js';
import { esc } from '../../shared/format.js';
import { newEntry, scheduleUpdate, state } from '../../shared/state.js';

export function fieldHTML(type, e, f) {
  const id = `${type}-${e.id}-${f.k}`;
  const attrs = `id="${id}" data-entry="${type}" data-id="${e.id}" data-k="${f.k}"`;
  const v = e[f.k] ?? '';
  if (f.type === 'check') {
    return `<div class="field check-field"><input type="checkbox" ${attrs} ${v ? 'checked' : ''}><label for="${id}">${esc(f.label)}</label></div>`;
  }
  const control = f.type === 'textarea'
    ? `<textarea ${attrs} rows="${f.rows || 3}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`
    : `<input type="${f.type || 'text'}" ${attrs} value="${esc(v)}" placeholder="${esc(f.ph || '')}"${f.list ? ` list="${f.list}"` : ''}${f.k === 'to' && e.current ? ' disabled' : ''}>`;
  const span = f.span || f.type === 'textarea' ? ' span-2' : '';
  return `<div class="field${span}"><label for="${id}">${esc(f.label)}${f.req ? '<span class="req">*</span>' : ''}</label>${control}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</div>`;
}

export function renderEntries(type) {
  const sch = SCHEMAS[type];
  const list = state[type];
  const wrap = document.getElementById(`${type}-entries`);
  wrap.innerHTML = list.length ? list.map((e, i) => `
    <div class="entry-card">
      <span class="entry-num">${sch.label} ${i + 1}</span>
      <div class="entry-tools">
        <button type="button" class="icon-btn" data-action="moveEntry" data-args='["${type}",${e.id},-1]' aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="icon-btn" data-action="moveEntry" data-args='["${type}",${e.id},1]' aria-label="Move down" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="icon-btn danger" data-action="removeEntry" data-args='["${type}",${e.id}]' aria-label="Remove ${sch.label} ${i + 1}">×</button>
      </div>
      <div class="form-grid${sch.grid ? ' ' + sch.grid : ''}">${sch.fields.map(f => fieldHTML(type, e, f)).join('')}</div>
    </div>`).join('') : '<p class="empty-note">Nothing added yet.</p>';
}

export function addEntry(type) {
  state[type].push(newEntry(type));
  renderEntries(type);
  const wrap = document.getElementById(`${type}-entries`);
  const card = wrap.lastElementChild;
  if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); const first = card.querySelector('input,textarea'); first && first.focus({ preventScroll: true }); }
  scheduleUpdate();
}

export function removeEntry(type, id) {
  const e = state[type].find(x => x.id === id);
  const hasData = e && Object.entries(e).some(([k, v]) => k !== 'id' && v && v !== false);
  if (hasData && !confirm('Remove this entry?')) return;
  state[type] = state[type].filter(x => x.id !== id);
  renderEntries(type);
  scheduleUpdate();
}

export function moveEntry(type, id, dir) {
  const arr = state[type];
  const i = arr.findIndex(x => x.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  renderEntries(type);
  scheduleUpdate();
}
