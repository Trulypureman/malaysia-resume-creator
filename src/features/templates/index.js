import { ORDERS } from '../../shared/config.js';
import { scheduleUpdate, state } from '../../shared/state.js';
import { showToast } from '../../shared/toast.js';

// ── Templates, section order, presets ──
export function setTemplate(tpl) {
  state.template = tpl;
  document.querySelectorAll('.tpl-btn').forEach(b => b.classList.toggle('active', b.dataset.tpl === tpl));
  scheduleUpdate();
}

export function applyOrder() {
  const wrap = document.getElementById('sortable');
  state.order.forEach(k => { const el = document.getElementById(`sec-${k}`); el && wrap.appendChild(el); });
  document.getElementById('order-preset').value = state.preset || 'custom';
}

export function applyPreset(p) {
  state.preset = p;
  if (ORDERS[p]) { state.order = [...ORDERS[p]]; applyOrder(); showToast(p === 'fresh' ? 'Fresh-graduate order: Education and Projects first' : 'Experienced order: Work Experience first'); }
  scheduleUpdate();
}
