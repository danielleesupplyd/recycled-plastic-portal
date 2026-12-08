// Pure helpers (no DOM, no network) so they can be tested with plain Node.

export const MATERIALS = ['PP', 'PS', 'ABS', 'GPPS', 'EPS'];
export const STAGES = ['candidate', 'rfq', 'quoted', 'sample_req', 'sample_in', 'pass', 'contract'];
export const SEALS = { sample_in: 'round', pass: 'square', contract: 'double' };
export const PERMS = ['is_admin', 'can_contacts', 'can_costs', 'can_edit', 'can_tasks', 'can_notes'];
export const ROLE_PRESET = {
  agency: { is_admin: false, can_contacts: true, can_costs: true, can_edit: true, can_tasks: true, can_notes: true },
  buyer: { is_admin: false, can_contacts: false, can_costs: false, can_edit: false, can_tasks: true, can_notes: true },
};

class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s));
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
const part = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(part).join('') : v === false || v == null ? '' : esc(v));
// Tagged template: every interpolated value is escaped unless it is already html`` or raw().
export const html = (strings, ...vals) => raw(strings.reduce((out, s, i) => out + s + (i < vals.length ? part(vals[i]) : ''), ''));

// Only http(s) links from the database become hrefs (blocks javascript: and data: URLs).
export const safeUrl = (u) => { const m = String(u ?? '').trim().match(/^https?:\/\/[^\s"'<>]+/i); return m ? m[0] : ''; };
// Phone text like "031-353-4092 (진주 070-...)" → first dialable number for tel:
export const telOf = (p) => (String(p ?? '').match(/\+?\d[\d\s-]{6,}\d/) || [''])[0].replace(/[\s-]/g, '');
export const mailOf = (e) => (String(e ?? '').match(/[^\s/@]+@[^\s/@]+\.[a-z]{2,}/i) || [''])[0];

// Bilingual field with fallback to the other language: { text, lang } or null.
export const pick = (o, field, lang) => {
  const other = lang === 'ko' ? 'zh' : 'ko';
  const a = o?.[`${field}_${lang}`], b = o?.[`${field}_${other}`];
  return a ? { text: a, lang } : b ? { text: b, lang: other } : null;
};

// Measured value against a spec window; null when there is nothing to judge.
export const inSpec = (v, lo, hi) => {
  if (v === null || v === undefined || v === '' || Number.isNaN(Number(v))) return null;
  const n = Number(v);
  return (lo == null || n >= Number(lo)) && (hi == null || n <= Number(hi));
};

// { PP: { candidate: 3, ... }, ... } — 'fail' lines are left out of the pipeline.
export const stageCounts = (offers) => {
  const out = Object.fromEntries(MATERIALS.map((m) => [m, Object.fromEntries(STAGES.map((s) => [s, 0]))]));
  for (const o of offers) if (out[o.material] && o.stage in out[o.material]) out[o.material][o.stage]++;
  return out;
};

// Form values → row: '' → null, numeric fields → Number, checkbox groups → arrays.
export const toRow = (entries, numeric = []) => {
  const row = {};
  for (const [k, v] of entries) {
    if (k.endsWith('[]')) { (row[k.slice(0, -2)] ??= []).push(v); continue; }
    const s = typeof v === 'string' ? v.trim() : v;
    row[k] = s === '' ? null : numeric.includes(k) ? Number(s) : s;
  }
  return row;
};

export const fmtDate = (d) => (d ? String(d).slice(0, 10) : '');
export const fmtNum = (n) => (n == null || n === '' ? '' : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }));
