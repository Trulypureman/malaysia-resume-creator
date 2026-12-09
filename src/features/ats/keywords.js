import { join } from '../../shared/format.js';
import { state } from '../../shared/state.js';

export const STOP = new Set(`a an and are as at be been being but by can could did do does for from had has have having he her his i if in into is it its may me more most must my no not of on or our out over own per shall she should so some such than that the their them then there these they this those to too under up us was we were what when where which while who whom why will with would you your yours
about above across after again against all also am any applicant applicants apply based best candidate candidates company degree demonstrated description duties environment etc excellent experience experienced familiarity familiar good great highly ideal including job join knowledge least looking minimum new opportunity plus position preferred proven qualification qualifications related relevant required requirement requirements responsibilities responsible role skills skill strong successful team understanding using well work working years year able ability within other others both each ensure ensuring various provide providing support supporting assist assisting maintain perform performing manage managing handle handling key level levels high day days time full part must-have nice-to-have e.g i.e via etc. like make makes made get across around through upon based-on per new us our we'll you'll you're we're it's they're
dan yang untuk dengan di ke dalam atau ini itu akan adalah kepada boleh serta pada oleh juga tidak bagi daripada sebagai mana mampu sekurang-kurangnya pengalaman calon jawatan tahun
malaysia kuala lumpur selangor penang johor sdn bhd berhad benefits benefit salary allowance allowances bonus insurance medical leave epf socso perkeso office hours monday friday`.split(/\s+/));

// Common tools/skills that are meaningful even when mentioned once.
export const KNOWN = new Set(`excel word powerpoint outlook sql python java javascript typescript react angular vue node.js php laravel c# c++ .net aws azure gcp docker kubernetes git linux tableau powerbi power-bi looker sap oracle salesforce hubspot autocad revit solidworks matlab figma photoshop illustrator canva premiere seo sem sst gst mfrs ifrs acca cima cpa mia lhdn audit payroll budgeting forecasting reconciliation procurement logistics inventory crm erp kpi okr agile scrum jira lean six-sigma iso gmp haccp osha dosh cidb plc scada etl api rest graphql mongodb postgresql mysql firebase flutter kotlin swift android ios ux ui copywriting mandarin cantonese tamil arabic japanese shopee lazada tiktok meta google-ads ga4 analytics negotiation leadership stakeholder`.split(/\s+/));

export function tokenize(text) {
  return (text.toLowerCase().match(/[a-z][a-z0-9+#./&-]*[a-z0-9+#]|[a-z]/g) || []).map(t => t.replace(/\.+$/, ''));
}

export function extractKeywords(jd) {
  const toks = tokenize(jd);
  const uni = new Map(), bi = new Map();
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.length < 2 || STOP.has(t)) continue;
    uni.set(t, (uni.get(t) || 0) + 1);
    const n = toks[i + 1];
    if (n && n.length > 1 && !STOP.has(n)) bi.set(`${t} ${n}`, (bi.get(`${t} ${n}`) || 0) + 1);
  }
  const scores = new Map();
  const bump = (k, s) => scores.set(k, Math.max(scores.get(k) || 0, s));
  bi.forEach((c, k) => { if (c >= 2) bump(k, c * 2.2); });
  uni.forEach((c, k) => { if (c >= 2 || KNOWN.has(k)) bump(k, c + (KNOWN.has(k) ? 2 : 0)); });
  // Acronyms & CamelCase product names (SQL, SAP, HubSpot, PowerPoint) are strong signals even once.
  (jd.match(/\b(?:[A-Z]{2,6}\d?|[A-Z][a-z]+[A-Z][A-Za-z]+)\b/g) || []).forEach(w => {
    const k = w.toLowerCase();
    if (!STOP.has(k)) bump(k, (uni.get(k) || 1) + 1.5);
  });
  // The user's own skills that appear in the JD.
  [...state.hard, ...state.soft].forEach(s => { if (hasTerm(jd, s)) bump(s.toLowerCase(), 3); });
  // Drop unigrams that only appear inside a selected bigram.
  const keys = [...scores.keys()];
  keys.forEach(k => {
    if (k.includes(' ')) return;
    const parent = keys.find(b => b.includes(' ') && b.split(' ').includes(k));
    if (parent && (uni.get(k) || 0) <= (bi.get(parent) || 0)) scores.delete(k);
  });
  return [...scores.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k]) => k);
}

export function hasTerm(text, term) {
  const t = term.toLowerCase().trim();
  if (!t) return false;
  const variants = new Set([t]);
  if (t.endsWith('s') && t.length > 3) variants.add(t.slice(0, -1));
  const hay = text.toLowerCase();
  return [...variants].some(v => {
    const e = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[\\s-]+');
    return new RegExp(`(^|[^a-z0-9+#])${e}(s|es)?(?=$|[^a-z0-9+#])`, 'i').test(hay);
  });
}
