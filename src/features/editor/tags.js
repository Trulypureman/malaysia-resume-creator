import { esc } from '../../shared/format.js';
import { scheduleUpdate, state } from '../../shared/state.js';

// ── Skill tags ──
export function addTag(kind, raw) {
  const input = document.getElementById(`${kind}-input`);
  const text = raw ?? input.value;
  let added = 0;
  text.split(/[,;\n]/).map(s => s.trim()).filter(Boolean).forEach(s => {
    if (!state[kind].some(x => x.toLowerCase() === s.toLowerCase())) { state[kind].push(s); added++; }
  });
  if (raw === undefined) input.value = '';
  renderTags(kind);
  scheduleUpdate();
  return added;
}

export function tagKey(e, kind) {
  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(kind); }
  else if (e.key === 'Backspace' && !e.target.value && state[kind].length) { state[kind].pop(); renderTags(kind); scheduleUpdate(); }
}

export function removeTag(kind, i) { state[kind].splice(i, 1); renderTags(kind); scheduleUpdate(); }

export function renderTags(kind) {
  document.getElementById(`${kind}-tags`).innerHTML = state[kind].map((t, i) =>
    `<span class="tag">${esc(t)}<button type="button" data-action="removeTag" data-args='["${kind}",${i}]' aria-label="Remove ${esc(t)}">×</button></span>`).join('');
}
