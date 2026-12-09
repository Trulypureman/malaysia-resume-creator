import { SECTION_TITLES } from '../../shared/config.js';
import { cleanUrl, fmtDate, fmtMonth, join, lines, range, tidy } from '../../shared/format.js';
import { state } from '../../shared/state.js';

export const BUILDERS = {
  summary: f => tidy(f.summary) ? [{ t: 'para', text: tidy(f.summary).replace(/\s*\n\s*/g, ' ') }] : [],
  skills: () => {
    const b = [];
    if (state.hard.length) b.push({ t: 'labeled', label: 'Technical Skills', text: state.hard.join(', ') });
    if (state.soft.length) b.push({ t: 'labeled', label: 'Soft Skills', text: state.soft.join(', ') });
    return b;
  },
  exp: () => state.exp.filter(e => tidy(e.position) || tidy(e.company)).map(e => ({
    t: 'entry',
    title: tidy(e.position) || 'Position',
    date: range(fmtMonth(e.from), e.current ? 'Present' : fmtMonth(e.to)),
    sub: join([e.company, e.location, /^full[\s-]?time$/i.test(tidy(e.type)) ? '' : e.type], ' | '),
    bullets: lines(e.bullets),
  })),
  proj: () => state.proj.filter(p => tidy(p.name)).map(p => ({
    t: 'entry', title: tidy(p.name), date: tidy(p.date), sub: join([p.role, cleanUrl(p.link)], ' | '), bullets: lines(p.bullets),
  })),
  edu: () => state.edu.filter(e => tidy(e.level) || tidy(e.institution) || tidy(e.field)).map(e => {
    const g = tidy(e.grade);
    return {
      t: 'entry',
      title: tidy(e.level) && tidy(e.field) ? `${tidy(e.level)} in ${tidy(e.field)}` : (tidy(e.level) || tidy(e.field)),
      date: range(e.from, e.to),
      sub: tidy(e.institution),
      meta: g ? (/[a-z]/i.test(g) ? g : `CGPA: ${g}`) : '',
      bullets: lines(e.notes),
    };
  }),
  cert: () => {
    const items = state.cert.filter(c => tidy(c.name)).map(c => join([c.name, c.issuer], ', ') + (tidy(c.year) ? ` (${tidy(c.year)})` : ''));
    return items.length ? [{ t: 'bullets', items }] : [];
  },
  lang: () => {
    const items = state.lang.filter(l => tidy(l.language)).map(l => {
      const d = join([l.level, l.proof], ', ');
      return tidy(l.language) + (d ? ` (${d})` : '');
    });
    return items.length ? [{ t: 'para', text: items.join('; ') }] : [];
  },
  awards: f => { const i = lines(f.awards); return i.length ? [{ t: 'bullets', items: i }] : []; },
  volunteer: f => { const i = lines(f.volunteer); return i.length ? [{ t: 'bullets', items: i }] : []; },
  additional: f => [
    ['Expected Salary', f.expectedSalary], ['Current Salary', f.currentSalary], ['Notice Period', f.notice],
    ['Relocation', f.relocate], ['Driving Licence', f.licence],
  ].filter(([, v]) => tidy(v)).map(([label, v]) => ({ t: 'labeled', label, text: tidy(v) })),
  ref: f => {
    const r = state.ref.filter(x => tidy(x.name)).map(x => ({
      t: 'entry', title: tidy(x.name), date: '', sub: join([x.position, x.company], ', '), meta: join([x.phone, x.email], ' | '), bullets: [],
    }));
    if (r.length) return r;
    return f.refOnRequest ? [{ t: 'para', text: 'Available upon request.' }] : [];
  },
};

export function buildModel() {
  const f = state.f;
  const particulars = f.showParticulars ? [
    tidy(f.nationality) && `Nationality: ${tidy(f.nationality)}`,
    tidy(f.nric) && `NRIC: ${tidy(f.nric)}`,
    tidy(f.dob) && `Date of Birth: ${fmtDate(f.dob)}`,
    tidy(f.gender) && `Gender: ${tidy(f.gender)}`,
    tidy(f.race) && `Race: ${tidy(f.race)}`,
    tidy(f.marital) && `Marital Status: ${tidy(f.marital)}`,
  ].filter(Boolean) : [];
  return {
    name: tidy(f.name) || 'Your Name',
    headline: tidy(f.headline),
    contacts: [f.location, f.phone, f.email, cleanUrl(f.linkedin), cleanUrl(f.website)].map(tidy).filter(Boolean),
    particulars,
    sections: state.order
      .map(k => ({ key: k, title: SECTION_TITLES[k], blocks: BUILDERS[k](f) }))
      .filter(s => s.blocks.length),
  };
}

// ── Renderer: plain text (for online forms & keyword matching) ──
export function renderText(m) {
  const out = [m.name.toUpperCase()];
  if (m.headline) out.push(m.headline);
  if (m.contacts.length) out.push(m.contacts.join(' | '));
  if (m.particulars.length) out.push(m.particulars.join(' | '));
  m.sections.forEach(s => {
    out.push('', s.title.toUpperCase());
    s.blocks.forEach(b => {
      if (b.t === 'para') out.push(b.text);
      else if (b.t === 'labeled') out.push(`${b.label}: ${b.text}`);
      else if (b.t === 'bullets') b.items.forEach(i => out.push(`- ${i}`));
      else if (b.t === 'entry') {
        out.push(join([b.title, b.date], ' | '));
        if (b.sub) out.push(b.sub);
        if (b.meta) out.push(b.meta);
        b.bullets.forEach(i => out.push(`- ${i}`));
        out.push('');
      }
    });
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
