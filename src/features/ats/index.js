import { extractKeywords, hasTerm } from './keywords.js';
import { analyze } from './score.js';
import { buildModel, renderText } from '../model/index.js';
import { esc, lines, tidy, wordCount } from '../../shared/format.js';
import { state } from '../../shared/state.js';

export function renderJD(resumeText) {
  const box = document.getElementById('jd-result');
  const jd = tidy(state.jd);
  if (wordCount(jd) < 25) {
    box.innerHTML = jd ? '<p class="hint">Paste the full job description, at least a few lines, for a meaningful match.</p>' : '';
    return;
  }
  const kws = extractKeywords(jd);
  if (!kws.length) { box.innerHTML = '<p class="hint">No clear keywords found in this text.</p>'; return; }
  const hit = kws.filter(k => hasTerm(resumeText, k));
  const miss = kws.filter(k => !hit.includes(k));
  const pct = Math.round(hit.length / kws.length * 100);
  const col = pct >= 70 ? 'var(--success)' : pct >= 45 ? 'var(--gold)' : 'var(--red)';
  const verdict = pct >= 70 ? 'Strong match' : pct >= 45 ? 'Moderate match. Close the gaps below.' : 'Weak match. Tailor your resume to this role.';
  box.innerHTML = `
    <div class="jd-score">${pct}% keyword match · ${verdict}</div>
    <div class="meter"><div style="width:${pct}%;background:${col}"></div></div>
    ${miss.length ? `<div class="kw-title">Missing (${miss.length}): tap to add to skills</div>
      <div class="kw-list">${miss.map(k => `<button type="button" class="kw miss" data-kw="${esc(k)}" title="Add to Technical Skills">+ ${esc(k)}</button>`).join('')}</div>
      <p class="hint" style="margin-top:8px">Add only what you can genuinely back up in an interview. It's better to weave keywords into your summary and bullets than to list them alone.</p>` : ''}
    ${hit.length ? `<div class="kw-title">Found (${hit.length})</div>
      <div class="kw-list">${hit.map(k => `<span class="kw hit">✓ ${esc(k)}</span>`).join('')}</div>` : ''}`;
}

export function refreshInsights() {
  const text = renderText(buildModel());
  const { score, checks } = analyze(text);
  const ring = document.getElementById('score-ring');
  ring.style.setProperty('--p', score);
  ring.style.setProperty('--c', score >= 80 ? 'var(--success)' : score >= 55 ? 'var(--gold)' : 'var(--red)');
  document.getElementById('score-num').textContent = score;
  document.getElementById('score-label').textContent = score >= 85 ? 'Interview-ready' : score >= 65 ? 'Good, with a few fixes left' : score >= 40 ? 'Getting there' : 'Needs work';
  const todo = checks.filter(c => !c.ok).length;
  document.getElementById('score-desc').textContent = todo ? `${todo} improvement${todo > 1 ? 's' : ''} suggested below.` : 'All checks passed. Now tailor it to each job ad.';
  const sorted = [...checks].sort((a, b) => a.ok - b.ok || b.w - a.w);
  document.getElementById('checks').innerHTML = sorted.map(c => `
    <li class="${c.ok ? 'ok' : 'bad'}"><span class="ic">${c.ok ? '✓' : '!'}</span>
      <span><span class="t">${esc(c.title)}</span>${c.ok ? '' : `<span class="tip">${esc(c.tip)}</span>`}</span></li>`).join('');
  renderJD(text);
}
