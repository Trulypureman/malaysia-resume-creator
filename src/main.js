// Entry point: wires page events to feature modules, then starts the app.
import { addEntry, decorateSections, hydrate, initDrag, moveEntry, onFieldInput, removeEntry,
  addTag, removeTag, tagKey } from './features/editor/index.js';
import { setTemplate, applyPreset } from './features/templates/index.js';
import { previewResume, closeModal, copyText } from './features/preview/index.js';
import { downloadPDF } from './features/export-pdf/index.js';
import { downloadDocx } from './features/export-docx/index.js';
import { heroSample, loadSample, exportBackup, importBackup, clearAll } from './features/backup/index.js';
import { load, state, storageOk } from './shared/state.js';
import { showToast } from './shared/toast.js';

// Buttons say what they do with data-action="name" and optional data-args='[...]'.
const actions = {
  heroSample, loadSample, exportBackup, clearAll,
  openRestore: () => document.getElementById('restore-file').click(),
  setTemplate, addEntry, moveEntry, removeEntry, addTag, removeTag,
  previewResume, closeModal, copyText, downloadPDF, downloadDocx,
};
const changes = { applyPreset: el => applyPreset(el.value), importBackup: el => importBackup(el) };
const args = el => JSON.parse(el.dataset.args || '[]');

document.addEventListener('click', e => {
  const el = e.target.closest?.('[data-action]');
  if (el) actions[el.dataset.action](...args(el));
});
document.addEventListener('change', e => {
  const el = e.target.closest?.('[data-change]');
  if (el) changes[el.dataset.change](el);
});
document.addEventListener('keydown', e => {
  const el = e.target.closest?.('[data-keydown="tagKey"]');
  if (el) tagKey(e, ...args(el));
});

document.addEventListener('input', onFieldInput);
document.addEventListener('change', onFieldInput);
document.getElementById('jd-result').addEventListener('click', e => {
  const b = e.target.closest('[data-kw]');
  if (!b) return;
  const raw = b.dataset.kw;
  const src = new RegExp(raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[\\s-]+'), 'i').exec(state.jd);
  const found = src ? src[0].replace(/\s+/g, ' ') : '';
  const kw = /[A-Z]/.test(found) ? found : raw.replace(/\b[a-z]/g, c => c.toUpperCase());
  if (addTag('hard', kw)) showToast(`Added "${kw}" to Technical Skills`);
});
document.getElementById('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('modal').classList.contains('open')) closeModal(); });

decorateSections();
initDrag();
load();
hydrate();
if (!storageOk) document.getElementById('save-status').textContent = 'Auto-save unavailable — use Backup';
