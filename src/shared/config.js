import { lines } from './format.js';

export const STORE_KEY = 'mrc.v3';

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export const ORDERS = {
  experienced: ['summary','skills','exp','proj','edu','cert','lang','awards','volunteer','additional','ref'],
  fresh:       ['summary','edu','skills','proj','exp','cert','awards','volunteer','lang','additional','ref'],
};

// Standard headings — ATS parsers map these reliably.
export const SECTION_TITLES = {
  summary: 'Professional Summary', skills: 'Skills', exp: 'Work Experience', proj: 'Projects',
  edu: 'Education', cert: 'Certifications', lang: 'Languages', awards: 'Awards & Achievements',
  volunteer: 'Leadership & Activities', additional: 'Additional Information', ref: 'References',
};

export const BULLET_PH = 'Increased online sales 32% (RM 480K) in 12 months by restructuring Shopee & Lazada campaigns\nLed a team of 4 to launch 3 product lines on schedule and 8% under budget\nAutomated weekly reporting in Excel Power Query, saving 6 hours per week';

export const SCHEMAS = {
  exp: { label: 'Experience', fields: [
    { k: 'position', label: 'Job Title', req: 1, ph: 'e.g. Marketing Executive' },
    { k: 'company', label: 'Company', req: 1, ph: 'e.g. Maju Retail Sdn Bhd' },
    { k: 'location', label: 'Location', ph: 'e.g. Petaling Jaya, Selangor' },
    { k: 'type', label: 'Employment Type', list: 'dl-emptype', ph: 'Full-time' },
    { k: 'from', label: 'Start', type: 'month', req: 1 },
    { k: 'to', label: 'End', type: 'month' },
    { k: 'current', label: 'I currently work here', type: 'check' },
    { k: 'bullets', label: 'Achievements (one per line)', type: 'textarea', rows: 5, ph: BULLET_PH,
      hint: 'Write 3–6 bullets for recent roles and 1–3 for older ones. Start each with a verb such as Led, Built, Increased, Reduced or Launched.' },
  ]},
  proj: { label: 'Project', fields: [
    { k: 'name', label: 'Project Name', req: 1, ph: 'e.g. Inventory Forecasting Dashboard (FYP)' },
    { k: 'role', label: 'Your Role / Tech Used', ph: 'e.g. Developer — Python, Power BI' },
    { k: 'link', label: 'Link', ph: 'e.g. github.com/you/project' },
    { k: 'date', label: 'Date', ph: 'e.g. Mar – Jul 2025' },
    { k: 'bullets', label: 'What you did & the result (one per line)', type: 'textarea', rows: 3,
      ph: 'Built a demand forecast model that cut stock-outs 18% in a 3-month pilot at a Kedah retailer' },
  ]},
  edu: { label: 'Education', fields: [
    { k: 'level', label: 'Qualification', req: 1, list: 'dl-edu', ph: "e.g. Bachelor's Degree" },
    { k: 'field', label: 'Field of Study', ph: 'e.g. Accounting (Hons)' },
    { k: 'institution', label: 'Institution', req: 1, span: 1, ph: 'e.g. Universiti Teknologi MARA (UiTM), Shah Alam' },
    { k: 'from', label: 'Start Year', ph: 'e.g. 2019' },
    { k: 'to', label: 'End / Expected', ph: 'e.g. 2023 or Expected Jun 2026' },
    { k: 'grade', label: 'CGPA / Result', ph: 'e.g. 3.65 / 4.00 · First Class · 8A 1B' },
    { k: 'notes', label: 'Highlights (optional, one per line)', type: 'textarea', rows: 2,
      ph: "Dean's List (5 semesters)\nFinal Year Project: Credit-risk scoring model in Python" },
  ]},
  cert: { label: 'Cert', grid: 'three', fields: [
    { k: 'name', label: 'Certification', ph: 'e.g. Google Data Analytics Professional Certificate' },
    { k: 'issuer', label: 'Issuer', ph: 'e.g. Google / Coursera, ACCA, CIDB, HRD Corp' },
    { k: 'year', label: 'Year', ph: 'e.g. 2025' },
  ]},
  lang: { label: 'Language', grid: 'three', fields: [
    { k: 'language', label: 'Language', list: 'dl-lang', ph: 'e.g. Bahasa Malaysia' },
    { k: 'level', label: 'Proficiency', list: 'dl-langlevel', ph: 'e.g. Fluent' },
    { k: 'proof', label: 'Proof (optional)', ph: 'e.g. MUET Band 5, IELTS 7.0, HSK 4' },
  ]},
  ref: { label: 'Reference', fields: [
    { k: 'name', label: 'Full Name', ph: 'e.g. Encik Razif bin Othman' },
    { k: 'position', label: 'Position', ph: 'e.g. Finance Manager' },
    { k: 'company', label: 'Company', ph: 'e.g. ABC Sdn Bhd' },
    { k: 'phone', label: 'Phone', ph: 'e.g. +60 12-000 0000' },
    { k: 'email', label: 'Email', span: 1, ph: 'e.g. razif@company.com' },
  ]},
};

export const ENTRY_TYPES = Object.keys(SCHEMAS);
