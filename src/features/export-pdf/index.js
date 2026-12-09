import { buildModel } from '../model/index.js';
import { fileBase } from '../../shared/format.js';
import { load, state } from '../../shared/state.js';
import { showToast } from '../../shared/toast.js';

// ── PDF: real, selectable text via jsPDF (no screenshots) ──
export const PDF_THEMES = {
  classic: { head: 'times', body: 'times', accent: [13, 27, 42], rule: [201, 168, 76], center: true },
  modern: { head: 'helvetica', body: 'helvetica', accent: [15, 76, 129], rule: [15, 76, 129], center: false },
};

export let pdfDropped = false;

export function pdfSafe(s) {
  // Standard PDF fonts cover Latin-1 only. Map common punctuation; flag anything else.
  return String(s ?? '')
    .replace(/[‘’‚‛]/g, "'").replace(/[“”„]/g, '"')
    .replace(/[‐-―−]/g, '-').replace(/[•●▪·]/g, '-')
    .replace(/…/g, '...').replace(/[   \t]/g, ' ')
    .replace(/[^\x0A\x20-\x7E¡-ÿ]/g, () => { pdfDropped = true; return ''; })
    .replace(/ {2,}/g, ' ');
}

export function downloadPDF() {
  if (!window.jspdf) { showToast('PDF library failed to load. Check your connection and refresh.'); return; }
  const m = buildModel();
  const T = PDF_THEMES[state.template] || PDF_THEMES.classic;
  // Lay out at normal spacing; if only a few lines spill onto the last page, retry tighter (fonts unchanged).
  let out = layoutPDF(m, T, 1);
  for (const d of [0.93, 0.86]) {
    if (out.n < 2 || out.lastY > 0.3) break;
    const tighter = layoutPDF(m, T, d);
    if (tighter.n < out.n) { out = tighter; break; }
  }
  const { pdf, n } = out;
  pdf.save(fileBase(m.name) + '.pdf');
  showToast(pdfDropped
    ? '⚠ PDF saved, but non-Latin characters (e.g. Chinese or Tamil script) were removed. Use the Word export to keep them.'
    : `✓ PDF downloaded (${n} page${n > 1 ? 's' : ''}). The text is selectable and ATS-readable.`, pdfDropped ? 6500 : 3500);
}

export function layoutPDF(m, T, d) {
  pdfDropped = false;
  const pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
  const M = Math.round(48 * d), CW = W - 2 * M, BOTTOM = H - Math.round(50 * d);
  const INK = [33, 33, 33], SOFT = [85, 85, 85];
  const g = v => v * d; // scaled vertical gap
  let y = M;

  const lh = size => size * (1.3 - (1 - d) * 0.6);
  const setFont = (fam, style, size, col) => { pdf.setFont(fam, style); pdf.setFontSize(size); if (col) pdf.setTextColor(col[0], col[1], col[2]); };
  const ensure = h => { if (y + h > BOTTOM) { pdf.addPage(); y = M; } };

  function write(text, o = {}) {
    const size = o.size || 10;
    setFont(o.fam || T.body, o.style || 'normal', size, o.col || INK);
    const w = o.w || CW;
    pdf.splitTextToSize(pdfSafe(text), w).forEach(line => {
      ensure(lh(size));
      const x = o.align === 'center' ? M + w / 2 : M;
      pdf.text(line, x, y + size * 0.95, { align: o.align || 'left' });
      y += lh(size);
    });
    y += g(o.after || 0);
  }
  function bullet(text) {
    const size = 10, indent = 12;
    setFont(T.body, 'normal', size, INK);
    pdf.splitTextToSize(pdfSafe(text), CW - indent).forEach((line, i) => {
      ensure(lh(size));
      if (i === 0) { pdf.setFillColor(70, 70, 70); pdf.circle(M + 3.5, y + size * 0.6, 1.3, 'F'); }
      pdf.text(line, M + indent, y + size * 0.95);
      y += lh(size);
    });
    y += g(1);
  }
  function labeled(label, text) {
    const size = 10;
    setFont(T.body, 'bold', size, INK);
    const lab = pdfSafe(label) + ': ';
    const lw = pdf.getTextWidth(lab);
    setFont(T.body, 'normal', size);
    const words = pdfSafe(text).split(/\s+/).filter(Boolean);
    let first = '', i = 0;
    while (i < words.length) {
      const trial = first ? `${first} ${words[i]}` : words[i];
      if (first && pdf.getTextWidth(trial) > CW - lw) break;
      first = trial; i++;
    }
    ensure(lh(size));
    setFont(T.body, 'bold', size); pdf.text(lab, M, y + size * 0.95);
    setFont(T.body, 'normal', size); pdf.text(first, M + lw, y + size * 0.95);
    y += lh(size);
    const rest = words.slice(i).join(' ');
    if (rest) pdf.splitTextToSize(rest, CW).forEach(l => { ensure(lh(size)); pdf.text(l, M, y + size * 0.95); y += lh(size); });
    y += g(2);
  }
  function entry(b) {
    ensure(lh(10.5) + (b.sub ? lh(10) : 0) + (b.bullets.length ? lh(10) : 0) + 4);
    y += g(4);
    setFont(T.body, 'normal', 9.5);
    const date = pdfSafe(b.date);
    const dw = date ? pdf.getTextWidth(date) + 14 : 0;
    setFont(T.body, 'bold', 10.5);
    pdf.splitTextToSize(pdfSafe(b.title), CW - dw).forEach((line, i) => {
      ensure(lh(10.5));
      setFont(T.body, 'bold', 10.5, [20, 20, 20]);
      pdf.text(line, M, y + 10);
      if (i === 0 && date) { setFont(T.body, 'normal', 9.5, SOFT); pdf.text(date, W - M, y + 10, { align: 'right' }); }
      y += lh(10.5);
    });
    if (b.sub) write(b.sub, { style: 'italic', col: [68, 68, 68] });
    if (b.meta) write(b.meta, { size: 9.5, col: SOFT });
    b.bullets.forEach(bullet);
    y += g(2);
  }

  // Header
  const align = T.center ? 'center' : 'left';
  write(m.name, { fam: T.head, style: 'bold', size: 22, col: T.accent, align, after: 1 });
  if (m.headline) write(m.headline, { size: 11.5, col: SOFT, align, after: 2 });
  if (m.contacts.length) write(m.contacts.join('  |  '), { size: 9.5, col: [60, 60, 60], align });
  if (m.particulars.length) write(m.particulars.join('  |  '), { size: 8.5, col: [110, 110, 110], align });
  y += g(4);
  pdf.setDrawColor(...T.rule); pdf.setLineWidth(1.4); pdf.line(M, y, W - M, y);
  y += g(4);

  // Sections
  m.sections.forEach(s => {
    ensure(g(10) + lh(11) + g(6) + lh(10) * 2); // keep heading with its first lines
    y += g(10);
    write(s.title.toUpperCase(), { fam: T.head, style: 'bold', size: 11, col: T.accent });
    pdf.setDrawColor(...T.rule); pdf.setLineWidth(0.6); pdf.line(M, y, W - M, y);
    y += g(5);
    s.blocks.forEach(b => {
      if (b.t === 'para') write(b.text, { after: 2 });
      else if (b.t === 'labeled') labeled(b.label, b.text);
      else if (b.t === 'bullets') b.items.forEach(bullet);
      else if (b.t === 'entry') entry(b);
    });
  });

  const lastY = (y - M) / (BOTTOM - M);
  // Page numbers (only when multi-page)
  const n = pdf.getNumberOfPages();
  if (n > 1) {
    for (let p = 1; p <= n; p++) {
      pdf.setPage(p);
      setFont(T.body, 'normal', 8, [140, 140, 140]);
      pdf.text(`${pdfSafe(m.name)} - Page ${p} of ${n}`, W / 2, H - 26, { align: 'center' });
    }
  }

  pdf.setProperties({
    title: `${pdfSafe(m.name)} - Resume`, subject: pdfSafe(m.headline || 'Resume'), author: pdfSafe(m.name),
    keywords: pdfSafe([...state.hard, ...state.soft].join(', ')), creator: 'Malaysia Resume Creator',
  });
  return { pdf, n, lastY };
}
