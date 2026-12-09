import { buildModel } from '../model/index.js';
import { downloadBlob } from '../../shared/download.js';
import { fileBase } from '../../shared/format.js';
import { load, state } from '../../shared/state.js';
import { showToast } from '../../shared/toast.js';

// ── DOCX: native Word paragraphs, headings, bullets & right-aligned dates ──
export async function downloadDocx() {
  if (!window.docx) { showToast('Word library failed to load. Check your connection and refresh.'); return; }
  const { Document, Packer, Paragraph, TextRun, Tab, AlignmentType, BorderStyle, TabStopType, HeadingLevel, LevelFormat } = window.docx;
  const m = buildModel();
  const T = state.template === 'modern'
    ? { head: 'Arial', body: 'Arial', accent: '0F4C81', rule: '0F4C81', center: false }
    : { head: 'Georgia', body: 'Calibri', accent: '0D1B2A', rule: 'C9A84C', center: true };
  const PAGE_W = 11906, MARGIN = 1000, TAB_RIGHT = PAGE_W - 2 * MARGIN;
  const align = T.center ? AlignmentType.CENTER : AlignmentType.LEFT;

  const run = (text, o = {}) => new TextRun({ text, font: o.font || T.body, size: o.size || 20, bold: !!o.bold, italics: !!o.italics, color: o.color || '222222' });
  const para = (children, o = {}) => new Paragraph({
    children, alignment: o.align, heading: o.heading, keepNext: !!o.keepNext, border: o.border, tabStops: o.tabs,
    numbering: o.bullet ? { reference: 'resume-bullets', level: 0 } : undefined,
    spacing: { before: o.before || 0, after: o.after ?? 40 },
  });
  const bulletP = text => para([run(text)], { bullet: true, after: 30 });

  const kids = [];
  kids.push(para([run(m.name, { font: T.head, size: 44, bold: true, color: T.accent })], { align, after: 40 }));
  if (m.headline) kids.push(para([run(m.headline, { size: 23, color: '555555' })], { align, after: 40 }));
  if (m.contacts.length) kids.push(para([run(m.contacts.join('  |  '), { size: 19, color: '444444' })], { align, after: 30 }));
  if (m.particulars.length) kids.push(para([run(m.particulars.join('  |  '), { size: 17, color: '777777' })], { align, after: 30 }));
  kids.push(para([], { border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: T.rule, space: 1 } }, after: 60 }));

  m.sections.forEach(s => {
    kids.push(para([run(s.title.toUpperCase(), { font: T.head, size: 22, bold: true, color: T.accent })], {
      heading: HeadingLevel.HEADING_2, keepNext: true, before: 200, after: 80,
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: T.rule, space: 2 } },
    }));
    s.blocks.forEach(b => {
      if (b.t === 'para') kids.push(para([run(b.text)], { after: 60 }));
      else if (b.t === 'labeled') kids.push(para([run(`${b.label}: `, { bold: true }), run(b.text)], { after: 40 }));
      else if (b.t === 'bullets') b.items.forEach(i => kids.push(bulletP(i)));
      else if (b.t === 'entry') {
        const head = [run(b.title, { bold: true, size: 21, color: '111111' })];
        if (b.date) head.push(new TextRun({ children: [new Tab(), b.date], font: T.body, size: 19, color: '555555' }));
        kids.push(para(head, { tabs: [{ type: TabStopType.RIGHT, position: TAB_RIGHT }], before: 100, after: 10, keepNext: true }));
        if (b.sub) kids.push(para([run(b.sub, { italics: true, color: '444444' })], { after: 20, keepNext: b.bullets.length > 0 }));
        if (b.meta) kids.push(para([run(b.meta, { size: 19, color: '666666' })], { after: 20 }));
        b.bullets.forEach(i => kids.push(bulletP(i)));
      }
    });
  });

  const doc = new Document({
    creator: 'Malaysia Resume Creator',
    title: `${m.name} - Resume`,
    subject: m.headline || 'Resume',
    keywords: [...state.hard, ...state.soft].join(', '),
    styles: { default: { document: { run: { font: T.body, size: 20 } } } },
    numbering: { config: [{
      reference: 'resume-bullets',
      levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 360, hanging: 240 } } } }],
    }] },
    sections: [{
      properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 850, bottom: 850, left: MARGIN, right: MARGIN } } },
      children: kids,
    }],
  });

  try {
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, fileBase(m.name) + '.docx');
    showToast('✓ Word file downloaded. To use Google Docs, upload it to Drive and choose Open with Google Docs.', 4500);
  } catch (err) {
    console.error(err);
    showToast('Word export failed. Please try again.');
  }
}
