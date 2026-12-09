import { applyOrder } from '../templates/index.js';
import { esc } from '../../shared/format.js';
import { scheduleUpdate, state } from '../../shared/state.js';
import { showToast } from '../../shared/toast.js';

export const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  summary: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  skills: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  exp: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  proj: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  edu: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  cert: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  awards: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
  volunteer: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  additional: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  ref: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><circle cx="12" cy="10" r="2.5"/><path d="M8.5 16.5a3.5 3.5 0 0 1 7 0"/>',
};

export const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ''}</svg>`;

export function decorateSections() {
  document.querySelectorAll('.form-section').forEach(sec => {
    const key = sec.dataset.section;
    const body = document.createElement('div');
    body.className = 'section-body';
    body.id = `${sec.id}-body`;
    while (sec.firstChild) body.appendChild(sec.firstChild);
    const open = sec.dataset.open === '1';
    if (open) body.classList.add('open');
    const header = document.createElement('div');
    header.className = 'section-header';
    header.setAttribute('role', 'button');
    header.setAttribute('tabindex', '0');
    header.setAttribute('aria-controls', body.id);
    header.setAttribute('aria-expanded', open ? 'true' : 'false');
    header.innerHTML = `
      ${key ? '<span class="drag-handle" title="Drag to reorder" aria-hidden="true">⠿⠿</span>' : ''}
      <div class="section-icon" aria-hidden="true">${icon(sec.dataset.icon)}</div>
      <div class="section-title-wrap">
        <div class="section-title">${sec.dataset.title}</div>
        <div class="section-sub">${sec.dataset.sub || ''}</div>
      </div>
      <span class="badge badge-${sec.dataset.badge}">${sec.dataset.badge === 'core' ? 'Core' : 'Optional'}</span>
      ${key ? `<span class="sec-move">
        <button type="button" class="icon-btn" data-move="-1" aria-label="Move ${esc(sec.dataset.title)} section up">↑</button>
        <button type="button" class="icon-btn" data-move="1" aria-label="Move ${esc(sec.dataset.title)} section down">↓</button>
      </span>` : ''}
      <span class="chevron" aria-hidden="true">▾</span>`;
    sec.append(header, body);
    header.addEventListener('click', e => {
      const mv = e.target.closest('[data-move]');
      if (mv) { e.stopPropagation(); moveSection(key, +mv.dataset.move); return; }
      if (e.target.closest('.drag-handle')) return;
      toggleSection(header);
    });
    header.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === header) { e.preventDefault(); toggleSection(header); }
    });
  });
}

export function toggleSection(header, force) {
  const body = header.nextElementSibling;
  const open = force ?? !body.classList.contains('open');
  body.classList.toggle('open', open);
  header.setAttribute('aria-expanded', open ? 'true' : 'false');
}

export function moveSection(key, dir) {
  const i = state.order.indexOf(key), j = i + dir;
  if (i < 0 || j < 0 || j >= state.order.length) return;
  [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
  state.preset = 'custom';
  applyOrder();
  document.querySelector(`#sec-${key} [data-move="${dir}"]`)?.focus();
  scheduleUpdate();
}

export function initDrag() {
  const wrap = document.getElementById('sortable');
  let src = null;
  // Only arm dragging from the handle, so text inside inputs stays selectable.
  wrap.addEventListener('pointerdown', e => {
    const h = e.target.closest('.drag-handle');
    if (h) h.closest('.form-section').draggable = true;
  });
  document.addEventListener('pointerup', () => {
    if (!src) wrap.querySelectorAll('.form-section[draggable="true"]').forEach(s => { s.draggable = false; });
  });
  wrap.addEventListener('dragstart', e => {
    const sec = e.target.closest && e.target.closest('.form-section');
    if (!sec || !sec.draggable) return;
    src = sec;
    sec.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', sec.dataset.section);
  });
  wrap.addEventListener('dragover', e => {
    if (!src) return;
    e.preventDefault();
    const t = e.target.closest('.form-section');
    wrap.querySelectorAll('.drag-over').forEach(x => { if (x !== t) x.classList.remove('drag-over'); });
    if (t && t !== src) t.classList.add('drag-over');
  });
  wrap.addEventListener('drop', e => {
    if (!src) return;
    e.preventDefault();
    const t = e.target.closest('.form-section');
    if (t && t !== src) {
      const r = t.getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) wrap.insertBefore(src, t); else t.after(src);
      state.order = [...wrap.children].map(x => x.dataset.section);
      state.preset = 'custom';
      document.getElementById('order-preset').value = 'custom';
      scheduleUpdate();
      showToast('Section order updated');
    }
  });
  wrap.addEventListener('dragend', () => {
    if (src) { src.classList.remove('dragging'); src.draggable = false; }
    wrap.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over'));
    src = null;
  });
}
