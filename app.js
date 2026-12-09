import { html, raw, safeUrl, telOf, mailOf, pick, inSpec, stageCounts, toRow, fmtDate, fmtNum,
  MATERIALS, STAGES, SEALS, PERMS, ROLE_PRESET } from './lib.js';
import { T } from './i18n.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const app = document.getElementById('app');
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// ?lang=zh in a shared link sets the first language; afterwards the viewer's own choice is remembered.
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'ko' || urlLang === 'zh') store.set('lang', urlLang);
let lang = store.get('lang') || (navigator.language?.startsWith('zh') ? 'zh' : 'ko');
const t = (k, ...a) => { const v = T[lang][k] ?? T.ko[k] ?? k; return typeof v === 'function' ? v(...a) : v; };

let sb = null, me = null, P = null, db = null;
const ui = { editing: null, f: { q: '', fit: '', mat: '', status: '', cat: '' }, tf: { who: 'all', done: false }, authMode: 'login', authMsg: '' };
const can = (k) => !!P?.[k];

// ── rendering helpers ──
const ICONS = {
  dash: '<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>',
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  factory: '<path d="M3 20V10l5 3v-3l5 3V6h3l1 6h4v8z"/><path d="M3 20h18"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5 2.5-2.5M3.5 18l1.5 1.5 2.5-2.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.8.7 3 2.4 3.5 5.2"/>',
  phone: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  form: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h6M9 8h3"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4-6.5 8-6.5s7 2.1 8 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  out: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
  cross: '<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const icon = (n) => raw(`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`);

// Text in the viewer's language, else the other one marked as original so browser translation can pick it up.
const tx = (o, field) => {
  const p = pick(o, field, lang);
  if (!p) return '';
  return p.lang === lang ? p.text : html`<span class="orig" lang="${p.lang === 'zh' ? 'zh-CN' : 'ko'}" title="${t('original')}">${p.text}</span>`;
};
const sname = (s) => (lang === 'zh' && s?.name_en ? s.name_en : s?.name_ko ?? '');
const sname2 = (s) => (lang === 'zh' ? (s.name_en ? s.name_ko : '') : s.name_en || '');
const who = (email) => { const m = db.members.find((x) => x.email === email); return m?.name || (email || '').split('@')[0]; };
const seal = (stage, inner, extra = '') => html`<span class="seal seal-${SEALS[stage]} ${extra}" title="${t('stage.' + stage)}">${inner}</span>`;
const daysSince = (ts) => Math.max(0, Math.floor((Date.now() - new Date(ts).getTime()) / 864e5));
const stageMark = (stage) => (SEALS[stage] ? seal(stage, t('seal.' + stage)) : stage === 'fail' ? html`<s class="fail">${t('stage.fail')}</s>` : html`<span class="stage">${t('stage.' + stage)}</span>`);
const price = (n, cur, term) => (n == null ? t('none') : html`<b class="num">${fmtNum(n)}</b> <span class="meta">${cur}${t('perTon')}${term ? ' · ' + term : ''}</span>`);
const specRows = (mat) => db.info.filter((r) => r.section === mat);
const testScore = (o) => {
  const rows = specRows(o.material).filter((r) => r.lo != null || r.hi != null);
  const judged = rows.map((r) => inSpec(o.test?.[r.key], r.lo, r.hi)).filter((x) => x !== null);
  return judged.length ? `${judged.filter(Boolean).length}/${judged.length}` : '';
};
const empty = (msg) => html`<p class="empty">${msg}</p>`;
const btn = (act, label, ic, attrs = '') => html`<button type="button" class="btn ghost small" data-act="${act}" ${raw(attrs)}>${ic ? icon(ic) : ''}${label}</button>`;

let toastTimer;
function toast(msg, bad = false) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.className = bad ? 'show bad' : 'show';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.className = ''), bad ? 7000 : 2500);
}
function render(view) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'ko';
  document.title = `SUPPLY'D · ${t('app.title')}`;
  app.innerHTML = String(view);
}

// ── data ──
async function loadAll() {
  const q = (tbl) => sb.from(tbl).select('*');
  const reqs = {
    suppliers: q('suppliers').order('fit').order('name_ko'), offers: q('offers').order('updated_at', { ascending: false }),
    tasks: q('tasks').order('priority').order('due', { nullsFirst: false }).order('created_at'),
    notes: q('notes').order('created_at', { ascending: false }).limit(400), info: q('info').order('section').order('sort'),
    members: q('members').order('role').order('created_at'),
    contacts: can('can_contacts') ? q('supplier_contacts') : null, costs: can('can_costs') ? q('offer_costs') : null,
  };
  const out = {};
  await Promise.all(Object.entries(reqs).map(async ([k, p]) => {
    if (!p) return (out[k] = []);
    const { data, error } = await p;
    if (error) throw error;
    out[k] = data;
  }));
  out.contacts = Object.fromEntries(out.contacts.map((c) => [c.supplier_id, c]));
  out.costs = Object.fromEntries(out.costs.map((c) => [c.offer_id, c]));
  out.byId = Object.fromEntries(out.suppliers.map((s) => [s.id, s]));
  db = out;
}
async function write(op) {
  const { error } = await op;
  if (error) { toast(t('error', error.message), true); return false; }
  return true;
}
async function refresh(msg = t('saved')) {
  try { await loadAll(); } catch (e) { return toast(t('loadError', e.message), true); }
  ui.editing = null; route(false); ui.stamp = null; if (msg) toast(msg);
}

// ── shell ──
function shell(active, body) {
  const items = [['/', 'nav.dashboard', 'dash'], ['/materials', 'nav.materials', 'layers'], ['/suppliers', 'nav.suppliers', 'factory'], ['/tasks', 'nav.tasks', 'list']];
  if (can('is_admin')) items.push(['/members', 'nav.members', 'users']);
  const langBtn = html`<button type="button" class="lang" data-act="lang" lang="${lang === 'ko' ? 'zh-CN' : 'ko'}">${t('lang.switch')}</button>`;
  const out = html`<button type="button" class="linkish" data-act="logout">${icon('out')}${t('logout')}</button>`;
  return html`<div class="shell">
  <header class="top"><a class="brand" href="#/">SUPPLY'D</a>${langBtn}${out}</header>
  <aside class="side">
    <a class="brand" href="#/">SUPPLY'D<small>재생 플라스틱 소싱 · 再生塑料采购</small></a>
    <nav aria-label="${t('app.title')}">${items.map(([p, k, i]) => html`<a href="#${p}"${raw(active === p ? ' class="on" aria-current="page"' : '')}>${icon(i)}<span>${t(k)}</span></a>`)}</nav>
    <div class="who"><span>${P.name || me}</span><span class="meta">${t('role.' + P.role)}${P.is_admin ? ' · ' + t('perm.is_admin') : ''}</span>${langBtn}${out}</div>
  </aside>
  <main id="main" tabindex="-1">${body}</main></div>`;
}

// ── views ──
function dashboardView() {
  const counts = stageCounts(db.offers);
  const atLeast = (s) => db.offers.filter((o) => STAGES.indexOf(o.stage) >= STAGES.indexOf(s)).length;
  const live = db.suppliers.filter((s) => s.category !== 'platform' && s.status !== 'dropped');
  const open = db.tasks.filter((x) => x.status !== 'done');
  const kpi = [['kpi.suppliers', live.length], ['kpi.contacted', live.filter((s) => s.status !== 'new').length], ['kpi.quoted', atLeast('quoted')], ['kpi.samples', atLeast('sample_in')], ['kpi.open', open.length]];
  const sealed = db.offers.filter((o) => SEALS[o.stage]).slice(0, 6);
  const waitingBuyer = open.filter((x) => x.assignee === 'buyer').length;
  return html`<div class="page dash">
  <div class="head"><h1>${t('dash.title')}</h1><p class="meta">${t('dash.basis')}</p></div>
  <dl class="kpi">${kpi.map(([k, v]) => html`<div><dt>${t(k)}</dt><dd class="num">${v}</dd></div>`)}</dl>
  <section class="pipeline"><h2>${t('dash.pipeline')}</h2>
    <div class="scroll"><table class="grid"><thead><tr><th scope="col">${t('filter.mat')}</th>${STAGES.map((s) => html`<th scope="col">${t('stage.' + s)}</th>`)}</tr></thead>
    <tbody>${MATERIALS.map((m) => html`<tr><th scope="row"><a href="#/materials/${m}" title="${t('mat.' + m)}"><span class="long">${t('mat.' + m)}</span><span class="short">${m}</span></a></th>${STAGES.map((s) => {
      const n = counts[m][s];
      return html`<td>${n ? (SEALS[s] ? seal(s, n) : html`<span class="num">${n}</span>`) : html`<span class="dot" aria-label="0">·</span>`}</td>`;
    })}</tr>`)}</tbody></table></div></section>
  <section class="sealed"><h2>${t('dash.sealed')} <span class="sub">${t('dash.sealedSub')}</span></h2>
    ${sealed.length ? html`<ul class="seal-list">${sealed.map((o) => html`<li><a href="#/s/${o.supplier_id}">
      <span class="seal big seal-${SEALS[o.stage]}" aria-hidden="true">${t('seal.' + o.stage)}</span>
      <span><b>${sname(db.byId[o.supplier_id])}</b><span class="meta">${t('mat.' + o.material)} · ${t('stage.' + o.stage)}${o.sample_received ? ' · ' + fmtDate(o.sample_received) : ''}</span>
      ${testScore(o) ? html`<span class="meta">${t('test.title')} ${testScore(o)} ${t('test.ok')}</span>` : ''}</span></a></li>`)}</ul>` : empty(t('dash.sealedEmpty'))}
  </section>
  <section class="ptasks"><h2>${t('dash.tasks')} <span class="sub">${t('dash.waitingBuyer', waitingBuyer)}</span></h2>
    ${open.length ? html`<ol class="task-mini">${open.slice(0, 7).map((x) => html`<li><span class="prio p${x.priority}">${t('prio.' + x.priority)}</span><span class="tt">${tx(x, 'title')}<span class="meta block">${t('tstatus.' + x.status)} · ${t('tasks.age', daysSince(x.created_at))}</span></span><span class="tag ${x.assignee}">${t('role.' + x.assignee)}</span></li>`)}</ol>` : empty(t('tasks.empty'))}
    <a class="more" href="#/tasks">${t('dash.allTasks')}</a></section>
  <section class="activity"><h2>${t('dash.activity')}</h2>${timeline(db.notes.slice(0, 8), true)}</section>
  </div>`;
}

function noteText(n) {
  if (n.kind === 'stage') return t('note.stage', t('mat.' + n.meta.material), t('stage.' + n.meta.from), t('stage.' + n.meta.to));
  if (n.kind === 'status') return t('note.status', t('status.' + n.meta.from), t('status.' + n.meta.to));
  if (n.kind === 'task') { const x = db.tasks.find((k) => k.id === n.task_id); return t('note.task', x ? pick(x, 'title', lang)?.text ?? '' : '', t('tstatus.' + n.meta.from), t('tstatus.' + n.meta.to)); }
  return tx(n, 'body');
}
function timeline(notes, withSubject = false) {
  if (!notes.length) return empty(t('note.empty'));
  return html`<ol class="timeline">${notes.map((n) => html`<li class="${n.kind}">
    <time datetime="${n.created_at}">${fmtDate(n.created_at)}</time>
    <div>${withSubject && n.supplier_id && db.byId[n.supplier_id] ? html`<a href="#/s/${n.supplier_id}"><b>${sname(db.byId[n.supplier_id])}</b></a> ` : ''}${noteText(n)}
    <span class="meta">${who(n.author)}</span>
    ${n.kind === 'note' && (can('is_admin') || n.author === me) ? html`<button type="button" class="x" data-act="del" data-kind="notes" data-id="${n.id}" aria-label="${t('delete')}">${icon('close')}</button>` : ''}</div></li>`)}</ol>`;
}
function noteForm(target, id) {
  if (!can('can_notes')) return '';
  return html`<form class="note-form" data-form="note" data-target="${target}" data-id="${id}">
    <label class="sr" for="note-${target}-${id}">${t('note.placeholder')}</label>
    <textarea id="note-${target}-${id}" name="body" rows="2" required placeholder="${t('note.placeholder')}"></textarea>
    <button class="btn small">${t('note.add')}</button></form>`;
}

function materialsView(mat) {
  const lines = db.offers.filter((o) => o.material === mat).sort((a, b) => STAGES.indexOf(b.stage) - STAGES.indexOf(a.stage));
  const showCost = can('can_costs');
  const terms = db.info.filter((r) => r.section === 'project');
  return html`<div class="page">
  <div class="head"><h1>${t('materials.title')}</h1></div>
  <nav class="tabs" aria-label="${t('materials.title')}">${MATERIALS.map((m) => html`<a href="#/materials/${m}"${raw(m === mat ? ' class="on" aria-current="page"' : '')}>${t('mat.' + m)}</a>`)}</nav>
  <div class="two">
  <section><h2>${t('materials.lines')} <span class="sub">${lines.length}</span></h2>
    ${lines.length ? html`<div class="scroll"><table class="rtable"><thead><tr><th>${t('col.supplier')}</th><th>${t('col.stage')}</th><th>${t('col.price')}</th>${showCost ? html`<th>${t('col.cost')}</th>` : ''}<th>${t('col.monthly')}</th><th>${t('col.sample')}</th><th>${t('col.test')}</th></tr></thead>
    <tbody>${lines.map((o) => { const s = db.byId[o.supplier_id], c = db.costs[o.id]; return html`<tr>
      <td data-label="${t('col.supplier')}"><a href="#/s/${o.supplier_id}"><b>${sname(s)}</b></a><span class="meta block">${tx(s, 'region')}</span></td>
      <td data-label="${t('col.stage')}">${stageMark(o.stage)}</td>
      <td data-label="${t('col.price')}">${price(o.price, o.currency, o.incoterm)}</td>
      ${showCost ? html`<td data-label="${t('col.cost')}">${c ? price(c.cost, c.currency, c.incoterm) : t('none')}</td>` : ''}
      <td data-label="${t('col.monthly')}" class="num">${o.monthly_t != null ? fmtNum(o.monthly_t) + ' t' : t('none')}</td>
      <td data-label="${t('col.sample')}">${fmtDate(o.sample_received) || t('none')}</td>
      <td data-label="${t('col.test')}">${testScore(o) || t('none')}</td></tr>`; })}</tbody></table></div>` : empty(t('materials.empty'))}
  </section>
  <aside>
    <section><h2>${t('materials.spec')}</h2><table class="spec">${specRows(mat).map((r) => html`<tr><th scope="row">${tx(r, 'label')}</th><td>${tx(r, 'value')}</td></tr>`)}</table></section>
    <details class="terms"><summary>${t('materials.terms')}</summary><dl>${terms.map((r) => html`<dt>${tx(r, 'label')}</dt><dd>${tx(r, 'value')}</dd>`)}</dl></details>
  </aside></div></div>`;
}

const fitMark = (f) => html`<span class="fit fit-${f}" title="${t('fit.' + f)}">${f}</span>`;
function supplierRows() {
  const { q, fit, mat, status, cat } = ui.f;
  const needle = q.trim().toLowerCase();
  const rows = db.suppliers.filter((s) => (!fit || s.fit === fit) && (!mat || s.materials.includes(mat)) && (!status || s.status === status) && (!cat || s.category === cat)
    && (!needle || [s.name_ko, s.name_en, s.region_ko, s.region_zh].some((v) => v?.toLowerCase().includes(needle))));
  return html`<p class="meta count" role="status">${t('suppliers.count', rows.length)}</p>
  ${rows.length ? html`<ul class="slist">${rows.map((s) => html`<li><a href="#/s/${s.id}">
    ${fitMark(s.fit)}
    <span class="nm"><b>${sname(s)}</b><span class="meta">${sname2(s)}</span></span>
    <span class="rg">${tx(s, 'region')}<span class="meta">${t('cat.' + s.category)}</span></span>
    <span class="mt">${s.materials.join(' · ') || t('none')}</span>
    <span class="st st-${s.status}">${t('status.' + s.status)}</span></a></li>`)}</ul>` : empty(t('suppliers.empty'))}`;
}
function suppliersView() {
  const sel = (key, label, opts) => html`<label class="fld"><span>${label}</span><select data-filter="${key}"><option value="">${t('filter.all')}</option>${opts.map(([v, l]) => html`<option value="${v}"${raw(ui.f[key] === v ? ' selected' : '')}>${l}</option>`)}</select></label>`;
  return html`<div class="page">
  <div class="head"><h1>${t('suppliers.title')}</h1>${can('can_edit') ? html`<button type="button" class="btn" data-act="edit" data-kind="supplier" data-id="new">${icon('plus')}${t('suppliers.add')}</button>` : ''}</div>
  ${ui.editing === 'supplier:new' ? supplierForm({ materials: [], fit: 'B', status: 'new', category: 'recycler' }) : ''}
  <div class="filters">
    <label class="fld grow"><span>${t('suppliers.search')}</span><input type="search" data-filter="q" value="${ui.f.q}" autocomplete="off"></label>
    ${sel('fit', t('filter.fit'), ['A', 'B', 'C'].map((f) => [f, t('fit.' + f)]))}
    ${sel('mat', t('filter.mat'), MATERIALS.map((m) => [m, t('mat.' + m)]))}
    ${sel('status', t('filter.status'), ['new', 'contacted', 'replied', 'negotiating', 'hold', 'dropped'].map((s) => [s, t('status.' + s)]))}
    ${sel('cat', t('filter.cat'), ['center', 'recycler', 'trader', 'major', 'platform'].map((c) => [c, t('cat.' + c)]))}
  </div>
  <div id="slist">${supplierRows()}</div></div>`;
}

function supplierView(id) {
  const s = db.byId[id];
  if (!s) return html`<div class="page">${empty(t('suppliers.empty'))}<a href="#/suppliers">${t('supplier.back')}</a></div>`;
  const offers = db.offers.filter((o) => o.supplier_id === id).sort((a, b) => MATERIALS.indexOf(a.material) - MATERIALS.indexOf(b.material));
  const notes = db.notes.filter((n) => n.supplier_id === id);
  const editing = ui.editing;
  return html`<div class="page detail">
  <a class="back" href="#/suppliers">${icon('back')}${t('supplier.back')}</a>
  ${editing === `supplier:${id}` ? supplierForm(s) : html`<div class="head"><div>
      <h1>${sname(s)}</h1><p class="meta">${sname2(s)}</p>
      <p class="facts">${fitMark(s.fit)} <span>${t('fit.' + s.fit)}</span> · <span>${t('cat.' + s.category)}</span> · <span>${tx(s, 'region')}</span> · <span class="st st-${s.status}">${t('status.' + s.status)}</span></p></div>
    ${can('can_edit') ? btn('edit', t('edit'), 'edit', `data-kind="supplier" data-id="${id}"`) : ''}</div>
    ${pick(s, 'summary', lang) ? html`<p class="summary">${tx(s, 'summary')}</p>` : ''}`}
  ${can('can_contacts') ? contactBlock(s) : ''}
  <section><div class="sechead"><h2>${t('supplier.offers')}</h2>${can('can_edit') ? btn('edit', t('supplier.addOffer'), 'plus', `data-kind="offer" data-id="new:${id}"`) : ''}</div>
    ${editing === `offer:new:${id}` ? offerForm({ supplier_id: id, stage: 'candidate', currency: 'USD' }) : ''}
    ${offers.length ? offers.map((o) => (editing === `offer:${o.id}` ? offerForm(o) : offerBlock(o))) : empty(t('supplier.noOffers'))}
  </section>
  <section><h2>${t('supplier.notes')}</h2>${noteForm('supplier', id)}${timeline(notes)}</section></div>`;
}
function contactBlock(s) {
  const c = db.contacts[s.id];
  if (ui.editing === `contact:${s.id}`) return contactForm(s.id, c || {});
  const row = (ic, label, val) => (val ? html`<div class="crow">${icon(ic)}<span class="cl">${label}</span><span>${val}</span></div>` : '');
  const link = (u) => { const h = safeUrl(u); return h ? html`<a href="${h}" target="_blank" rel="noopener noreferrer">${u}</a>` : u; };
  return html`<section class="contact"><div class="sechead"><h2>${icon('lock')}${t('supplier.contact')} <span class="sub">${t('supplier.protected')}</span></h2>
    ${can('can_edit') ? btn('edit', t('edit'), 'edit', `data-kind="contact" data-id="${s.id}"`) : ''}</div>
  ${c ? html`${row('phone', t('f.phone'), c.phone && (telOf(c.phone) ? html`<a href="tel:${telOf(c.phone)}">${c.phone}</a>` : c.phone))}
    ${row('phone', t('f.fax'), c.fax)}
    ${row('mail', t('f.email'), c.email && (mailOf(c.email) ? html`<a href="mailto:${mailOf(c.email)}">${c.email}</a>` : c.email))}
    ${row('globe', t('f.website'), c.website && link(c.website))}
    ${row('form', t('f.inquiry_url'), c.inquiry_url && link(c.inquiry_url))}
    ${row('pin', t('f.address'), c.address && html`${c.address} <a class="maplink" href="https://map.naver.com/p/search/${encodeURIComponent(c.address)}" target="_blank" rel="noopener noreferrer">${t('map')}</a>`)}
    ${row('person', t('f.person'), c.person)}
    ${c.method ? html`<p class="method"><b>${t('f.method')}</b> ${c.method}</p>` : ''}
    <p class="meta">${t('f.verified')}: ${c.verified || t('none')}${c.source ? ' · ' + t('f.source') + ': ' + c.source : ''}</p>` : empty(t('supplier.noContact'))}
  </section>`;
}
function offerBlock(o) {
  const idx = STAGES.indexOf(o.stage), c = db.costs[o.id];
  const tests = specRows(o.material).filter((r) => r.lo != null || r.hi != null);
  const judged = tests.filter((r) => o.test?.[r.key] != null && o.test[r.key] !== '');
  const fact = (label, val, cls = '') => (val ? html`<div class="${cls}"><dt>${label}</dt><dd>${val}</dd></div>` : '');
  const facts = [
    fact(t('col.price'), o.price != null && price(o.price, o.currency, o.incoterm)),
    can('can_costs') && c?.cost != null ? fact(html`${icon('lock')}${t('col.cost')}`, html`${price(c.cost, c.currency, c.incoterm)}${c.quoted_on ? html` <span class="meta">${fmtDate(c.quoted_on)}</span>` : ''}${c.note ? html`<span class="meta block">${c.note}</span>` : ''}`, 'private') : '',
    fact(t('f.monthly_t'), o.monthly_t != null && html`<span class="num">${fmtNum(o.monthly_t)}</span>`),
    fact(t('f.moq_t'), o.moq_t != null && html`<span class="num">${fmtNum(o.moq_t)}</span>`),
    fact(t('f.sample_requested'), fmtDate(o.sample_requested)),
    fact(t('f.sample_received'), fmtDate(o.sample_received)),
  ].filter(Boolean);
  return html`<article class="offer">
  <div class="sechead"><h3>${t('mat.' + o.material)}</h3>${can('can_edit') ? btn('edit', t('edit'), 'edit', `data-kind="offer" data-id="${o.id}"`) : ''}</div>
  <ol class="track${o.stage === 'fail' ? ' failed' : ''}" aria-label="${t('col.stage')}: ${t('stage.' + o.stage)}">${STAGES.map((s, i) => html`<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}"${raw(i === idx ? ' aria-current="step"' : '')}>${i <= idx && SEALS[s] ? seal(s, t('seal.' + s), ui.stamp === o.id && i === idx ? 'stamp-in' : '') : html`<span>${t('stage.' + s)}</span>`}</li>`)}</ol>
  ${o.stage === 'fail' ? html`<p>${stageMark('fail')}</p>` : ''}
  ${facts.length ? html`<dl class="facts-grid">${facts}</dl>` : ''}
  ${pick(o, 'note', lang) ? html`<p class="summary">${tx(o, 'note')}</p>` : ''}
  ${judged.length ? html`<table class="test"><caption>${t('test.title')}</caption><thead><tr><th>${t('col.item')}</th><th>${t('test.spec')}</th><th>${t('test.value')}</th><th></th></tr></thead><tbody>
    ${judged.map((r) => { const ok = inSpec(o.test[r.key], r.lo, r.hi); return html`<tr class="${ok ? '' : 'ng'}"><th scope="row">${tx(r, 'label')}</th><td>${tx(r, 'value')}</td><td class="num">${o.test[r.key]}</td><td>${ok ? html`<span class="ok">${icon('check')}${t('test.ok')}</span>` : html`<span class="bad">${icon('cross')}${t('test.ng')}</span>`}</td></tr>`; })}
  </tbody></table>` : ''}
  </article>`;
}

// ── forms (inline, no modals) ──
const F = {
  text: (name, val, attrs = '') => html`<input name="${name}" value="${val ?? ''}" ${raw(attrs)}>`,
  num: (name, val) => html`<input name="${name}" type="number" step="any" min="0" inputmode="decimal" value="${val ?? ''}">`,
  date: (name, val) => html`<input name="${name}" type="date" value="${fmtDate(val)}">`,
  area: (name, val, rows = 3) => html`<textarea name="${name}" rows="${rows}">${val ?? ''}</textarea>`,
  select: (name, val, opts) => html`<select name="${name}">${opts.map(([v, l]) => html`<option value="${v}"${raw(String(val ?? '') === String(v) ? ' selected' : '')}>${l}</option>`)}</select>`,
};
const fld = (label, control, wide = false) => html`<label class="fld${wide ? ' wide' : ''}"><span>${label}</span>${control}</label>`;
const formShell = (kind, id, title, body, extra = '') => html`<form class="form" data-form="${kind}" data-id="${id}"><h3>${title}</h3><div class="fields">${body}</div>
  <div class="actions"><button class="btn">${t('save')}</button><button type="button" class="btn ghost" data-act="cancel">${t('cancel')}</button>${extra}</div></form>`;
const delBtn = (kind, id) => html`<button type="button" class="btn danger" data-act="del" data-kind="${kind}" data-id="${id}">${t('delete')}</button>`;

function supplierForm(s) {
  const isNew = !s.id;
  return formShell('supplier', s.id ?? 'new', isNew ? t('suppliers.add') : `${t('edit')} · ${s.name_ko}`, html`
    ${fld(t('f.name_ko'), F.text('name_ko', s.name_ko, 'required'))}${fld(t('f.name_en'), F.text('name_en', s.name_en))}
    ${fld(t('f.category'), F.select('category', s.category, ['center', 'recycler', 'trader', 'major', 'platform'].map((c) => [c, t('cat.' + c)])))}
    ${fld(t('f.fit'), F.select('fit', s.fit, ['A', 'B', 'C'].map((f) => [f, t('fit.' + f)])))}
    ${fld(t('f.status'), F.select('status', s.status, ['new', 'contacted', 'replied', 'negotiating', 'hold', 'dropped'].map((x) => [x, t('status.' + x)])))}
    <fieldset class="fld wide"><legend>${t('f.materials')}</legend><div class="checks">${MATERIALS.map((m) => html`<label><input type="checkbox" name="materials[]" value="${m}"${raw(s.materials?.includes(m) ? ' checked' : '')}> ${t('mat.' + m)}</label>`)}</div></fieldset>
    ${fld(t('f.region_ko'), F.text('region_ko', s.region_ko))}${fld(t('f.region_zh'), F.text('region_zh', s.region_zh))}
    ${fld(t('f.summary_ko'), F.area('summary_ko', s.summary_ko), true)}${fld(t('f.summary_zh'), F.area('summary_zh', s.summary_zh), true)}`,
  isNew ? '' : delBtn('suppliers', s.id));
}
function contactForm(sid, c) {
  return formShell('contact', sid, t('supplier.contact'), html`
    ${fld(t('f.phone'), F.text('phone', c.phone, 'inputmode="tel"'))}${fld(t('f.fax'), F.text('fax', c.fax))}
    ${fld(t('f.email'), F.text('email', c.email, 'inputmode="email"'))}${fld(t('f.person'), F.text('person', c.person))}
    ${fld(t('f.website'), F.text('website', c.website, 'inputmode="url"'))}${fld(t('f.inquiry_url'), F.text('inquiry_url', c.inquiry_url, 'inputmode="url"'))}
    ${fld(t('f.address'), F.text('address', c.address), true)}${fld(t('f.method'), F.area('method', c.method), true)}
    ${fld(t('f.verified'), F.text('verified', c.verified))}${fld(t('f.source'), F.text('source', c.source))}`);
}
function offerForm(o) {
  const isNew = !o.id, c = db.costs[o.id] || {};
  const taken = db.offers.filter((x) => x.supplier_id === o.supplier_id).map((x) => x.material);
  const tests = (mat) => specRows(mat).filter((r) => r.lo != null || r.hi != null);
  const mat = o.material || MATERIALS.find((m) => !taken.includes(m)) || 'PP';
  return formShell('offer', o.id ?? `new:${o.supplier_id}`, isNew ? t('supplier.addOffer') : `${t('edit')} · ${t('mat.' + o.material)}`, html`
    ${isNew ? fld(t('f.material'), F.select('material', mat, MATERIALS.filter((m) => !taken.includes(m)).map((m) => [m, t('mat.' + m)]))) : ''}
    ${fld(t('f.stage'), F.select('stage', o.stage, [...STAGES, 'fail'].map((s) => [s, t('stage.' + s)])))}
    ${fld(t('f.price'), F.num('price', o.price))}${fld(t('f.currency'), F.select('currency', o.currency, [['USD', 'USD'], ['CNY', 'CNY'], ['KRW', 'KRW']]))}
    ${fld(t('f.incoterm'), F.text('incoterm', o.incoterm, 'list="incoterms" placeholder="CIF / FOB / 含税到厂价"'))}
    ${fld(t('f.monthly_t'), F.num('monthly_t', o.monthly_t))}${fld(t('f.moq_t'), F.num('moq_t', o.moq_t))}
    ${fld(t('f.sample_requested'), F.date('sample_requested', o.sample_requested))}${fld(t('f.sample_received'), F.date('sample_received', o.sample_received))}
    ${fld(t('f.note_ko'), F.area('note_ko', o.note_ko, 2), true)}${fld(t('f.note_zh'), F.area('note_zh', o.note_zh, 2), true)}
    ${can('can_costs') ? html`<fieldset class="fld wide private"><legend>${icon('lock')}${t('col.cost')}</legend><div class="fields">
      ${fld(t('f.cost'), F.num('cost', c.cost))}${fld(t('f.cost_currency'), F.select('cost_currency', c.currency || 'KRW', [['KRW', 'KRW'], ['USD', 'USD'], ['CNY', 'CNY']]))}
      ${fld(t('f.cost_incoterm'), F.text('cost_incoterm', c.incoterm || 'EXW', 'list="incoterms"'))}${fld(t('f.quoted_on'), F.date('quoted_on', c.quoted_on))}
      ${fld(t('f.cost_note'), F.text('cost_note', c.note), true)}</div></fieldset>` : ''}
    <fieldset class="fld wide"><legend>${t('test.edit')}</legend><div class="fields">${tests(mat).map((r) => fld(html`${tx(r, 'label')} <span class="meta">${tx(r, 'value')}</span>`, F.num(`test.${r.key}`, o.test?.[r.key])))}</div></fieldset>
    <datalist id="incoterms"><option value="EXW"><option value="FOB Busan"><option value="FOB Incheon"><option value="CIF"><option value="含税到厂价"></datalist>`,
  isNew ? '' : delBtn('offers', o.id));
}
function taskForm(x) {
  const isNew = !x.id;
  return formShell('task', x.id ?? 'new', isNew ? (P.role === 'buyer' ? t('tasks.addBuyer') : t('tasks.add')) : t('edit'), html`
    <p class="hint wide">${t('f.oneLang')}</p>
    ${fld(t('f.title_ko'), F.text('title_ko', x.title_ko), true)}${fld(t('f.title_zh'), F.text('title_zh', x.title_zh), true)}
    ${fld(t('f.body_ko'), F.area('body_ko', x.body_ko, 2), true)}${fld(t('f.body_zh'), F.area('body_zh', x.body_zh, 2), true)}
    ${fld(t('f.priority'), F.select('priority', x.priority, [1, 2, 3, 4].map((p) => [p, t('prio.' + p)])))}
    ${fld(t('f.assignee'), F.select('assignee', x.assignee, ['agency', 'buyer'].map((r) => [r, t('role.' + r)])))}
    ${fld(t('f.due'), F.date('due', x.due))}
    ${fld(t('f.supplier_id'), F.select('supplier_id', x.supplier_id ?? '', [['', t('f.none')], ...db.suppliers.map((s) => [s.id, sname(s)])]))}`,
  !isNew && (can('is_admin') || x.created_by === me) ? delBtn('tasks', x.id) : '');
}

function tasksView() {
  const { who: w, done } = ui.tf;
  const list = db.tasks.filter((x) => (w === 'all' || x.assignee === w) && (done || x.status !== 'done'));
  const today = new Date().toISOString().slice(0, 10);
  const seg = (val) => html`<button type="button" class="${w === val ? 'on' : ''}" aria-pressed="${w === val}" data-act="tf" data-id="${val}">${t('tasks.who.' + val)}</button>`;
  return html`<div class="page">
  <div class="head"><div><h1>${t('tasks.title')}</h1><p class="meta">${t('tasks.lead')}</p></div>
    ${can('can_tasks') ? html`<button type="button" class="btn" data-act="edit" data-kind="task" data-id="new">${icon('plus')}${P.role === 'buyer' ? t('tasks.addBuyer') : t('tasks.add')}</button>` : ''}</div>
  ${ui.editing === 'task:new' ? taskForm({ priority: 2, assignee: 'agency' }) : ''}
  <div class="filters"><div class="seg" role="group">${seg('all')}${seg('agency')}${seg('buyer')}</div>
    <label class="check"><input type="checkbox" data-act="tdone"${raw(done ? ' checked' : '')}> ${t('tasks.showDone')}</label></div>
  ${list.length ? [1, 2, 3, 4].map((p) => { const g = list.filter((x) => x.priority === p); return g.length ? html`<section class="pgroup"><h2 class="prio p${p}">${t('prio.' + p)} <span class="sub">${g.length}</span></h2>
    ${g.map((x) => (ui.editing === `task:${x.id}` ? taskForm(x) : taskItem(x, today)))}</section>` : ''; }) : empty(t('tasks.empty'))}
  </div>`;
}
function taskItem(x, today) {
  const notes = db.notes.filter((n) => n.task_id === x.id);
  const late = x.due && x.status !== 'done' && x.due < today;
  return html`<article class="task ${x.status}">
  <div class="trow"><h3>${tx(x, 'title')}</h3>
    ${can('can_tasks') ? html`<label class="sr" for="ts-${x.id}">${t('col.stage')}</label><select id="ts-${x.id}" class="tstatus" data-act="tstatus" data-id="${x.id}">${['open', 'doing', 'done'].map((s) => html`<option value="${s}"${raw(x.status === s ? ' selected' : '')}>${t('tstatus.' + s)}</option>`)}</select>` : html`<span class="meta">${t('tstatus.' + x.status)}</span>`}</div>
  ${pick(x, 'body', lang) ? html`<p>${tx(x, 'body')}</p>` : ''}
  <p class="meta tmeta"><span class="tag ${x.assignee}">${t('role.' + x.assignee)}</span>
    ${x.due ? html`<span class="${late ? 'late' : ''}">${t('f.due')} ${fmtDate(x.due)}${late ? ' · ' + t('tasks.overdue') : ''}</span>` : ''}
    ${x.supplier_id && db.byId[x.supplier_id] ? html`<a href="#/s/${x.supplier_id}">${sname(db.byId[x.supplier_id])}</a>` : ''}
    <span>${t('tasks.by', who(x.created_by))} · ${t('tasks.age', daysSince(x.created_at))}</span>
    ${can('can_tasks') ? html`<button type="button" class="linkish" data-act="edit" data-kind="task" data-id="${x.id}">${t('edit')}</button>` : ''}</p>
  <details${raw(notes.some((n) => n.kind === 'note') ? ' open' : '')}><summary>${t('supplier.notes')} ${notes.length}</summary>${noteForm('task', x.id)}${timeline(notes)}</details>
  </article>`;
}

function membersView() {
  return html`<div class="page">
  <div class="head"><div><h1>${t('members.title')}</h1><p class="meta">${t('members.lead')}</p></div></div>
  <form class="form addmember" data-form="member" data-id="new"><h3>${t('members.add')}</h3><div class="fields">
    ${fld(t('login.email'), F.text('email', '', 'type="email" required autocomplete="off"'))}${fld(t('members.name'), F.text('name', ''))}
    ${fld(t('members.role'), F.select('role', 'buyer', ['agency', 'buyer'].map((r) => [r, t('role.' + r)])))}</div>
    <div class="actions"><button class="btn">${icon('plus')}${t('members.add')}</button></div></form>
  <p class="hint">${t('members.preset')}</p>
  <div class="scroll"><table class="perms"><thead><tr><th scope="col">${t('members.name')}</th><th scope="col">${t('members.role')}</th>
    ${PERMS.map((k) => html`<th scope="col"><span>${t('perm.' + k)}</span><span class="meta">${t('perm.' + k + '.d')}</span></th>`)}<th scope="col">${t('members.lastSeen')}</th><th></th></tr></thead>
  <tbody>${db.members.map((m) => { const self = m.email === me; return html`<tr>
    <th scope="row"><b>${m.name || m.email.split('@')[0]}</b>${self ? html` <span class="tag">${t('members.self')}</span>` : ''}<span class="meta block">${m.email}</span></th>
    <td><select data-act="mrole" data-id="${m.email}" aria-label="${t('members.role')}">${['agency', 'buyer'].map((r) => html`<option value="${r}"${raw(m.role === r ? ' selected' : '')}>${t('role.' + r)}</option>`)}</select></td>
    ${PERMS.map((k) => html`<td><input type="checkbox" data-act="mperm" data-id="${m.email}" data-kind="${k}" aria-label="${m.email} · ${t('perm.' + k)}"${raw(m[k] ? ' checked' : '')}${raw(self && k === 'is_admin' ? ' disabled title="' + t('members.lastAdmin') + '"' : '')}></td>`)}
    <td class="seen">${m.last_seen_at ? html`<time datetime="${m.last_seen_at}">${seenAt(m.last_seen_at)}</time>` : html`<span class="meta">${t('members.never')}</span>`}</td>
    <td>${self ? '' : html`<button type="button" class="linkish danger" data-act="del" data-kind="members" data-id="${m.email}">${t('delete')}</button>`}</td></tr>`; })}</tbody></table></div>
  </div>`;
}

// Viewer's local time, e.g. "12. 08. 17:42" / "12/08 17:42"
const seenAt = (ts) => new Date(ts).toLocaleString(lang === 'zh' ? 'zh-CN' : 'ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });

function loginView() {
  const signup = ui.authMode === 'signup';
  return html`<div class="auth"><form class="card" data-form="${signup ? 'signup' : 'login'}">
    <div class="auth-head"><b>SUPPLY'D</b><span class="meta">재생 플라스틱 소싱 · 再生塑料采购</span></div>
    <h1>${signup ? t('signup.submit') : t('login.title')}</h1><p class="meta">${t('login.lead')}<br>${t('login.notice')}</p>
    ${fld(t('login.email'), html`<input name="email" type="email" required autocomplete="email" inputmode="email">`)}
    ${fld(t('login.password'), html`<input name="password" type="password" required minlength="8" autocomplete="${signup ? 'new-password' : 'current-password'}" aria-describedby="pwh"><small id="pwh" class="meta">${t('login.pwHint')}</small>`)}
    ${ui.authMsg ? html`<p class="msg" role="alert">${ui.authMsg}</p>` : ''}
    <button class="btn wide">${signup ? t('signup.submit') : t('login.submit')}</button>
    <div class="auth-foot"><button type="button" class="linkish" data-act="authmode">${signup ? t('login.toLogin') : t('login.toSignup')}</button>
    <button type="button" class="lang" data-act="lang">${t('lang.switch')}</button></div></form></div>`;
}
const notice = (title, body, withLogout = true) => html`<div class="auth"><div class="card"><h1>${title}</h1><p>${body}</p>
  <div class="auth-foot">${withLogout ? html`<button type="button" class="btn ghost" data-act="logout">${t('logout')}</button>` : ''}<button type="button" class="lang" data-act="lang">${t('lang.switch')}</button></div></div></div>`;

// ── routing ──
function route(scrollTop = true) {
  if (!db) return;
  const [, a = '', b = ''] = location.hash.match(/^#\/([^/]*)\/?(.*)$/) || [];
  let active = '/', body;
  if (a === 'materials') { active = '/materials'; body = materialsView(MATERIALS.includes(b) ? b : 'PP'); }
  else if (a === 'suppliers') { active = '/suppliers'; body = suppliersView(); }
  else if (a === 's') { active = '/suppliers'; body = supplierView(Number(b)); }
  else if (a === 'tasks') { active = '/tasks'; body = tasksView(); }
  else if (a === 'members' && can('is_admin')) { active = '/members'; body = membersView(); }
  else body = dashboardView();
  render(shell(active, body));
  if (scrollTop) { scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }
}

// Non-routed screen (login, notices) so a language switch can redraw it.
let screen = () => html`<p class="loading">${t('loading')}</p>`;
const show = (fn) => { screen = fn; render(fn()); };

async function onSession(session) {
  const email = session?.user?.email?.toLowerCase() ?? null;
  if (email && email === me && db) return; // token refresh for the same user
  me = email; P = null; db = null;
  if (!me) return show(loginView);
  show(() => html`<p class="loading">${t('loading')}</p>`);
  const { data, error } = await sb.from('members').select('*').eq('email', me).maybeSingle();
  if (error) return show(() => notice(t('loadError', error.message), ''));
  if (!data) return show(() => notice(t('notmember.title'), t('notmember.body', me)));
  P = data;
  sb.rpc('touch').then(() => {}, () => {}); // record the visit (alerts the owner once a day); never blocks loading
  try { await loadAll(); } catch (e) { return show(() => notice(t('loadError', e.message), '')); }
  route();
}

// ── events ──
app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.type === 'checkbox') return;
  const { act, kind, id } = el.dataset;
  if (act === 'lang') { lang = lang === 'ko' ? 'zh' : 'ko'; store.set('lang', lang); return db ? route(false) : render(screen()); }
  if (act === 'logout') return sb.auth.signOut();
  if (act === 'authmode') { ui.authMode = ui.authMode === 'login' ? 'signup' : 'login'; ui.authMsg = ''; return show(loginView); }
  if (act === 'cancel') { ui.editing = null; return route(false); }
  if (act === 'edit') { ui.editing = `${kind}:${id}`; route(false); return app.querySelector('form.form input, form.form select')?.focus(); }
  if (act === 'tf') { ui.tf.who = id; return route(false); }
  if (act === 'del') {
    if (!confirm(t('confirmDelete'))) return;
    const key = kind === 'members' ? 'email' : 'id';
    if (await write(sb.from(kind).delete().eq(key, kind === 'members' ? id : Number(id)))) {
      if (kind === 'suppliers') location.hash = '#/suppliers';
      refresh(null);
    }
  }
});

app.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.filter) { ui.f[el.dataset.filter] = el.value; document.getElementById('slist').innerHTML = String(supplierRows()); return; }
  const { act, id, kind } = el.dataset;
  if (act === 'tdone') { ui.tf.done = el.checked; return route(false); }
  if (act === 'tstatus' && await write(sb.from('tasks').update({ status: el.value }).eq('id', Number(id)))) return refresh();
  if (act === 'mperm') { if (!await write(sb.from('members').update({ [kind]: el.checked }).eq('email', id))) el.checked = !el.checked; else refresh(); return; }
  if (act === 'mrole' && await write(sb.from('members').update({ role: el.value, ...ROLE_PRESET[el.value], is_admin: db.members.find((m) => m.email === id)?.is_admin ?? false }).eq('email', id))) return refresh();
  if (act === 'mrole') route(false);
});
app.addEventListener('input', (e) => {
  if (e.target.dataset.filter !== 'q') return;
  ui.f.q = e.target.value;
  document.getElementById('slist').innerHTML = String(supplierRows());
});

app.addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const submit = f.querySelector('button:not([type=button])');
  if (submit) submit.disabled = true;
  try { await handleForm(f.dataset.form, f.dataset, new FormData(f), f); } finally { if (submit?.isConnected) submit.disabled = false; }
});

async function handleForm(kind, ds, fd, form) {
  if (kind === 'login' || kind === 'signup') {
    const email = String(fd.get('email')).trim().toLowerCase(), password = String(fd.get('password'));
    const { data, error } = kind === 'login' ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password });
    ui.authMsg = error ? (kind === 'login' ? t('login.fail') : error.message) : !data.session ? t('signup.done') : '';
    if (error || !data.session) show(loginView);
    return;
  }
  if (kind === 'note') {
    const body = String(fd.get('body')).trim();
    if (!body) return;
    const row = { [`body_${lang}`]: body, [ds.target === 'task' ? 'task_id' : 'supplier_id']: Number(ds.id), author: me };
    if (await write(sb.from('notes').insert(row))) refresh(null);
    return;
  }
  if (kind === 'member') {
    const row = toRow(fd.entries());
    row.email = row.email.toLowerCase();
    if (await write(sb.from('members').insert({ ...row, ...ROLE_PRESET[row.role] }))) { form.reset(); refresh(); }
    return;
  }
  if (kind === 'supplier') {
    const row = toRow(fd.entries());
    row.materials ??= [];
    if (ds.id === 'new') {
      const { data, error } = await sb.from('suppliers').insert(row).select('id').single();
      if (error) return toast(t('error', error.message), true);
      location.hash = `#/s/${data.id}`;
      return refresh();
    }
    if (await write(sb.from('suppliers').update(row).eq('id', Number(ds.id)))) refresh();
    return;
  }
  if (kind === 'contact') {
    if (await write(sb.from('supplier_contacts').upsert({ supplier_id: Number(ds.id), ...toRow(fd.entries()) }))) refresh();
    return;
  }
  if (kind === 'offer') {
    const all = [...fd.entries()];
    const testEntries = all.filter(([k]) => k.startsWith('test.')).map(([k, v]) => [k.slice(5), v]);
    const costKeys = ['cost', 'cost_currency', 'cost_incoterm', 'quoted_on', 'cost_note'];
    const row = toRow(all.filter(([k]) => !k.startsWith('test.') && !costKeys.includes(k)), ['price', 'monthly_t', 'moq_t']);
    const test = Object.fromEntries(Object.entries(toRow(testEntries, testEntries.map(([k]) => k))).filter(([, v]) => v != null));
    row.test = Object.keys(test).length ? test : null;
    let offerId = Number(ds.id);
    if (ds.id.startsWith('new:')) {
      const { data, error } = await sb.from('offers').insert({ ...row, supplier_id: Number(ds.id.slice(4)) }).select('id').single();
      if (error) return toast(t('error', error.message), true);
      offerId = data.id;
    } else if (!await write(sb.from('offers').update(row).eq('id', offerId))) return;
    const before = db.offers.find((x) => x.id === offerId)?.stage;
    if (SEALS[row.stage] && row.stage !== before) ui.stamp = offerId; // play the stamp once on the next render
    if (can('can_costs')) {
      const c = toRow(all.filter(([k]) => costKeys.includes(k)), ['cost']);
      if (c.cost != null || db.costs[offerId]) {
        if (!await write(sb.from('offer_costs').upsert({ offer_id: offerId, cost: c.cost, currency: c.cost_currency || 'KRW', incoterm: c.cost_incoterm || 'EXW', quoted_on: c.quoted_on, note: c.cost_note }))) return;
      }
    }
    refresh();
    return;
  }
  if (kind === 'task') {
    const row = toRow(fd.entries(), ['priority', 'supplier_id']);
    if (!row.title_ko && !row.title_zh) return toast(t('f.title_ko') + ' / ' + t('f.title_zh'), true);
    const op = ds.id === 'new' ? sb.from('tasks').insert({ ...row, created_by: me }) : sb.from('tasks').update(row).eq('id', Number(ds.id));
    if (await write(op)) refresh();
  }
}

// ── boot ──
(async function boot() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !window.supabase) return show(() => notice(t('setup.title'), t('setup.body'), false));
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  addEventListener('hashchange', () => { ui.editing = null; route(); });
  sb.auth.onAuthStateChange((_event, session) => { setTimeout(() => onSession(session), 0); }); // defer: no Supabase calls inside the callback
})();
