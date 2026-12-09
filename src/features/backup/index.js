import { hydrate } from '../editor/index.js';
import { ORDERS, STORE_KEY } from '../../shared/config.js';
import { downloadBlob } from '../../shared/download.js';
import { fileBase, tidy } from '../../shared/format.js';
import { blankState, load, newEntry, normalise, save, setState, state } from '../../shared/state.js';
import { showToast } from '../../shared/toast.js';

export function heroSample() {
  loadSample();
  document.getElementById('builder').scrollIntoView({ behavior: 'smooth' });
}

export function hasContent() {
  const f = state.f;
  return !!(tidy(f.name) || tidy(f.summary) || state.hard.length || state.exp.some(e => tidy(e.position) || tidy(e.company)));
}

export function loadSample() {
  if (hasContent() && !confirm('Replace your current details with the sample resume? Make a Backup first if you want to keep them.')) return;
  const E = (type, o) => Object.assign(newEntry(type), o);
  setState(normalise({
    template: state.template, preset: 'experienced', order: [...ORDERS.experienced],
    f: {
      name: 'Nurul Aisyah binti Rahman', headline: 'Digital Marketing Executive',
      email: 'nurul.aisyah@example.com', phone: '+60 12-345 6789', location: 'Petaling Jaya, Selangor',
      linkedin: 'linkedin.com/in/nurulaisyah-example', nationality: 'Malaysian', showParticulars: false,
      summary: 'Digital Marketing Executive with 4 years of experience growing e-commerce and retail brands in Malaysia. Skilled in Google Ads, Meta Ads, SEO and marketplace marketing on Shopee and Lazada. Grew online revenue 32% (RM 480K) in 12 months at Maju Retail by rebuilding the paid-media funnel. Google Ads certified and fluent in Bahasa Malaysia, English and conversational Mandarin.',
      awards: 'Employee of the Quarter, Maju Retail Sdn Bhd (Q2 2024)\nDean\'s List, Universiti Teknologi MARA (4 semesters)',
      volunteer: 'Digital Volunteer, MYCommunity Food Bank (2023 – Present): run social channels with 12K followers\nVice President, UiTM Marketing Society (2019 – 2020)',
      expectedSalary: 'RM 5,500 – RM 6,500 (negotiable)', notice: '1 month', licence: 'Class D licence, own transport',
    },
    hard: ['Google Ads', 'Meta Ads Manager', 'Search Engine Optimisation (SEO)', 'Google Analytics 4', 'Shopee & Lazada Seller Centre', 'HubSpot CRM', 'Microsoft Excel', 'Canva', 'Content Marketing'],
    soft: ['Stakeholder Management', 'Data-Driven Decision Making', 'Cross-Functional Collaboration'],
    exp: [
      E('exp', { position: 'Digital Marketing Executive', company: 'Maju Retail Sdn Bhd', location: 'Petaling Jaya, Selangor', type: 'Full-time', from: '2023-03', current: true,
        bullets: 'Grew online revenue 32% (RM 480K) in 12 months by restructuring Google Ads and Meta Ads campaigns around margin, not clicks\nCut cost-per-acquisition 27% through weekly A/B testing of creatives and landing pages\nLaunched the Shopee and Lazada flagship stores, reaching RM 95K monthly GMV within 6 months\nBuilt a GA4 and Looker Studio dashboard now used by 3 departments for weekly sales reviews' }),
      E('exp', { position: 'Marketing Executive', company: 'Kreatif Media Agency', location: 'Kuala Lumpur', type: 'Full-time', from: '2021-07', to: '2023-02',
        bullets: 'Managed social media and paid campaigns for 6 clients with combined monthly ad spend of RM 60K\nIncreased organic traffic 140% for a property client by leading an SEO content plan of 40 articles\nPresented monthly performance reports to client stakeholders, with 100% client retention over 18 months' }),
    ],
    edu: [E('edu', { level: "Bachelor's Degree", field: 'Business Administration (Hons) Marketing', institution: 'Universiti Teknologi MARA (UiTM), Shah Alam', from: '2017', to: '2021', grade: '3.62 / 4.00' })],
    cert: [
      E('cert', { name: 'Google Ads Search Certification', issuer: 'Google', year: '2025' }),
      E('cert', { name: 'HubSpot Inbound Marketing Certification', issuer: 'HubSpot Academy', year: '2024' }),
    ],
    lang: [
      E('lang', { language: 'Bahasa Malaysia', level: 'Native' }),
      E('lang', { language: 'English', level: 'Fluent', proof: 'MUET Band 5' }),
      E('lang', { language: 'Mandarin', level: 'Basic' }),
    ],
    jd: state.jd,
  }));
  hydrate(); save();
  showToast('Sample loaded. Look at the score, then preview or export it.');
}

export function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  downloadBlob(blob, fileBase(state.f.name || 'My') + '_backup.json');
  showToast('Backup saved. Use Restore to load it on any device.');
}

export function importBackup(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || typeof data !== 'object' || !data.f) throw new Error('bad file');
      setState(normalise(data));
      hydrate(); save();
      showToast('✓ Backup restored');
    } catch (e) { showToast("That file isn't a valid resume backup."); }
  };
  reader.readAsText(file);
}

export function clearAll() {
  if (!confirm('Clear all your details? This cannot be undone. Use Backup first if you want to keep them.')) return;
  setState(blankState());
  try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  hydrate();
  document.getElementById('save-status').textContent = 'Cleared';
  showToast('All details cleared');
}
