import { lines, tidy, wordCount } from '../../shared/format.js';
import { state } from '../../shared/state.js';

export const WEAK_OPENERS = /^(responsible for|duties (include|included|were)|in charge of|handled|helped|assisted (with|in)|worked on|involved in|tasked with|my role)\b/i;

export function analyze(resumeText) {
  const f = state.f;
  const checks = [];
  const add = (ok, w, title, tip) => checks.push({ ok: !!ok, w, title, tip });

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(tidy(f.email));
  add(tidy(f.name) && emailOk && tidy(f.phone) && tidy(f.location), 14, 'Name, email, phone & location',
    !emailOk && tidy(f.email) ? 'Your email address looks invalid.' : 'Recruiters need all four. Use a professional email like name.surname@gmail.com.');
  add(tidy(f.headline), 6, 'Target job title', 'Use the exact title from the job ad. ATS ranks title matches highly.');

  const sw = wordCount(f.summary);
  add(sw >= 30 && sw <= 120, 10, `Summary length (${sw} words)`,
    sw < 30 ? 'Write 3–4 sentences (40–100 words): your role, years of experience, top skills and one proof point.' : 'Too long. Cut it to under 100 words.');

  const exps = state.exp.filter(e => tidy(e.position) || tidy(e.company));
  const projs = state.proj.filter(p => tidy(p.name));
  const incomplete = exps.filter(e => !tidy(e.position) || !tidy(e.company) || !tidy(e.from));
  add((exps.length || projs.length) && !incomplete.length, 14, 'Experience entries complete',
    incomplete.length ? `Add the job title, company and start date to: ${incomplete.map(e => tidy(e.position) || tidy(e.company)).join(', ')}.`
      : 'Add work experience or internships. Fresh graduates can add Projects instead.');

  const badDates = exps.filter(e => /^\d{4}-\d{2}$/.test(e.from) && /^\d{4}-\d{2}$/.test(e.to) && !e.current && e.to < e.from);
  const noEnd = exps.filter(e => tidy(e.from) && !e.current && !tidy(e.to));
  add(!badDates.length && !noEnd.length, 4, 'Dates are consistent',
    badDates.length ? `End date is before start date: ${badDates.map(e => tidy(e.position) || tidy(e.company)).join(', ')}.`
      : `Add an end date, or tick "I currently work here", for: ${noEnd.map(e => tidy(e.position) || tidy(e.company)).join(', ')}.`);

  const roles = exps.length ? exps : projs;
  const thin = roles.filter(e => lines(e.bullets).length < 2);
  add(roles.length && !thin.length, 10, 'At least 2 bullets per role',
    roles.length ? `Add achievement bullets under: ${thin.map(e => tidy(e.position) || tidy(e.name) || tidy(e.company)).join(', ')}.` : 'Add roles with bullet points.');

  const allBullets = [...exps, ...projs].flatMap(e => lines(e.bullets));
  const quant = allBullets.filter(b => /\d|%|\bRM\b/i.test(b)).length;
  const qr = allBullets.length ? quant / allBullets.length : 0;
  add(allBullets.length && qr >= 0.4, 10, `Quantified achievements (${Math.round(qr * 100)}%)`,
    'Put a number in at least 40% of bullets: %, RM, headcount, time saved or volume handled.');

  const weak = allBullets.filter(b => WEAK_OPENERS.test(b));
  add(allBullets.length && !weak.length, 6, 'Strong action verbs',
    weak.length ? `${weak.length} bullet(s) start with weak phrases like "Responsible for". Use Led, Built, Increased, Reduced or Launched.` : 'Start each bullet with an action verb.');

  const sk = state.hard.length + state.soft.length;
  add(state.hard.length >= 5 && sk >= 8, 10, `Skills (${state.hard.length} hard, ${state.soft.length} soft)`,
    'List 8–15 skills with at least 5 hard skills or tools, named the way the job ads name them.');

  add(state.edu.some(e => tidy(e.level) || tidy(e.institution)), 6, 'Education listed', 'Add your highest qualification.');
  add(tidy(f.linkedin), 4, 'LinkedIn profile', 'Malaysian recruiters check LinkedIn heavily, so add your custom profile URL.');

  const total = wordCount(resumeText);
  add(total >= 250 && total <= 900, 3, `Length (~${total} words)`,
    total < 250 ? 'This is thin. Expand your achievements and skills.' : "It's over ~2 pages, so trim older or less relevant detail.");

  const sensitive = f.showParticulars && (tidy(f.nric) || tidy(f.race) || tidy(f.marital) || tidy(f.dob));
  add(!sensitive, 3, 'Personal data minimised',
    "NRIC, race, DOB and marital status don't help you pass ATS and they increase fraud risk. Give them on the employer's form only when asked.");

  const max = checks.reduce((a, c) => a + c.w, 0);
  const got = checks.reduce((a, c) => a + (c.ok ? c.w : 0), 0);
  return { score: Math.round(got / max * 100), checks };
}
