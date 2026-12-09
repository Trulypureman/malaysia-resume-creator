import { buildModel, renderText } from '../model/index.js';
import { downloadBlob } from '../../shared/download.js';
import { esc, fileBase } from '../../shared/format.js';
import { state } from '../../shared/state.js';
import { showToast } from '../../shared/toast.js';

// ── Renderer: HTML preview ──
export function blockHTML(b) {
  const ul = items => items.length ? `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
  switch (b.t) {
    case 'para': return `<p>${esc(b.text)}</p>`;
    case 'labeled': return `<p><strong>${esc(b.label)}:</strong> ${esc(b.text)}</p>`;
    case 'bullets': return ul(b.items);
    case 'entry': return `<div class="rv-entry">
        <div class="rv-row"><strong>${esc(b.title)}</strong>${b.date ? `<span>${esc(b.date)}</span>` : ''}</div>
        ${b.sub ? `<div class="rv-sub">${esc(b.sub)}</div>` : ''}
        ${b.meta ? `<div class="rv-meta">${esc(b.meta)}</div>` : ''}
        ${ul(b.bullets)}</div>`;
  }
  return '';
}

export function renderHTML(m) {
  const sep = ' <span class="sep">|</span> ';
  let h = `<div class="rv rv-${state.template}"><div class="rv-head"><div class="rv-name">${esc(m.name)}</div>`;
  if (m.headline) h += `<div class="rv-headline">${esc(m.headline)}</div>`;
  if (m.contacts.length) h += `<div class="rv-contact">${m.contacts.map(esc).join(sep)}</div>`;
  if (m.particulars.length) h += `<div class="rv-part">${m.particulars.map(esc).join(sep)}</div>`;
  h += '</div>';
  m.sections.forEach(s => { h += `<section class="rv-sec"><h2>${esc(s.title)}</h2>${s.blocks.map(blockHTML).join('')}</section>`; });
  return h + '</div>';
}

export let lastFocus = null;

export function previewResume() {
  lastFocus = document.activeElement;
  document.getElementById('resume-preview').innerHTML = renderHTML(buildModel());
  document.getElementById('modal').classList.add('open');
  document.querySelector('.modal-close').focus();
}

export function closeModal() {
  document.getElementById('modal').classList.remove('open');
  lastFocus && lastFocus.focus && lastFocus.focus();
}

export async function copyText() {
  const text = renderText(buildModel());
  try {
    await navigator.clipboard.writeText(text);
    showToast('✓ Plain-text resume copied. Paste it into online application forms.');
  } catch (e) {
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), fileBase(buildModel().name) + '.txt');
    showToast('Clipboard blocked, so the resume was downloaded as a .txt file instead.');
  }
}
