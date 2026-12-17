const APP_VERSION = '17 Dec 2026 · 7';
// Goals app. Plain JavaScript, no build step.
// Data is kept on this device (preview) or in Supabase when config.js is filled in.
{
const D = window.NS_DATA;
const FOOD = Object.fromEntries(D.FOODS.map(x => [x.id, x]));
const KEY = 'nutrisini.v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const today = () => ds(new Date());
const monday = s => { const d = pd(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return ds(d); };
const weekDays = s => { const m = monday(s); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(m, i)); };
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const nice = s => { const d = pd(s); return `${DOW[(d.getDay() + 6) % 7]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const r0 = n => Math.round(n), r1 = n => Math.round(n * 10) / 10;
const uid = () => Math.random().toString(36).slice(2, 9);
const rupee = n => '₹' + Math.round(n).toLocaleString('en-IN');

// ---------- store ----------
let S, mem = null;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { }
  return mem;
}
function save() {
  try { localStorage.setItem(cloud.on ? KEY + '.' + S.me : KEY, JSON.stringify(S)); } catch (e) { mem = S; }
  if (cloud.on && S?.cloud) { try { localStorage.setItem(KEY + '.dirty.' + S.me, '1'); } catch (e) { } cloud.queue(); }
}
function seed() {
  const s = {
    v: 1,
    users: [
      { id: 'u1', name: 'Nidhi', email: '', role: 'admin' },
      { id: 'u2', name: 'sdmkvb', email: '', role: 'member' },
    ],
    me: 'u1',
    profiles: {
      u1: { sex: 'female', birthYear: '', height: '', activity: 'sedentary', diet: 'veg-egg', goal: 'lose' },
      u2: { sex: 'male', birthYear: '', height: '', activity: 'sedentary', diet: 'veg-egg', goal: 'lose' },
    },
    weights: { u1: [], u2: [] },
    menus: { home: {}, personal: { u1: {}, u2: {} } },
    logs: { u1: {}, u2: {} },
    acts: { u1: {}, u2: {} },
    goals: {
      u1: [
        { id: uid(), title: 'Drink 8 glasses of water', period: 'daily', done: {} },
        { id: uid(), title: 'Walk 30 minutes', period: 'daily', done: {} },
        { id: uid(), title: 'Fruit with vitamin C (amla, guava, orange)', period: 'daily', done: {} },
        { id: uid(), title: 'Oil massage for hair', period: 'weekly', done: {} },
        { id: uid(), title: 'Lose 2 kg', period: 'monthly', done: {} },
        { id: uid(), title: 'Reach a healthy BMI', period: 'lifetime', done: {} },
      ],
      u2: [],
    },
    bought: {},
    purchases: [],
  };
  // sample home menu for this week from templates
  const order = ['nk', 'protein', 'bengali', 'light', 'south', 'ragi', 'bidar'];
  weekDays(today()).forEach((d, i) => applyTemplate(s.menus.home, d, order[i]));
  return s;
}
const allTemplates = () => [...((S && S.utemplates) || []), ...D.TEMPLATES];
const allFoods = () => [...D.FOODS, ...((S && S.cfoods) || [])];
function syncFoods() { for (const x of (S && S.cfoods) || []) FOOD[x.id] = x; }
function applyTemplate(menu, date, tid) {
  const t = (tid && (S?.utemplates || []).find(x => x.id === tid)) || D.TEMPLATES.find(x => x.id === tid); if (!t) return;
  menu[date] = {};
  for (const [slot, items] of Object.entries(t.day)) menu[date][slot] = items.map(([f, q]) => ({ f, q }));
}

// ---------- ui state ----------
const ui = { cf: {}, ef: { item: '', amt: '', cat: 'Food and eating out', date: '', split: false, with: [], mode: 'equal', vals: {} }, exp: 'mine', expMonth: today().slice(0, 7), calc: '', split: 2, prefill: '', plan: 'home', planDate: today(), planView: 'week', logDate: today(), gPeriod: 'daily', groc: 'list', grocWeek: today(), month: today().slice(0, 7), sheet: null, q: '', grp: 'All' };
const me = () => S.users.find(u => u.id === S.me) || S.users[0];
const isAdmin = () => me().role === 'admin';
const prof = (id = S.me) => S.profiles[id] || (S.profiles[id] = { sex: 'female', activity: 'sedentary', diet: 'veg-egg', goal: 'lose' });
const latestW = (id = S.me) => { const w = (S.weights[id] || []).slice().sort((a, b) => a.date < b.date ? -1 : 1); return w.length ? w[w.length - 1].kg : null; };
const menuOf = (type, id = S.me) => type === 'home' ? S.menus.home : (S.menus.personal[id] || (S.menus.personal[id] = {}));

// ---------- nutrition maths ----------
function targets(id = S.me) {
  const p = prof(id), sex = p.sex === 'male' ? 'male' : 'female';
  const h = +p.height / 100, w = +latestW(id), age = p.birthYear ? new Date().getFullYear() - +p.birthYear : 30;
  const ready = h > 0 && w > 0;
  const bmi = ready ? w / (h * h) : null;
  const calcW = ready ? (bmi > 23 ? 22.9 * h * h : w) : D.REF_WEIGHT[sex];
  const perKg = D.KCAL_PER_KG[sex][p.activity] || D.KCAL_PER_KG[sex].sedentary;
  const tw = +p.targetW || 0;
  let kcal, protein, basis;
  if (tw > 0) {
    // eat for the target weight (ICMR kcal per kg x target weight)
    kcal = Math.max(1000, perKg * tw); protein = 1.0 * tw; basis = 'target';
  } else {
    kcal = perKg * calcW; if (p.goal === 'lose') kcal = Math.max(1000, kcal - 500);
    protein = (p.goal === 'lose' ? 1.0 : 0.83) * calcW; basis = 'current';
  }
  if (+p.kcalCustom > 0) kcal = +p.kcalCustom;
  if (+p.proteinCustom > 0) protein = +p.proteinCustom;
  const weeks = tw > 0 && w > tw ? Math.ceil((w - tw) / 0.5) : 0;
  let bmr = null;
  if (ready) {
    const eq = sex === 'female'
      ? (age < 30 ? [14.818, 486.6] : age < 60 ? [8.126, 845.6] : [9.082, 658.5])
      : (age < 30 ? [15.057, 692.2] : age < 60 ? [11.472, 873.1] : [11.711, 587.7]);
    bmr = (eq[0] * w + eq[1]) * 0.9;
  }
  const t = { kcal, protein }, rec = {}, tmax = {};
  for (const [k, v] of Object.entries(D.MICRO_TARGETS[sex])) t[k] = v[0];
  Object.assign(rec, t);
  applyCustom(t, tmax, p.tc);
  return { ready, bmi, bmr, w, calcW, t, tmax, rec, tw, weeks, basis, ear: D.MICRO_TARGETS[sex], custom: !!(p.tc && Object.keys(p.tc).length) };
}
function applyCustom(t, tmax, tc) {
  for (const [k, v] of Object.entries(tc || {})) { if (+v.min > 0) t[k] = +v.min; if (+v.max > 0) { tmax[k] = +v.max; if (!(+v.min > 0)) t[k] = +v.max; } else delete tmax[k]; }
}
// Targets for the shared home menu: the home menu's own kcal/protein if set, else the viewer's
function homeTargets() {
  const T = targets(), t = { ...T.t }, tmax = { ...T.tmax }; applyCustom(t, tmax, S.homeT);
  return { ...T, t, tmax, home: !!(S.homeT && Object.keys(S.homeT).length) };
}
const tRange = (T, k, unit) => r0(T.t[k]) + (T.tmax?.[k] ? '–' + r0(T.tmax[k]) : '') + (unit ? ' ' + unit : '');
const tMet = (T, k, v) => { const lo = T.t[k] || 0, hi = T.tmax?.[k]; if (!lo) return false; if (hi) return v >= lo * 0.95 && v <= hi * 1.05; return k === 'kcal' ? v >= lo * 0.9 && v <= lo * 1.1 : v >= lo * 0.9; };
const bmiLabel = b => b < 18.5 ? 'Underweight' : b < 23 ? 'Healthy range' : b < 25 ? 'Overweight' : 'Obese range';
function sum(items) {
  const t = Object.fromEntries(D.NKEYS.map(k => [k, 0]));
  for (const it of items || []) { const fd = FOOD[it.f]; if (!fd) continue; for (const k of D.NKEYS) t[k] += fd.n[k] * it.q; }
  return t;
}
const dayItems = day => Object.values(day || {}).flat();
const burnt = (date, id = S.me) => ((S.acts[id] || {})[date] || []).reduce((a, x) => a + x.kcal, 0);

// ---------- balanced preset day ----------
const SCORE_KEYS = ['protein', 'iron', 'zinc', 'calcium', 'vitA', 'vitC', 'folate', 'b12', 'omega3', 'fibre'];
function dayScore(tot, T) {
  let sc = 0;
  for (const k of SCORE_KEYS) { const t = k === 'fibre' ? 30 : T.t[k]; if (t) sc += Math.min(1, tot[k] / t); }
  const over = tot.kcal - T.t.kcal;
  if (over > 0) sc -= over / 150;
  return sc;
}
const BOOST = [['amla', 'midmorning'], ['guava', 'midmorning'], ['papaya', 'midmorning'], ['orange', 'midmorning'], ['agasi', 'lunch'], ['pumpkin', 'snack'], ['walnuts', 'snack'], ['almonds', 'snack'], ['curd', 'lunch'], ['majjige', 'snack'], ['milk', 'snack'], ['chanaroast', 'snack'], ['salad', 'dinner'], ['kosambari', 'lunch'], ['menthya', 'dinner'], ['usli', 'dinner']];
const GRAINS = ['jolada', 'chapati', 'rice', 'ragimudde', 'dosa', 'idli', 'ragidosa'];
function balancedDay(date, T) {
  const n = Math.floor(pd(date) / 864e5);
  const ranked = D.TEMPLATES.map(t => {
    const day = {}; for (const [k, items] of Object.entries(t.day)) day[k] = items.map(([f, q]) => ({ f, q }));
    return { day, sc: dayScore(sum(dayItems(day)), T) };
  }).sort((a, b) => b.sc - a.sc);
  const pick = ranked[n % Math.min(4, ranked.length)];
  const day = JSON.parse(JSON.stringify(pick.day));
  // trim grains if well over the calorie target
  for (let guard = 0; guard < 6 && sum(dayItems(day)).kcal > T.t.kcal + 120; guard++) {
    let done = false;
    for (const k of ['dinner', 'lunch', 'breakfast']) for (const it of day[k] || []) if (!done && GRAINS.includes(it.f) && it.q > 1) { it.q -= 1; done = true; }
    if (!done) break;
  }
  // add nutrient boosters while they help and calories allow
  for (let step = 0; step < 5; step++) {
    const tot = sum(dayItems(day)), base = dayScore(tot, T);
    let best = null;
    for (const [f, slot] of BOOST) {
      if ((day[slot] || []).some(x => x.f === f) || dayItems(day).some(x => x.f === f)) continue;
      if (tot.kcal + FOOD[f].n.kcal > T.t.kcal + 60) continue;
      const t2 = sum([...dayItems(day), { f, q: 1 }]), gain = dayScore(t2, T) - base;
      if (gain > 0.04 && (!best || gain > best.gain)) best = { f, slot, gain };
    }
    if (!best) break;
    (day[best.slot] = day[best.slot] || []).push({ f: best.f, q: 1 });
  }
  return day;
}

// ---------- icons ----------
const I = {
  today: '<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
  plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  log: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M9 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
  goals: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  groc: '<path d="M5 8h14l-1.5 11a2 2 0 0 1-2 1.7h-7A2 2 0 0 1 6.5 19Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M7 6l8-3 2 3"/><circle cx="16.5" cy="15" r="1.2"/>',
};
const svgI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const deco = `<svg class="deco" viewBox="0 0 190 110" aria-hidden="true"><g fill="none" stroke-width="10">
<path d="M20 110V80a40 40 0 0 1 80 0v30" stroke="var(--clay)" opacity=".55"/>
<path d="M35 110V80a25 25 0 0 1 50 0v30" stroke="var(--mustard)" opacity=".7"/>
<path d="M50 110V80a10 10 0 0 1 20 0v30" stroke="var(--sage)"/></g>
<circle cx="150" cy="42" r="20" fill="var(--mustard)" opacity=".75"/>
<g stroke="var(--mustard)" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M150 8v8M150 68v8M116 42h8M176 42h8M126 18l6 6M168 60l6 6M126 66l6-6M168 24l6-6"/></g>
<path d="M110 110c10-24 30-30 44-22M130 110c6-14 18-18 30-14" fill="none" stroke="var(--sage)" stroke-width="3" stroke-linecap="round"/></svg>`;

const TABS = [['home', 'Home', 'today'], ['menu', 'Menu', 'plan'], ['calories', 'Calories', 'log'], ['groceries', 'Groceries', 'groc'], ['expenses', 'Expenses', 'wallet'], ['goals', 'Goals', 'goals']];
const route = () => { const h = location.hash.slice(1); return TABS.some(t => t[0] === h) || h === 'me' ? h : 'home'; };

// ---------- pieces ----------
function header(title, sub, hi) {
  return `<header class="top">${deco}<a class="avatar" href="#me" aria-label="Profile and settings">${svgI('me')}</a><div class="hi">${esc(hi || '')}</div><h1>${esc(title)}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</header>`;
}
function ring(val, max, color, big, small) {
  const R = 52, C = 2 * Math.PI * R, p = Math.min(1, max ? val / max : 0);
  return `<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--bg)" stroke-width="11"/>
  ${p > 0 ? `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C * p} ${C}"/>` : ""}</svg>
  <div class="in"><b>${big}</b><span>${small}</span></div></div>`;
}
function bars(tot, T, keys) {
  return keys.map(k => {
    const n = D.NUTRIENTS.find(x => x[0] === k), tgt = T.t[k] || 0, v = tot[k] || 0, p = tgt ? v / tgt : 0;
    const ear = T.ear[k] ? T.ear[k][1] : 0;
    const cls = p > 1.6 && k !== 'vitC' ? 'over' : (ear && v < ear) ? 'low' : '';
    return `<div class="bar"><span>${n[3]}</span><div class="track"><div class="fill ${cls}" style="width:${Math.min(100, p * 100)}%"></div></div><span class="v">${r1(v)} / ${T.tmax?.[k] ? r0(tgt) + '–' + r0(T.tmax[k]) : r1(tgt)}${n[2] === 'kcal' ? '' : ' ' + n[2]}</span></div>`;
  }).join('');
}
// ---- Portions: let people pick an amount in the unit they think in ----
const nq = t => t.toLowerCase().replace(/oo/g, 'u').replace(/ee/g, 'i').replace(/aa/g, 'a').replace(/w/g, 'v').replace(/['’]/g, '');
const VOL = { katori: 150, bowl: 200, cup: 200, glass: 250, tbsp: 15, tsp: 5 };
const unitCache = {};
function units(fd) {
  if (unitCache[fd.id + fd.serving]) return unitCache[fd.id + fd.serving];
  const sv = fd.serving.trim(), m = sv.match(/^(\d+(?:\.\d+)?)\s+(.+)$/), out = [];
  const n = m ? +m[1] : (/^half\b/i.test(sv) ? 0.5 : 1), word = ((m ? m[2] : sv.replace(/^half\s*/i, '')) || sv).replace(/\s*\([^)]*\)\s*/g, ' ').trim() || sv;
  const isG = /^(g|ml)$/i.test(word);
  const countable = /piece|slice|roti|chapati|phulka|poori|puri|dosa|idli|vada|paratha|egg|biscuit|cookie|laddu|samosa|grape|date|almond|halves|papad|crisps|kulcha|naan|bhakri|rotti|thepla|bun|pav|wrap|roll|burger|sandwich|puff|muffin|pancake|uttapam|bonda|kachori|momos|modak|sub\b|bar\b|fruit|cob/i.test(word);
  out.push({ u: word, per: n, step: isG ? 10 : countable ? 1 : 0.5 });
  const vw = Object.keys(VOL).find(k => new RegExp('^' + k + 's?\\b', 'i').test(word));
  if (vw) for (const [k, ml] of Object.entries(VOL)) { if (k === vw) continue; const per = n * VOL[vw] / ml; if (per >= 0.25 && per <= 20) out.push({ u: k, per: Math.round(per * 100) / 100, step: 0.5 }); }
  if (fd.group === 'Fruit' && vw) out.push({ u: 'small pieces', per: n * 8, step: 1 });
  const g = !isG && sv.match(/(\d+(?:\.\d+)?)\s*(g|ml)\b/i); if (g) out.push({ u: g[2].toLowerCase(), per: +g[1], step: 10 });
  return (unitCache[fd.id + fd.serving] = out);
}
const fmtAmt = a => String(Math.round(a * 100) / 100);
function portionText(fd, it) {
  if (it.u != null && it.a != null) return fmtAmt(it.a) + ' ' + it.u;
  const u = units(fd)[0]; return fmtAmt(u.per * it.q) + ' ' + u.u;
}

const MICRO = ['iron', 'zinc', 'vitA', 'vitC', 'folate', 'b12', 'vitD', 'calcium', 'omega3'];
function itemRow(it, ctx, i, slot, editable) {
  const fd = FOOD[it.f]; if (!fd) return '';
  return `<div class="item"><div class="nm">${esc(fd.name)}<small>${esc(portionText(fd, it))} · ${r0(fd.n.kcal * it.q)} kcal · ${r1(fd.n.protein * it.q)} g protein</small></div>
  ${editable ? `<div class="qty"><button data-a="qty" data-ctx="${ctx}" data-slot="${slot}" data-i="${i}" data-d="-0.5" aria-label="Less">−</button><span>${fmtAmt(it.u != null ? it.a : units(fd)[0].per * it.q)}</span><button data-a="qty" data-ctx="${ctx}" data-slot="${slot}" data-i="${i}" data-d="0.5" aria-label="More">+</button></div>` : ''}</div>`;
}

// ---------- views ----------
function vHome() {
  const d = today(), T = targets();
  const eaten = sum(dayItems((S.logs[S.me] || {})[d])), b = burnt(d);
  const left = T.t.kcal - eaten.kcal + b;
  const hr = new Date().getHours();
  const hi = (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening') + ', ' + me().name;
  const doy = Math.floor((pd(d) - new Date(pd(d).getFullYear(), 0, 0)) / 864e5);
  const quote = D.QUOTES[doy % D.QUOTES.length];
  const daily = (S.goals[S.me] || []).filter(g => g.period === 'daily');
  const others = (S.goals[S.me] || []).filter(g => g.period !== 'daily' && g.period !== 'lifetime');
  const doneN = daily.filter(g => g.done[d]).length;
  return header(nice(d), '', hi) + `<main>
  <section class="quote"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><p>${esc(quote)}</p><span class="small">Thought for today</span></section>
  ${T.ready ? '' : `<div class="note">Using ICMR reference values for now. <a href="#me">Add your height and weight</a> for your own targets.</div>`}
  <section class="card"><div class="spread"><h2>Today's intake</h2><a class="small" href="#calories">Add food</a></div><div class="rings" style="margin-top:6px">
    <div>${ring(eaten.kcal, T.t.kcal, 'var(--clay)', r0(eaten.kcal), 'of ' + tRange(T, 'kcal', 'kcal'))}<div class="small" style="margin-top:4px">Calories</div></div>
    <div>${ring(eaten.protein, T.t.protein, 'var(--sage)', r0(eaten.protein) + ' g', 'of ' + tRange(T, 'protein', 'g'))}<div class="small" style="margin-top:4px">Protein</div></div></div>
    <div class="stats"><div><b>${r0(b)}</b>burnt</div><div><b>${r0(Math.max(0, left))}</b>kcal left</div><div><b>${r0(eaten.fibre)} g</b>fibre</div></div></section>
  <section class="card"><div class="spread"><h2>Daily targets</h2><button class="btn soft sm" data-a="tsheet" data-v="me">Edit</button></div>
    <p class="small" style="margin:-4px 0 4px">${T.custom ? 'Includes targets you set yourself.' : T.tw ? `Set for your target weight of ${T.tw} kg.` : 'Set from ICMR-NIN 2020.'} Yellow means still below the average need.</p>${bars(eaten, T, ['kcal', 'protein', ...MICRO])}</section>
  <section class="card"><div class="spread"><h2>Today's goals</h2><span class="muted">${doneN} of ${daily.length} done</span></div>
  <div class="prog"><div style="width:${daily.length ? doneN / daily.length * 100 : 0}%"></div></div>
  <div style="margin-top:6px">${daily.length ? daily.map(g => goalRow(g)).join('') : '<div class="empty">No daily goals yet.</div>'}</div>
  ${others.length ? `<h3 style="margin:14px 0 4px">This week and month</h3>${others.map(g => goalRow(g)).join('')}` : ''}
  <a class="small" href="#goals">All goals</a></section></main>`;
}

function vPlan() {
  const menu = menuOf(ui.plan), d = ui.planDate, T = ui.plan === 'home' ? homeTargets() : targets();
  if (ui.plan === 'home' && d >= today() && !dayItems(menu[d]).length && !(S.presetSkip || {})[d]) { menu[d] = balancedDay(d, T); save(); }
  const day = menu[d] || {};
  const logD = (S.logs[S.me] || {})[d] || {};
  const tot = sum(dayItems(day));
  const wk = weekDays(d);
  let cal = '';
  if (ui.planView === 'week') {
    cal = `<div class="spread"><button class="icon-btn" data-a="pweek" data-d="-7" aria-label="Previous week">‹</button><b>${nice(wk[0])} – ${nice(wk[6])}</b><button class="icon-btn" data-a="pweek" data-d="7" aria-label="Next week">›</button></div>
    <div class="week">${wk.map((x, i) => `<button class="day ${x === d ? 'on' : ''} ${dayItems(menu[x]).length ? 'has' : ''}" data-a="pday" data-date="${x}"><small>${DOW[i]}</small><b>${pd(x).getDate()}</b><i></i></button>`).join('')}</div>`;
  } else {
    const [y, m] = ui.month.split('-').map(Number), first = new Date(y, m - 1, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<button class="out" tabindex="-1"></button>');
    for (let i = 1; i <= days; i++) { const x = `${y}-${pad(m)}-${pad(i)}`; cells.push(`<button class="${x === d ? 'on' : ''} ${dayItems(menu[x]).length ? 'has' : ''}" data-a="pday" data-date="${x}">${i}</button>`); }
    cal = `<div class="spread"><button class="icon-btn" data-a="pmonth" data-d="-1" aria-label="Previous month">‹</button><b>${MON[m - 1]} ${y}</b><button class="icon-btn" data-a="pmonth" data-d="1" aria-label="Next month">›</button></div>
    <div class="month">${DOW.map(x => `<div class="h">${x[0]}</div>`).join('')}${cells.join('')}</div>`;
  }
  return header('Menu', ui.plan === 'home' ? 'Everyone sees this menu. A balanced Indian day is filled in for you. Edit it freely.' : 'Your own menu, just for you. Egg and outside food welcome.') + `<main>
  <div class="seg" style="margin-bottom:12px"><button class="${ui.plan === 'home' ? 'on' : ''}" data-a="ptype" data-v="home">Home menu</button><button class="${ui.plan === 'personal' ? 'on' : ''}" data-a="ptype" data-v="personal">My menu</button></div>
  <section class="card"><div class="chips" style="margin-bottom:8px"><button class="chip ${ui.planView === 'week' ? 'on' : ''}" data-a="pview" data-v="week">Week</button><button class="chip ${ui.planView === 'month' ? 'on' : ''}" data-a="pview" data-v="month">Month</button></div>${cal}</section>
  ${(() => { const planned = wk.map(x => sum(dayItems(menu[x]))).filter(t => t.kcal > 0); return planned.length ? `<section class="card"><div class="spread"><h3>Week average</h3><span class="muted">${planned.length} day${planned.length > 1 ? 's' : ''} planned</span></div><div class="stats"><div><b>${r0(planned.reduce((a, t) => a + t.kcal, 0) / planned.length)}</b>kcal a day</div><div><b>${r0(planned.reduce((a, t) => a + t.protein, 0) / planned.length)} g</b>protein a day</div><div><b>${tRange(T, 'kcal')}</b>${ui.plan === 'home' ? 'home menu target' : 'your target'}</div></div></section>` : ''; })()}
  <section class="card"><div class="spread"><h2>${nice(d)}</h2><span class="muted">${r0(tot.kcal)} kcal · ${r0(tot.protein)} g protein</span></div>
  <div class="met">${['kcal', 'protein', ...MICRO].map(k => { const n = D.NUTRIENTS.find(x => x[0] === k), p = T.t[k] ? tot[k] / T.t[k] : 0, ok = tMet(T, k, tot[k] || 0); return `<span class="mchip ${ok ? 'ok' : p < 0.5 ? 'low' : ''}">${ok ? '✓ ' : ''}${n[3]} ${r0(p * 100)}%</span>`; }).join('')}</div>
  <p class="small" style="margin-top:4px">Green means this day's menu meets that target. Add or swap dishes to fill the gaps.</p>
  <div class="spread" style="margin-top:6px"><span class="small">${ui.plan === 'home' ? (T.home ? `Home menu target: ${tRange(T, 'kcal', 'kcal')} · ${tRange(T, 'protein', 'g')} protein` : 'Home menu uses your own targets.') : `Your target: ${tRange(T, 'kcal', 'kcal')} · ${tRange(T, 'protein', 'g')} protein`}</span><button class="btn soft sm" data-a="tsheet" data-v="${ui.plan === 'home' ? 'home' : 'me'}">Set targets</button></div>
  ${D.SLOTS.map(([k, lab]) => `<div class="slot"><div class="slot-h"><h3>${lab}</h3><button class="btn sm ghost" data-a="addfood" data-ctx="plan" data-slot="${k}">+ Add</button></div>
    ${(day[k] || []).length ? day[k].map((it, i) => { const src = ui.plan + ':' + k + ':' + i + ':' + it.f, on = (logD[k] || []).some(x => x.src === src); return `<div class="eatrow"><input type="checkbox" class="tick" data-c="eat" data-slot="${k}" data-i="${i}" ${on ? 'checked' : ''} aria-label="Ate ${esc(FOOD[it.f]?.name)}">${itemRow(it, 'plan', i, k, true)}</div>`; }).join('') : '<div class="empty">Nothing planned</div>'}</div>`).join('')}
  <p class="small">Tick what you ate. It goes straight to your Calories tab.</p>
  <div class="row" style="margin-top:12px"><button class="btn soft sm" data-a="preset">Balanced preset</button><button class="btn soft sm" data-a="tplsheet">Use a template</button><button class="btn soft sm" data-a="savetplsheet">Save as template</button><button class="btn soft sm" data-a="copyweek">Copy day to whole week</button><button class="btn soft sm" data-a="copymonth">Copy week to next 3 weeks</button><button class="btn ghost sm" data-a="clearday">Clear day</button></div></section>
  </main>`;
}

function vLog() {
  const d = ui.logDate, log = (S.logs[S.me] || {})[d] || {}, T = targets();
  const tot = sum(dayItems(log)), acts = (S.acts[S.me] || {})[d] || [];
  const w = latestW() || D.REF_WEIGHT[prof().sex === 'male' ? 'male' : 'female'];
  return header('Calories', `Food eaten and calories burnt. Only ${esc(me().name)} sees this.`) + `<main>
  <section class="card"><div class="spread"><button class="icon-btn" data-a="lday" data-d="-1" aria-label="Previous day">‹</button><b>${d === today() ? 'Today' : nice(d)}</b><button class="icon-btn" data-a="lday" data-d="1" aria-label="Next day">›</button></div>
  <div class="stats"><div><b>${r0(tot.kcal)}</b>eaten</div><div><b>${r0(burnt(d))}</b>burnt</div><div><b>${r0(tot.protein)} g</b>protein</div></div></section>
  <section class="card">${D.SLOTS.map(([k, lab]) => `<div class="slot"><div class="slot-h"><h3>${lab}</h3><button class="btn sm ghost" data-a="addfood" data-ctx="log" data-slot="${k}">+ Add</button></div>
    ${(log[k] || []).length ? log[k].map((it, i) => itemRow(it, 'log', i, k, true)).join('') : `<div class="row"><button class="chip" data-a="copyplan" data-src="home" data-slot="${k}">Ate home menu</button><button class="chip" data-a="copyplan" data-src="personal" data-slot="${k}">Ate my menu</button></div>`}</div>`).join('')}</section>
  <section class="card"><h2>Calories burnt</h2>
    ${acts.length ? `<div class="list">${acts.map((a, i) => `<div class="li"><span>${esc(a.a)} · ${a.min} min</span><span>${r0(a.kcal)} kcal <button class="icon-btn" data-a="delact" data-i="${i}" aria-label="Remove">×</button></span></div>`).join('')}</div>` : '<div class="empty">No activity logged yet.</div>'}
    <form id="actform" class="grid2" style="margin-top:10px">
      <label class="f">Activity<select id="actname">${D.ACTIVITIES.map(([n]) => `<option>${n}</option>`).join('')}</select></label>
      <label class="f">Minutes<input id="actmin" type="number" inputmode="numeric" min="1" value="30"></label>
      <label class="f">Calories (auto, editable)<input id="actkcal" type="number" inputmode="numeric" min="0" placeholder="${r0(4.3 * w * 0.5)}"></label>
      <div style="align-self:end"><button class="btn" style="width:100%">Add</button></div></form>
    <p class="small">Auto calories use standard MET values × your weight × time.</p></section>
  <section class="card"><h2>Nutrients today</h2>${bars(tot, T, ['kcal', 'protein', ...MICRO])}</section></main>`;
}

function pkey(period, d = today()) {
  if (period === 'daily') return d;
  if (period === 'weekly') return monday(d);
  if (period === 'monthly') return d.slice(0, 7);
  return 'life';
}
function streak(g) {
  let n = 0, d = today();
  if (!g.done[d]) d = addDays(d, -1);
  while (g.done[d]) { n++; d = addDays(d, -1); }
  return n;
}
function goalRow(g) {
  const k = pkey(g.period), on = !!g.done[k], st = g.period === 'daily' ? streak(g) : 0;
  return `<div class="goal ${on ? 'done' : ''}"><input type="checkbox" class="tick" data-c="tick" data-id="${g.id}" ${on ? 'checked' : ''} aria-label="${esc(g.title)}"><div class="t">${esc(g.title)}${st > 1 ? `<div class="streak">${st}-day streak</div>` : ''}</div></div>`;
}
function vGoals() {
  const P = [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['lifetime', 'Lifetime']];
  const gs = (S.goals[S.me] || []).filter(g => g.period === ui.gPeriod);
  const done = gs.filter(g => g.done[pkey(g.period)]).length;
  const lbl = { daily: 'today', weekly: 'this week', monthly: 'this month', lifetime: 'so far' }[ui.gPeriod];
  return header('Goals', 'Small ticks, big changes.') + `<main>
  <div class="chips" style="margin-bottom:12px">${P.map(([k, l]) => `<button class="chip ${ui.gPeriod === k ? 'on' : ''}" data-a="gper" data-v="${k}">${l}</button>`).join('')}</div>
  <section class="card"><div class="spread"><h2>${P.find(p => p[0] === ui.gPeriod)[1]} goals</h2><span class="muted">${done} of ${gs.length} done ${lbl}</span></div>
  <div class="prog"><div style="width:${gs.length ? done / gs.length * 100 : 0}%"></div></div>
  <div style="margin-top:8px">${gs.length ? gs.map(g => `<div class="spread">${goalRow(g)}<button class="icon-btn" data-a="delgoal" data-id="${g.id}" aria-label="Delete goal">×</button></div>`).join('') : '<div class="empty">No goals here yet.</div>'}</div>
  <form id="goalform" class="row" style="margin-top:12px"><input id="goaltitle" placeholder="Add a ${ui.gPeriod} goal" style="flex:1"><button class="btn">Add</button></form></section></main>`;
}

function vGroc() {
  const L = S.glists || (S.glists = []);
  const pending = L.flatMap(l => l.items.filter(x => x.done && !x.asked).map(x => x.t));
  return header('Groceries', 'Your shopping lists, shared with everyone.') + `<main>
  ${pending.length ? `<section class="note"><b>${pending.length} item${pending.length > 1 ? 's' : ''} bought.</b> Add an expense for ${esc(pending.slice(0, 3).join(', '))}${pending.length > 3 ? '…' : ''}?
    <div class="row" style="margin-top:8px"><button class="btn sm" data-a="gexp">Add expense</button><button class="btn sm ghost" data-a="gnot">Not now</button></div></section>` : ''}
  <section class="card"><h2>Create a list</h2><form id="glform" class="row"><input id="glname" placeholder="Weekly vegetables" style="flex:1" required><button class="btn">Create</button></form></section>
  ${L.length ? L.map(l => { const done = l.items.filter(x => x.done).length; return `<section class="card"><div class="spread"><h2>${esc(l.name)}</h2><span class="muted">${done} of ${l.items.length}</span></div>
    ${l.items.map(x => `<div class="goal ${x.done ? 'done' : ''}"><input type="checkbox" class="tick" data-c="gitem" data-l="${l.id}" data-id="${x.id}" ${x.done ? 'checked' : ''} aria-label="${esc(x.t)}"><div class="t">${esc(x.t)}</div><button class="icon-btn" data-a="gdelitem" data-l="${l.id}" data-id="${x.id}" aria-label="Remove item">×</button></div>`).join('') || '<div class="empty">No items yet.</div>'}
    <form class="row gaddform" data-l="${l.id}" style="margin-top:8px"><input name="t" placeholder="Add item, e.g. Toor dal 1 kg" style="flex:1" required><button class="btn soft">Add</button></form>
    <div class="row" style="margin-top:8px">${done ? `<button class="btn ghost sm" data-a="gclear" data-l="${l.id}">Remove ticked</button>` : ''}<button class="btn ghost sm" data-a="gdellist" data-l="${l.id}">Delete list</button></div></section>`; }).join('') : '<section class="card"><div class="empty">No lists yet. Create one above.</div></section>'}</main>`;
}

function vMe() {
  const p = prof(), T = targets(), ws = (S.weights[S.me] || []).slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const sel = (id, opts, v) => `<select id="${id}" data-c="prof">${opts.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return header(me().name, (isAdmin() ? 'Admin' : 'Member') + ' · profile and settings') + `<main>
  <section class="card"><h2>Your numbers</h2>
    ${T.ready ? `<div class="grid2"><div><div class="big">${r1(T.bmi)}</div><div class="muted">BMI · ${bmiLabel(T.bmi)}</div></div><div><div class="big">${r0(T.bmr)}</div><div class="muted">BMR, kcal at rest</div></div>
    <div><div class="big">${r0(T.t.kcal)}</div><div class="muted">daily calorie target</div></div><div><div class="big">${r0(T.t.protein)} g</div><div class="muted">daily protein</div></div></div>
    <p class="small">Indian BMI ranges: healthy 18.5 to 22.9, overweight from 23, obese from 25. ${T.tw ? `Targets are set for your target weight of ${T.tw} kg.` : `${T.bmi > 23 ? `Targets use a healthy-range weight of ${r1(T.calcW)} kg. ` : ''}${p.goal === 'lose' ? 'Weight-loss mode takes 500 kcal off, never below 1,000 kcal.' : ''}`}</p>`
      : '<p class="muted">Add your height and weight below to see BMI, BMR and your targets.</p>'}</section>
  <section class="card"><h2>Profile</h2><div class="grid2">
    <label class="f">Sex${sel('p_sex', [['female', 'Female'], ['male', 'Male']], p.sex)}</label>
    <label class="f">Birth year<input id="p_birthYear" data-c="prof" type="number" inputmode="numeric" placeholder="1995" value="${esc(p.birthYear)}"></label>
    <label class="f">Height (cm)<input id="p_height" data-c="prof" type="number" inputmode="decimal" placeholder="160" value="${esc(p.height)}"></label>
    <label class="f">Activity${sel('p_activity', [['sedentary', 'Mostly sitting'], ['moderate', 'Moderately active'], ['heavy', 'Very active']], p.activity)}</label>
    <label class="f">Diet${sel('p_diet', [['veg', 'Vegetarian'], ['veg-egg', 'Vegetarian + egg']], p.diet)}</label>
    <label class="f">Goal${sel('p_goal', [['lose', 'Lose weight'], ['maintain', 'Maintain']], p.goal)}</label></div></section>
  <section class="card"><h2>My daily targets</h2><p class="small">Set a target weight and your calories and protein are worked out for it (ICMR kcal per kg × target weight, 1 g protein per kg). You can also set your own numbers or ranges.</p><div class="grid2">
    <label class="f">Target weight (kg)<input id="p_targetW" data-c="prof" type="number" inputmode="decimal" step="0.5" placeholder="60" value="${esc(p.targetW || '')}"></label>
    <div class="f"><span>Time to goal</span><b style="font-size:18px">${T.weeks ? `about ${T.weeks} weeks` : '–'}</b><span class="small">${T.weeks ? 'at a safe 0.5 kg a week' : ''}</span></div>
    <div class="f" style="grid-column:1/-1"><span>Now: ${tRange(T, 'kcal', 'kcal')} · ${tRange(T, 'protein', 'g')} protein</span><button class="btn soft sm" data-a="tsheet" data-v="me" style="justify-self:start;margin-top:4px">Edit daily targets</button></div></div></section>
  <section class="card"><h2>Weight</h2><form id="wform" class="row"><input id="wkg" type="number" inputmode="decimal" step="0.1" placeholder="Weight in kg" style="flex:1" required><button class="btn">Save</button></form>
    <div class="list" style="margin-top:8px">${ws.slice(0, 8).map(w => `<div class="li"><span>${nice(w.date)}</span><b>${w.kg} kg</b></div>`).join('') || '<div class="empty">No weight saved yet.</div>'}</div></section>
  ${isAdmin() ? `<section class="card"><h2>Users</h2><p class="small">Only you (admin) can add or remove people. They create their password in the app using the email you add here.</p><div class="list">${S.users.map(u => `<div class="li"><span>${esc(u.name)}<br><span class="small">${esc(u.email || 'no email yet')} · ${u.role}</span></span>${u.id !== S.me ? `<button class="icon-btn" data-a="deluser" data-id="${u.id}" aria-label="Remove user">×</button>` : ''}</div>`).join('')}</div>
    <form id="uform" class="grid2" style="margin-top:10px"><label class="f">Name<input id="uname" required></label><label class="f">Email<input id="uemail" type="email"></label><div></div><div style="align-self:end"><button class="btn" style="width:100%">Add user</button></div></form></section>` : ''}
  ${cloud.on ? `<section class="card"><h2>Account</h2><p class="small">Signed in as ${esc(S.me)}</p><button class="btn ghost sm" data-a="signout">Sign out</button><p class="small" style="margin-top:8px">App version: ${APP_VERSION}</p></section>` : `<section class="card"><h2>Preview tools</h2><p class="small">Until login is connected, switch who is using the app here.</p>
    <div class="chips">${S.users.map(u => `<button class="chip ${u.id === S.me ? 'on' : ''}" data-a="as" data-id="${u.id}">${esc(u.name)}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-a="reset">Reset sample data</button></div></section>`}
  <p class="small" style="padding:0 6px">Targets from ICMR-NIN Nutrient Requirements for Indians (2020) and Dietary Guidelines for Indians (2024). Food values are approximate. General guidance, not medical advice.</p></main>`;
}

const PCATS = ['Groceries', 'Food and eating out', 'Travel', 'Shopping', 'Bills and recharge', 'Health and beauty', 'Fitness', 'Gifts', 'Other'];
function calcEval(expr) {
  const t = expr.match(/\d*\.?\d+|[+\-×÷]/g); if (!t) return 0;
  const vals = [], ops = [];
  let neg = false;
  for (const x of t) {
    if ('+-×÷'.includes(x)) { if (vals.length === ops.length) { if (x === '-') neg = !neg; continue; } ops.push(x); }
    else { vals.push(neg ? -parseFloat(x) : parseFloat(x)); neg = false; }
  }
  if (ops.length >= vals.length) ops.pop();
  const v2 = [vals[0]], o2 = [];
  ops.forEach((o, i) => { const b = vals[i + 1]; if (o === '×') v2.push(v2.pop() * b); else if (o === '÷') v2.push(b ? v2.pop() / b : NaN); else { o2.push(o); v2.push(b); } });
  let r = v2[0]; o2.forEach((o, i) => { r = o === '+' ? r + v2[i + 1] : r - v2[i + 1]; });
  return Math.round(r * 100) / 100;
}
function vExp() {
  let body = '';
  if (ui.exp === 'mine') {
    const m = ui.expMonth, me_ = S.me, nameOf = id => id === me_ ? 'You' : (S.users.find(u => u.id === id)?.name || 'Former user');
    const own = ((S.pexp || {})[me_] || []).filter(p => p.date.slice(0, 7) === m).map(p => ({ ...p, mine: +p.amount, kind: 'own' }));
    const sp = (S.splits || []).filter(x => x.date.slice(0, 7) === m && !x.settle && (x.paidBy === me_ || x.shares[me_] != null)).map(x => ({ ...x, mine: +(x.shares[me_] || 0), kind: 'split' }));
    const all = [...own, ...sp].sort((a, b) => a.date < b.date ? 1 : -1);
    const total = all.reduce((a, p) => a + p.mine, 0), byCat = {};
    all.forEach(p => byCat[p.cat] = (byCat[p.cat] || 0) + p.mine);
    const budget = +((S.pbudget || {})[me_] || 0), max = Math.max(1, ...Object.values(byCat));
    // balances with each person, all time
    const bal = {};
    for (const x of S.splits || []) {
      if (x.paidBy === me_) for (const [o, v] of Object.entries(x.shares)) { if (o !== me_) bal[o] = (bal[o] || 0) + +v; }
      else if (x.shares[me_] != null) bal[x.paidBy] = (bal[x.paidBy] || 0) - +x.shares[me_];
    }
    const owes = Object.entries(bal).filter(([, v]) => Math.abs(v) >= 1);
    const ef = ui.ef, others = S.users;
    const [y, mo] = m.split('-').map(Number);
    const splitUI = ef.split ? `<div class="f" style="grid-column:1/-1"><span>Split with</span><div class="chips" style="flex-wrap:wrap">${others.map(u => `<label class="chip pick"><input type="checkbox" data-c="efwith" value="${esc(u.id)}" ${ef.with.includes(u.id) ? 'checked' : ''}> ${esc(u.id === me_ ? 'Me' : u.name)}</label>`).join('')}</div></div>
      <div style="grid-column:1/-1"><div class="seg">${[['equal', 'Equally'], ['amount', 'By amount'], ['percent', 'By %']].map(([k, l]) => `<button type="button" class="${ef.mode === k ? 'on' : ''}" data-a="efmode" data-v="${k}">${l}</button>`).join('')}</div>
      ${ef.mode === 'equal' ? `<p class="small">${ef.with.length ? `${rupee((+ef.amt || 0) / ef.with.length)} each for ${ef.with.length} people` : 'Pick people above'}</p>` : ef.with.map(id => `<label class="f" style="margin-top:6px">${esc(id === me_ ? 'Me' : nameOf(id))} ${ef.mode === 'percent' ? '(%)' : '(₹)'}<input type="number" inputmode="decimal" min="0" step="any" data-ef="v:${esc(id)}" value="${esc(ef.vals[id] ?? '')}"></label>`).join('')}</div>` : '';
    body = `<section class="card"><div class="spread"><button class="icon-btn" data-a="emonth" data-d="-1" aria-label="Previous month">‹</button><b>${MON[mo - 1]} ${y}</b><button class="icon-btn" data-a="emonth" data-d="1" aria-label="Next month">›</button></div>
      <div class="big">${rupee(total)}</div><div class="muted">your spending this month${budget ? ` · ${total <= budget ? rupee(budget - total) + ' left of ' : rupee(total - budget) + ' over '}${rupee(budget)} budget` : ''}</div>
      ${budget ? `<div class="prog"><div style="width:${Math.min(100, total / budget * 100)}%;background:${total > budget ? 'var(--rose)' : 'var(--mustard)'}"></div></div>` : ''}
      <form id="bform" class="row" style="margin-top:12px"><input id="pbudget" type="number" inputmode="decimal" min="0" placeholder="Monthly budget (₹)" value="${budget || ''}" style="flex:1"><button class="btn soft">Set budget</button></form></section>
    ${owes.length ? `<section class="card"><h2>Split balances</h2><div class="list">${owes.map(([o, v]) => `<div class="li"><span>${v > 0 ? `${esc(nameOf(o))} owes you` : `You owe ${esc(nameOf(o))}`}</span><span><b style="color:${v > 0 ? 'var(--sage)' : 'var(--clay)'}">${rupee(Math.abs(v))}</b> <button class="btn sm soft" data-a="settle" data-o="${esc(o)}" data-v="${v}">Settled</button></span></div>`).join('')}</div></section>` : ''}
    <section class="card"><h2>Add an expense</h2><form id="pexpform" class="grid2">
      <label class="f">What for<input id="pitem" data-ef="item" placeholder="Dinner with friends" required value="${esc(ef.item)}"></label>
      <label class="f">Amount (₹)<input id="pamt" data-ef="amt" type="number" inputmode="decimal" min="0" step="any" required value="${esc(ef.amt)}"></label>
      <label class="f">Category<select id="pcat" data-ef="cat">${PCATS.map(c => `<option ${ef.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label class="f">Date<input id="pdate" data-ef="date" type="date" value="${esc(ef.date || today())}"></label>
      <label class="chip pick" style="grid-column:1/-1;justify-self:start"><input type="checkbox" data-c="efsplit" ${ef.split ? 'checked' : ''}> Split with others (I paid)</label>
      ${splitUI}
      <div></div><div style="align-self:end"><button class="btn" style="width:100%">Save</button></div></form></section>
    <section class="card"><h2>By category</h2><div class="money-bars">${Object.keys(byCat).length ? Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="bar"><span>${esc(c)}</span><div class="track"><div class="fill" style="width:${v / max * 100}%"></div></div><span class="v">${rupee(v)}</span></div>`).join('') : '<div class="empty">Nothing spent this month yet.</div>'}</div></section>
    <section class="card"><h2>Expenses</h2><div class="list">${all.length ? all.map(p => p.kind === 'own'
      ? `<div class="li"><span>${esc(p.item)}<br><span class="small">${nice(p.date)} · ${esc(p.cat)}</span></span><span>${rupee(p.amount)} <button class="icon-btn" data-a="delpexp" data-id="${p.id}" aria-label="Delete expense">×</button></span></div>`
      : `<div class="li"><span>${esc(p.item)} <span class="tag">split</span><br><span class="small">${nice(p.date)} · ${nameOf(p.paidBy)} paid ${rupee(p.amount)} · ${Object.entries(p.shares).map(([o, v]) => `${esc(nameOf(o))} ${rupee(v)}`).join(', ')}</span></span><span>${rupee(p.mine)} ${p.paidBy === me_ ? `<button class="icon-btn" data-a="delsplit" data-id="${p.id}" aria-label="Delete split">×</button>` : ''}</span></div>`).join('') : '<div class="empty">No expenses yet.</div>'}</div></section>`;
  } else {
    const res = calcEval(ui.calc), ppl = ui.split || 2;
    const keys = ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '00', '0', '.', '='];
    body = `<section class="card calc"><div class="screen"><div class="expr">${esc(ui.calc || '0')}</div><div class="res">${rupee(res).replace('₹', '₹ ')}</div></div>
      <div class="keys">${keys.map(k => `<button data-a="key" data-k="${k}" class="${'+-×÷='.includes(k) ? 'op' : k === 'C' || k === '⌫' || k === '%' ? 'fn' : ''}">${k}</button>`).join('')}</div></section>
    <section class="card"><h2>Split it</h2><div class="spread"><span class="muted">Between</span><div class="qty"><button data-a="split" data-d="-1" aria-label="Fewer people">−</button><span>${ppl}</span><button data-a="split" data-d="1" aria-label="More people">+</button></div><span class="muted">people</span></div>
      <div class="big" style="margin-top:8px">${rupee(res / ppl)} <span class="muted">each</span></div></section>
    <button class="btn" style="width:100%" data-a="calcadd">Add ${rupee(res)} to my expenses</button>`;
  }
  return header('Expenses', 'Your spending. Split items are shared with the people in them.') + `<main>
  <div class="seg" style="margin-bottom:12px"><button class="${ui.exp === 'mine' ? 'on' : ''}" data-a="etab" data-v="mine">My expenses</button><button class="${ui.exp === 'calc' ? 'on' : ''}" data-a="etab" data-v="calc">Calculator</button></div>${body}</main>`;
}

// ---------- sheet ----------
function sheet() {
  if (!ui.sheet) return '';
  let inner = '';
  if (ui.sheet.type === 'food' && ui.portion && FOOD[ui.portion.f]) {
    const P = ui.portion, fd = FOOD[P.f], us = units(fd), u = us[P.ui], q = P.a / u.per;
    const quick = u.step >= 10 ? [u.per / 2, u.per, u.per * 1.5, u.per * 2].map(x => Math.round(x)) : u.step === 1 ? [1, 2, 3, 4, 6] : [0.5, 1, 1.5, 2, 3];
    inner = `<div class="spread"><button class="btn ghost sm" data-a="pback">‹ Back</button><button class="icon-btn" data-a="close" aria-label="Close">×</button></div>
    <h2 style="margin:6px 0 2px">${esc(fd.name)}</h2><p class="small">1 serving = ${esc(fd.serving)} · ${r0(fd.n.kcal)} kcal</p>
    <h3 style="margin:12px 0 6px">How much?</h3>
    ${us.length > 1 ? `<div class="chips">${us.map((x, i) => `<button class="chip ${i === P.ui ? 'on' : ''}" data-a="punit" data-i="${i}">${esc(x.u)}</button>`).join('')}</div>` : ''}
    <div class="row" style="align-items:center;gap:10px;margin:10px 0">
      <div class="qty"><button data-a="pstep" data-d="-1" aria-label="Less">−</button><input id="pamt" type="number" inputmode="decimal" step="any" min="0" value="${fmtAmt(P.a)}" style="width:70px;text-align:center"><button data-a="pstep" data-d="1" aria-label="More">+</button></div>
      <b>${esc(u.u)}</b></div>
    <div class="chips">${quick.map(v => `<button class="chip ${v === P.a ? 'on' : ''}" data-a="pset" data-v="${v}">${fmtAmt(v)}</button>`).join('')}</div>
    <p id="ptot" style="margin:12px 0">= <b>${r0(fd.n.kcal * q)} kcal</b> · ${r1(fd.n.protein * q)} g protein · ${r1(fd.n.carbs * q)} g carbs · ${r1(fd.n.fat * q)} g fat</p>
    <button class="btn" data-a="padd" style="width:100%">Add ${esc(fmtAmt(P.a) + ' ' + u.u)}</button>`;
  } else if (ui.sheet.type === 'food') {
    const home = ui.sheet.ctx === 'plan' && ui.plan === 'home';
    const groups = ['All', ...new Set(allFoods().map(x => x.group))];
    const q = ui.q.trim().toLowerCase();
    const list = allFoods().filter(x => !(home && x.egg) && !(prof().diet === 'veg' && x.egg) && (ui.grp === 'All' || x.group === ui.grp) && (!q || nq(q).split(/\s+/).every(w => nq(x.name + ' ' + x.group + ' ' + x.tags.join(' ')).includes(w))));
    const cap = !q && ui.grp === 'All' ? 60 : 400;
    inner = `<div class="spread"><h2>Add to ${D.SLOTS.find(s => s[0] === ui.sheet.slot)[1].toLowerCase()}</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div>
    ${home ? '<p class="small">Home menu: egg dishes are hidden because egg is not cooked at home.</p>' : ''}
    <input id="foodq" type="search" placeholder="Search alu sabzi, puri, pizza, whey…" value="${esc(ui.q)}" style="margin:8px 0">
    <button class="btn soft sm" data-a="cfood" style="margin-bottom:8px">+ Add your own or a packaged food</button>
    <div class="chips">${groups.map(g => `<button class="chip ${ui.grp === g ? 'on' : ''}" data-a="grp" data-v="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    <div id="foodlist">${list.length > cap ? `<p class="small">Showing ${cap} of ${list.length} foods. Search or tap a group to see the rest.</p>` : ''}${list.slice(0, cap).map(x => `<div class="food"><div class="nm">${esc(x.name)}<small>${esc(x.serving)} · ${r0(x.n.kcal)} kcal · ${r1(x.n.protein)} g protein</small>${x.tags.slice(0, 3).map(t => `<span class="tag ${x.egg ? 'egg' : ''}">${esc(t)}</span>`).join('')}</div><button class="btn sm" data-a="pick" data-f="${x.id}">Add</button></div>`).join('') || '<div class="empty">No match.</div>'}</div>`;
  } else if (ui.sheet.type === 'tpl') {
    inner = `<div class="spread"><h2>Day templates</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div><p class="small">Replaces ${nice(ui.planDate)} on the ${ui.plan === 'home' ? 'home menu' : 'your menu'}.</p>
    ${(S.utemplates || []).length ? '<h3 style="margin:8px 0">Saved by you</h3>' + S.utemplates.map(t => { const tot = sum(Object.values(t.day).flat().map(([f, q]) => ({ f, q }))); return `<div class="row" style="flex-wrap:nowrap"><button class="tpl" style="flex:1" data-a="usetpl" data-id="${t.id}"><b>${esc(t.name)}</b><span class="small">${esc(t.note || '')} · about ${r0(tot.kcal)} kcal, ${r0(tot.protein)} g protein</span></button><button class="icon-btn" data-a="deltpl" data-id="${t.id}" aria-label="Delete template">×</button></div>`; }).join('') + '<h3 style="margin:12px 0 8px">Ready-made</h3>' : ''}
    ${D.TEMPLATES.map(t => { const tot = sum(Object.values(t.day).flat().map(([f, q]) => ({ f, q }))); return `<button class="tpl" data-a="usetpl" data-id="${t.id}"><b>${esc(t.name)}</b><span class="small">${esc(t.note)} · about ${r0(tot.kcal)} kcal, ${r0(tot.protein)} g protein</span></button>`; }).join('')}`;
  } else if (ui.sheet.type === 'savetpl') {
    inner = `<div class="spread"><h2>Save as template</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div><p class="small">Saves ${nice(ui.planDate)} so anyone can reuse it later.</p>
    <form id="tplform" class="row"><input id="tplname" placeholder="My high-protein Monday" style="flex:1" required><button class="btn">Save</button></form>`;
  } else if (ui.sheet.type === 'cfood') {
    const c = ui.cf, F = (k, l, ph) => `<label class="f">${l}<input type="number" inputmode="decimal" step="any" min="0" data-cf="${k}" value="${esc(c[k] ?? '')}" placeholder="${ph || ''}"></label>`;
    inner = `<div class="spread"><h2>Add a food</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div>
    <p class="small">Scan the barcode, snap the nutrition label, search online, or type the values. Saved foods are shared with everyone.</p>
    <div class="row" style="margin:8px 0;gap:8px">
      <label class="btn soft sm">📷 Scan barcode<input id="scanbar" type="file" accept="image/*" capture="environment" hidden></label>
      <label class="btn soft sm">📷 Photo of nutrition label<input id="scanlabel" type="file" accept="image/*" capture="environment" hidden></label>
    </div>
    ${ui.scanMsg ? `<p class="small">${esc(ui.scanMsg)}</p>` : ''}
    ${ui.scanText ? `<details class="small"><summary>What the camera read</summary><pre style="white-space:pre-wrap;font-size:11px">${esc(ui.scanText)}</pre></details>` : ''}
    <form id="offform" class="row" style="margin:8px 0"><input id="offq" placeholder="e.g. Lays green chilli" value="${esc(ui.offq || '')}" style="flex:1"><button class="btn soft">Search online</button></form>
    ${ui.offRes ? (ui.offRes.length ? ui.offRes.map((r, i) => `<div class="food"><div class="nm">${esc(r.name)}<small>${r.kcal != null ? r0(r.kcal) + ' kcal per 100 g' : 'no calories listed'}${r.grams ? ' · serving ' + r.grams + ' g' : ''}</small></div><button class="btn sm" data-a="offpick" data-i="${i}">Use</button></div>`).join('') : '<div class="empty">Nothing found online. Enter the label values below.</div>') : ''}
    <form id="cfform" class="grid2" style="margin-top:10px">
      <label class="f" style="grid-column:1/-1">Name<input data-cf="name" value="${esc(c.name || '')}" required placeholder="Lay's Green Chilli"></label>
      <label class="f">Serving name<input data-cf="serving" value="${esc(c.serving || '')}" placeholder="1 pack"></label>
      ${F('grams', 'Serving size (g or ml)', '52')}
      <label class="f" style="grid-column:1/-1">Label values are<select data-cf="per"><option value="100" ${c.per !== 'serving' ? 'selected' : ''}>per 100 g / 100 ml</option><option value="serving" ${c.per === 'serving' ? 'selected' : ''}>per serving</option></select></label>
      ${F('kcal', 'Calories (kcal)')}${F('protein', 'Protein (g)')}${F('carbs', 'Carbs (g)')}${F('fat', 'Fat (g)')}${F('fibre', 'Fibre (g)')}${F('calcium', 'Calcium (mg)')}${F('iron', 'Iron (mg)')}${F('vitC', 'Vitamin C (mg)')}
      <label class="chip pick" style="grid-column:1/-1;justify-self:start"><input type="checkbox" data-cf="egg" ${c.egg ? 'checked' : ''}> Contains egg</label>
      <div></div><button class="btn">Save food</button></form>`;
  } else if (ui.sheet.type === 'targets') {
    const home = ui.sheet.v === 'home', T = targets(), cur = home ? (S.homeT || {}) : (prof().tc || {});
    const keys = home ? ['kcal', 'protein'] : ['kcal', 'protein', ...MICRO];
    inner = `<div class="spread"><h2>${home ? 'Home menu targets' : 'My daily targets'}</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div>
    <p class="small">${home ? 'Daily calories and protein the shared home menu should aim for. Everyone sees this.' : 'Set a single number or a range, like protein 90 to 100 g. Leave blank to use the recommended value.'}</p>
    <form id="tform" style="margin-top:8px">${keys.map(k => { const n = D.NUTRIENTS.find(x => x[0] === k), c = cur[k] || {}; return `<div class="trow"><span>${n[1]} <small>${n[2]}</small></span><input type="number" inputmode="decimal" step="any" min="0" name="min_${k}" value="${esc(c.min ?? '')}" placeholder="${r0(T.rec[k])}" aria-label="${n[3]} from"><span class="small">to</span><input type="number" inputmode="decimal" step="any" min="0" name="max_${k}" value="${esc(c.max ?? '')}" placeholder="max" aria-label="${n[3]} up to"></div>`; }).join('')}
    <div class="row" style="margin-top:12px"><button class="btn">Save targets</button><button type="button" class="btn ghost" data-a="treset">Use recommended</button></div></form>`;
  } else if (ui.sheet.type === 'crop' && ui.crop) {
    const b = ui.crop.box, bar = ui.crop.kind === 'scanbar';
    inner = `<div class="spread"><h2>Crop the photo</h2><button class="icon-btn" data-a="cropcancel" aria-label="Cancel">×</button></div>
    <p class="small">Drag the box over the ${bar ? 'barcode' : 'nutrition table'}. Pull the corners to resize it.</p>
    <div class="cropwrap"><div class="cropin" id="cropwrap"><img src="${ui.crop.url}" alt="Your photo" draggable="false"><div class="cropbox" id="cropbox" style="left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>
    <div class="row" style="margin-top:12px"><button class="btn" data-a="cropgo">${bar ? 'Read barcode' : 'Read label'}</button><button class="btn ghost" data-a="cropall">Use whole photo</button></div>`;
  } else if (ui.sheet.type === 'confirm') {
    inner = `<h2>${esc(ui.sheet.title)}</h2><p class="muted">${esc(ui.sheet.text)}</p><div class="row"><button class="btn" data-a="confirm">${esc(ui.sheet.ok)}</button><button class="btn ghost" data-a="close">Cancel</button></div>`;
  }
  return `<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div></div>`;
}

// ---------- render ----------
function render() {
  if (!S) return;
  syncFoods();
  const r = route();
  const views = { home: vHome, menu: vPlan, calories: vLog, groceries: vGroc, expenses: vExp, goals: vGoals, me: vMe };
  $('#view').innerHTML = views[r]();
  $('#tabs').innerHTML = `<div class="in">${TABS.map(([k, l, ic]) => `<a href="#${k}" class="${r === k ? 'on' : ''}" aria-label="${l}">${svgI(ic || k)}<span>${l}</span></a>`).join('')}</div>`;
  $('#sheet').innerHTML = sheet();
  const fl = $('#pflag'); if (fl) fl.hidden = cloud.on;
  $('#tabs').hidden = false;
  if (cloud.on && (!navigator.onLine || cloud.offline)) $('#view').insertAdjacentHTML('afterbegin', `<div class="offline">You're offline. Changes are saved on this phone and will sync when you're back online.</div>`);
}
function renderSheet() { $('#sheet').innerHTML = sheet(); }
function renderFoodList() {
  const keep = document.activeElement?.id === 'foodq';
  const pos = keep ? document.activeElement.selectionStart : 0;
  renderSheet();
  if (keep) { const i = $('#foodq'); i.focus(); i.setSelectionRange(pos, pos); }
}
let tt;
function toast(msg) {
  clearTimeout(tt); let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; tt = setTimeout(() => t.remove(), 1800);
}
const commit = (msg) => { save(); render(); if (msg) toast(msg); };

// ---------- actions ----------
function target(ctx) {
  if (ctx === 'plan') { const m = menuOf(ui.plan); return m[ui.planDate] || (m[ui.planDate] = {}); }
  const L = S.logs[S.me] || (S.logs[S.me] = {}); return L[ui.logDate] || (L[ui.logDate] = {});
}
function confirmThen(title, text, ok, fn) { ui.sheet = { type: 'confirm', title, text, ok, fn }; renderSheet(); }

const A = {
  ate(e) {
    const d = today(), k = e.dataset.slot;
    const items = [...((S.menus.home[d] || {})[k] || []), ...((menuOf('personal')[d] || {})[k] || [])].map(x => ({ f: x.f, q: x.q }));
    const L = S.logs[S.me] || (S.logs[S.me] = {}); (L[d] = L[d] || {})[k] = items; commit('Logged');
  },
  copyplan(e) {
    const src = e.dataset.src === 'home' ? S.menus.home : menuOf('personal'), k = e.dataset.slot;
    const items = ((src[ui.logDate] || {})[k] || []).map(x => ({ f: x.f, q: x.q, a: x.a, u: x.u }));
    if (!items.length) return toast('Nothing planned there');
    target('log')[k] = items; commit('Logged');
  },
  qty(e) {
    const day = target(e.dataset.ctx), arr = day[e.dataset.slot], i = +e.dataset.i;
    const it = arr[i], fd = FOOD[it.f], us = fd ? units(fd) : [{ u: '', per: 1, step: 0.5 }];
    const un = (it.u != null && us.find(x => x.u === it.u)) || us[0], cur = it.u != null && it.a != null ? it.a : un.per * it.q;
    const a = Math.round((cur + Math.sign(+e.dataset.d) * un.step) * 100) / 100;
    if (a <= 0) arr.splice(i, 1); else { it.a = a; it.u = un.u; it.q = Math.round(a / un.per * 1000) / 1000; }
    commit();
  },
  addfood(e) { ui.sheet = { type: 'food', ctx: e.dataset.ctx, slot: e.dataset.slot }; ui.portion = null; ui.q = ''; ui.grp = 'All'; renderSheet(); },
  pick(e) { const u = units(FOOD[e.dataset.f])[0]; ui.portion = { f: e.dataset.f, ui: 0, a: u.per }; renderSheet(); },
  punit(e) { const us = units(FOOD[ui.portion.f]), old = us[ui.portion.ui], nu = us[+e.dataset.i]; ui.portion.a = nu.step >= 10 ? Math.round(ui.portion.a / old.per * nu.per) : 1; ui.portion.ui = +e.dataset.i; renderSheet(); },
  pstep(e) { const u = units(FOOD[ui.portion.f])[ui.portion.ui]; ui.portion.a = Math.max(u.step, Math.round((ui.portion.a + +e.dataset.d * u.step) * 100) / 100); renderSheet(); },
  pset(e) { ui.portion.a = +e.dataset.v; renderSheet(); },
  pback() { ui.portion = null; renderSheet(); },
  padd() {
    const P = ui.portion, fd = FOOD[P.f], u = units(fd)[P.ui]; if (!(P.a > 0)) return toast('Enter an amount');
    const day = target(ui.sheet.ctx), k = ui.sheet.slot;
    (day[k] = day[k] || []).push({ f: P.f, q: Math.round(P.a / u.per * 1000) / 1000, a: P.a, u: u.u }); ui.portion = null; save(); render(); toast(`Added ${fmtAmt(P.a)} ${u.u} ${fd.name}`);
  },
  grp(e) { ui.grp = e.dataset.v; renderFoodList(); },
  close() { ui.sheet = null; renderSheet(); },
  scrim(e, ev) { if (ev.target === e) A.close(); },
  confirm() { const fn = ui.sheet.fn; ui.sheet = null; fn(); },
  ptype(e) { ui.plan = e.dataset.v; render(); },
  pview(e) { ui.planView = e.dataset.v; ui.month = ui.planDate.slice(0, 7); render(); },
  pday(e) { ui.planDate = e.dataset.date; render(); },
  pweek(e) { ui.planDate = addDays(ui.planDate, +e.dataset.d); render(); },
  pmonth(e) { const [y, m] = ui.month.split('-').map(Number), d = new Date(y, m - 1 + +e.dataset.d, 1); ui.month = ds(d).slice(0, 7); render(); },
  tplsheet() { ui.sheet = { type: 'tpl' }; renderSheet(); },
  savetplsheet() { if (!dayItems(menuOf(ui.plan)[ui.planDate]).length) return toast('Plan this day first'); ui.sheet = { type: 'savetpl' }; renderSheet(); },
  deltpl(e) { S.utemplates = (S.utemplates || []).filter(t => t.id !== e.dataset.id); save(); renderSheet(); toast('Template deleted'); },
  cfood() { ui.back = ui.sheet; ui.cf = { per: '100' }; ui.offRes = null; ui.scanMsg = ''; ui.scanText = ''; ui.sheet = { type: 'cfood' }; renderSheet(); },
  async offpick(e) {
    const r = ui.offRes[+e.dataset.i];
    ui.cf = { name: r.name, serving: r.grams ? `1 serving (${r.grams} g)` : '100 g', grams: r.grams || 100, per: '100', kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat, fibre: r.fibre, calcium: r.calcium, iron: r.iron, vitC: r.vitC };
    renderSheet(); toast('Values filled in. Check them against the pack.');
  },
  usetpl(e) {
    const m = menuOf(ui.plan); applyTemplate(m, ui.planDate, e.dataset.id);
    if (ui.plan === 'home') for (const k in m[ui.planDate]) m[ui.planDate][k] = m[ui.planDate][k].filter(x => !FOOD[x.f]?.egg);
    ui.sheet = null; commit('Template added');
  },
  copyweek() {
    const m = menuOf(ui.plan), src = m[ui.planDate] || {};
    confirmThen('Copy to whole week?', `Every other day of this week will be replaced with ${nice(ui.planDate)}.`, 'Copy', () => {
      weekDays(ui.planDate).forEach(d => { if (d !== ui.planDate) m[d] = JSON.parse(JSON.stringify(src)); }); commit('Copied to the week');
    });
  },
  copymonth() {
    const m = menuOf(ui.plan), wk = weekDays(ui.planDate);
    confirmThen('Copy week ahead?', 'The next 3 weeks will be replaced with this week\'s menu.', 'Copy', () => {
      for (let w = 1; w <= 3; w++) wk.forEach(d => { m[addDays(d, 7 * w)] = JSON.parse(JSON.stringify(m[d] || {})); }); commit('Copied to the next 3 weeks');
    });
  },
  clearday() { confirmThen('Clear this day?', `All meals on ${nice(ui.planDate)} will be removed.`, 'Clear', () => { delete menuOf(ui.plan)[ui.planDate]; (S.presetSkip = S.presetSkip || {})[ui.planDate] = true; commit('Cleared'); }); },
  lday(e) { ui.logDate = addDays(ui.logDate, +e.dataset.d); render(); },
  delact(e) { S.acts[S.me][ui.logDate].splice(+e.dataset.i, 1); commit(); },
  gper(e) { ui.gPeriod = e.dataset.v; render(); },
  delgoal(e) { const g = S.goals[S.me].find(x => x.id === e.dataset.id); confirmThen('Delete goal?', g.title, 'Delete', () => { S.goals[S.me] = S.goals[S.me].filter(x => x !== g); commit('Goal deleted'); }); },
  gtab(e) { ui.groc = e.dataset.v; render(); },
  gweek(e) { ui.grocWeek = addDays(ui.grocWeek, +e.dataset.d); render(); },
  gmonth(e) { const [y, m] = ui.month.split('-').map(Number), d = new Date(y, m - 1 + +e.dataset.d, 1); ui.month = ds(d).slice(0, 7); render(); },
  delbuy(e) { S.purchases = S.purchases.filter(p => p.id !== e.dataset.id); commit('Bill deleted'); },
  cropgo() { cropDone(false); },
  cropall() { cropDone(true); },
  cropcancel() { ui.sheet = ui.cropBack || null; ui.crop = null; renderSheet(); },
  tsheet(e) { ui.sheet = { type: 'targets', v: e.dataset.v }; renderSheet(); },
  treset() {
    if (ui.sheet.v === 'home') S.homeT = {}; else { const p = prof(); p.tc = {}; delete p.kcalCustom; delete p.proteinCustom; }
    ui.sheet = null; commit('Back to recommended targets');
  },
  preset() {
    const m = menuOf(ui.plan), d = ui.planDate;
    confirmThen('Fill with a balanced day?', `${nice(d)} will be replaced with a balanced Indian vegetarian day for your targets.`, 'Fill', () => {
      m[d] = balancedDay(d, ui.plan === 'home' ? homeTargets() : targets());
      if (ui.plan === 'home') for (const k in m[d]) m[d][k] = m[d][k].filter(x => !FOOD[x.f]?.egg);
      if (S.presetSkip) delete S.presetSkip[d];
      commit('Balanced day added');
    });
  },
  efmode(e) { ui.ef.mode = e.dataset.v; render(); },
  settle(e) {
    const o = e.dataset.o, v = +e.dataset.v, amt = Math.abs(v);
    confirmThen('Mark as settled?', `${rupee(amt)} between you and ${S.users.find(u => u.id === o)?.name || 'them'} will be cleared.`, 'Settled', () => {
      // a payment from the debtor to the creditor cancels the balance
      const from = v > 0 ? o : S.me, to = v > 0 ? S.me : o;
      (S.splits = S.splits || []).push({ id: uid(), item: 'Settled up', amount: amt, cat: 'Other', date: today(), paidBy: from, shares: { [to]: amt }, settle: true });
      commit('Settled');
    });
  },
  delsplit(e) { confirmThen('Delete this split?', 'It will be removed for everyone in it.', 'Delete', () => { S.splits = S.splits.filter(x => x.id !== e.dataset.id); commit('Deleted'); }); },
  gexp() {
    const items = (S.glists || []).flatMap(l => l.items.filter(x => x.done && !x.asked));
    items.forEach(x => x.asked = true);
    ui.ef = { ...ui.ef, item: 'Groceries: ' + items.map(x => x.t).join(', ').slice(0, 80), cat: 'Groceries', amt: '', date: today() };
    ui.exp = 'mine'; save(); location.hash = 'expenses';
  },
  gnot() { (S.glists || []).forEach(l => l.items.forEach(x => { if (x.done) x.asked = true; })); commit(); },
  gdelitem(e) { const l = S.glists.find(x => x.id === e.dataset.l); l.items = l.items.filter(x => x.id !== e.dataset.id); commit(); },
  gclear(e) { const l = S.glists.find(x => x.id === e.dataset.l); l.items = l.items.filter(x => !x.done); commit('Removed ticked items'); },
  gdellist(e) { const l = S.glists.find(x => x.id === e.dataset.l); confirmThen('Delete list?', `"${l.name}" will be deleted for everyone.`, 'Delete', () => { S.glists = S.glists.filter(x => x !== l); commit('List deleted'); }); },
  etab(e) { ui.exp = e.dataset.v; render(); },
  emonth(e) { const [y, m] = ui.expMonth.split('-').map(Number), d = new Date(y, m - 1 + +e.dataset.d, 1); ui.expMonth = ds(d).slice(0, 7); render(); },
  delpexp(e) { S.pexp[S.me] = S.pexp[S.me].filter(p => p.id !== e.dataset.id); commit('Expense deleted'); },
  split(e) { ui.split = Math.max(1, (ui.split || 2) + +e.dataset.d); render(); },
  key(e) {
    const k = e.dataset.k; let c = ui.calc;
    if (k === 'C') c = '';
    else if (k === '⌫') c = c.slice(0, -1);
    else if (k === '=') c = String(calcEval(c));
    else if (k === '%') c = String(calcEval(c) / 100);
    else if ('+-×÷'.includes(k)) c = /[+\-×÷]$/.test(c) ? c.slice(0, -1) + k : c + k;
    else if (k === '.') { if (!/\d*\.\d*$/.test(c)) c += (/\d$/.test(c) ? '.' : '0.'); }
    else c += k;
    ui.calc = c.slice(0, 40); render();
  },
  calcadd() { const r = calcEval(ui.calc); if (!(r > 0)) return toast('Enter an amount first'); ui.ef.amt = r; ui.exp = 'mine'; render(); $('#pitem').focus(); },
  signout() { cloud.signOut(); },
  relogin() { cloud.login(); },
  signup() { cloud.login('signup'); },
  forgot() { cloud.forgot(); },
  as(e) { S.me = e.dataset.id; ui.sheet = null; commit('Now using as ' + me().name); },
  deluser(e) { const u = S.users.find(x => x.id === e.dataset.id); confirmThen('Remove user?', `${u.name} will lose access.`, 'Remove', () => { if (cloud.on) return cloud.removeMember(u.email); S.users = S.users.filter(x => x !== u); commit('User removed'); }); },
  reset() { confirmThen('Reset sample data?', 'All plans, logs, goals and bills on this device will be replaced with the sample data.', 'Reset', () => { S = seed(); commit('Reset done'); }); },
};

document.addEventListener('click', ev => {
  const e = ev.target.closest('[data-a]'); if (!e) return;
  const fn = A[e.dataset.a]; if (!fn) return;
  if (e.dataset.a === 'scrim') return fn(e, ev);
  ev.preventDefault(); fn(e, ev);
});
// ---- Camera: barcode and nutrition label ----
const loadJs = (() => { const done = {}; return url => done[url] || (done[url] = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = url; sc.onload = ok; sc.onerror = () => { delete done[url]; no(new Error('load')); }; document.head.append(sc); })); })();
async function shrink(file, max = 1600) {
  if (file instanceof HTMLCanvasElement) {
    const k = Math.min(1, max / Math.max(file.width, file.height)); if (k === 1) return file;
    const c = document.createElement('canvas'); c.width = Math.round(file.width * k); c.height = Math.round(file.height * k);
    c.getContext('2d').drawImage(file, 0, 0, c.width, c.height); return c;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}
// Crop step: show the photo with a box to drag around the barcode or nutrition table
async function startCrop(file, kind) {
  scanSay('Opening the photo…');
  try {
    const cv = await shrink(file, 2000);
    ui.crop = { cv, kind, url: cv.toDataURL('image/jpeg', 0.85), box: kind === 'scanbar' ? { x: 0.1, y: 0.3, w: 0.8, h: 0.4 } : { x: 0.08, y: 0.1, w: 0.84, h: 0.8 } };
    ui.cropBack = ui.sheet; ui.sheet = { type: 'crop' }; ui.scanMsg = ''; renderSheet();
  } catch (e) { scanSay('Could not open that photo. Try another one.'); }
}
function cropDone(whole) {
  const C = ui.crop; if (!C) return;
  let out = C.cv;
  if (!whole) {
    const b = C.box, sx = Math.round(b.x * C.cv.width), sy = Math.round(b.y * C.cv.height), sw = Math.max(20, Math.round(b.w * C.cv.width)), sh = Math.max(20, Math.round(b.h * C.cv.height));
    out = document.createElement('canvas'); out.width = sw; out.height = sh; out.getContext('2d').drawImage(C.cv, sx, sy, sw, sh, 0, 0, sw, sh);
  }
  ui.sheet = ui.cropBack || { type: 'cfood' }; ui.crop = null; renderSheet();
  (C.kind === 'scanbar' ? scanBarcode : scanLabel)(out);
}
let cropDrag = null;
document.addEventListener('pointerdown', ev => {
  const box = ev.target.closest?.('#cropbox'); if (!box || !ui.crop) return;
  ev.preventDefault(); const r = $('#cropwrap').getBoundingClientRect();
  cropDrag = { h: ev.target.dataset.h || 'move', x0: ev.clientX, y0: ev.clientY, b0: { ...ui.crop.box }, W: r.width, H: r.height };
});
document.addEventListener('pointermove', ev => {
  if (!cropDrag || !ui.crop) return; ev.preventDefault();
  const d = cropDrag, dx = (ev.clientX - d.x0) / d.W, dy = (ev.clientY - d.y0) / d.H, b = { ...d.b0 }, M = 0.06, cl = (v, a, z) => Math.max(a, Math.min(z, v));
  if (d.h === 'move') { b.x = cl(b.x + dx, 0, 1 - b.w); b.y = cl(b.y + dy, 0, 1 - b.h); }
  else {
    if (d.h.includes('w')) { const nx = cl(b.x + dx, 0, b.x + b.w - M); b.w += b.x - nx; b.x = nx; }
    if (d.h.includes('e')) b.w = cl(b.w + dx, M, 1 - b.x);
    if (d.h.includes('n')) { const ny = cl(b.y + dy, 0, b.y + b.h - M); b.h += b.y - ny; b.y = ny; }
    if (d.h.includes('s')) b.h = cl(b.h + dy, M, 1 - b.y);
  }
  ui.crop.box = b; const el = $('#cropbox'); if (el) Object.assign(el.style, { left: b.x * 100 + '%', top: b.y * 100 + '%', width: b.w * 100 + '%', height: b.h * 100 + '%' });
}, { passive: false });
document.addEventListener('pointerup', () => { cropDrag = null; });
document.addEventListener('pointercancel', () => { cropDrag = null; });
function scanSay(m) { ui.scanMsg = m; if (ui.sheet?.type === 'cfood') renderSheet(); }
const offNum = (n, k, m = 1) => n[k] != null && n[k] !== '' && !isNaN(+n[k]) ? Math.round(+n[k] * m * 100) / 100 : undefined;
async function scanBarcode(file) {
  if (!navigator.onLine) return scanSay('Scanning a barcode needs internet. Use the label photo or type the values.');
  scanSay('Reading the barcode…');
  let code = '';
  try {
    const cv = await shrink(file, 1400);
    if ('BarcodeDetector' in window) { try { const r = await new BarcodeDetector().detect(cv); code = r[0]?.rawValue || ''; } catch (e) { } }
    if (!code) {
      await loadJs('https://cdn.jsdelivr.net/npm/@zxing/library@0.23.0/umd/index.min.js');
      const hints = new Map([[ZXing.DecodeHintType.TRY_HARDER, true]]);
      const rd = new ZXing.BrowserMultiFormatReader(hints);
      try { code = (await rd.decodeFromImageUrl(cv.toDataURL('image/jpeg', 0.9))).getText(); } catch (e) { }
    }
  } catch (e) { return scanSay('Could not open the scanner. Check your internet and try again.'); }
  if (!code) return scanSay('No barcode found. Hold the phone closer so the barcode fills the photo, or take a photo of the nutrition label instead.');
  scanSay('Barcode ' + code + ' found. Looking it up…');
  try {
    const j = await (await fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=product_name,brands,nutriments,serving_quantity')).json();
    const x = j.product, n = x?.nutriments || {};
    if (!x || offNum(n, 'energy-kcal_100g') == null) return scanSay('Barcode ' + code + ' is not in the online database yet. Take a photo of the nutrition label instead.');
    ui.cf = { ...ui.cf, name: [x.brands?.split(',')[0], x.product_name].filter(Boolean).join(' ') || ui.cf.name, grams: +x.serving_quantity || ui.cf.grams || 100, serving: x.serving_quantity ? `1 serving (${x.serving_quantity} g)` : (ui.cf.serving || '100 g'), per: '100',
      kcal: offNum(n, 'energy-kcal_100g'), protein: offNum(n, 'proteins_100g'), carbs: offNum(n, 'carbohydrates_100g'), fat: offNum(n, 'fat_100g'), fibre: offNum(n, 'fiber_100g'), calcium: offNum(n, 'calcium_100g', 1000), iron: offNum(n, 'iron_100g', 1000), vitC: offNum(n, 'vitamin-c_100g', 1000) };
    scanSay('Filled in from barcode ' + code + '. Check the values against the pack, then save.');
  } catch (e) { scanSay('Online lookup failed. Take a photo of the nutrition label instead.'); }
}
function parseLabel(raw) {
  const t = raw.replace(/\r/g, '').replace(/(\d),(\d)/g, '$1.$2'), lines = t.toLowerCase().split('\n').map(l => l.trim()).filter(Boolean), out = {};
  const nums = l => (l.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const find = (re, bad) => lines.find(l => re.test(l) && !(bad && bad.test(l)));
  const first = (re, bad) => { const l = find(re, bad); if (!l) return; const after = l.replace(/^.*?(?=\d)/, ''); const v = nums(after); return v.length ? v[0] : undefined; };
  const el = lines.find(l => /kcal/.test(l)) || find(/energy|calorie/);
  if (el) { const m = el.match(/(\d+(?:\.\d+)?)\s*k\s*cal/); if (m) out.kcal = +m[1]; else { const v = nums(el); const kj = /kj/.test(el) && !/kcal/.test(el); if (v.length) out.kcal = kj ? Math.round(v[0] / 4.184) : v[0]; } }
  out.protein = first(/prote/);
  out.carbs = first(/carbo/, /of which|sugar/);
  out.fat = first(/total fat/) ?? first(/\bfat\b/, /satur|trans|mono|poly|of which/);
  out.fibre = first(/fib(re|er)/);
  out.calcium = first(/calcium/); out.iron = first(/\biron\b/); out.vitC = first(/vitamin\s*c\b|ascorbic/);
  const ss = t.toLowerCase().match(/serv(?:ing|e)\s*size[^\d]{0,20}(\d+(?:\.\d+)?)\s*(g|ml)/) || t.toLowerCase().match(/per\s*serv(?:ing|e)[^\d]{0,15}\(?\s*(\d+(?:\.\d+)?)\s*(g|ml)/);
  if (ss) out.grams = +ss[1];
  out.per = /per\s*100|100\s*(g|ml)/.test(t.toLowerCase()) || !ss ? '100' : 'serving';
  return out;
}
async function scanLabel(file) {
  scanSay(navigator.onLine ? 'Reading the label… this can take 10 to 20 seconds the first time.' : 'Reading the label…');
  try {
    const cv = await shrink(file, 1800);
    await loadJs('https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js');
    const r = await Tesseract.recognize(cv, 'eng');
    const text = r.data.text || ''; ui.scanText = text;
    const v = parseLabel(text), got = Object.entries(v).filter(([k, x]) => x != null && !['per', 'grams'].includes(k));
    if (!got.length) return scanSay('Could not read the numbers. Try again in good light with the nutrition table flat and filling the photo.');
    for (const [k, x] of Object.entries(v)) if (x != null) ui.cf[k] = x;
    if (!ui.cf.serving && v.grams) ui.cf.serving = `1 serving (${v.grams} g)`;
    scanSay(`Read ${got.length} values from the label. Please check each number against the pack, add the name, then save.`);
  } catch (e) { scanSay(navigator.onLine ? 'Could not read the photo. Try again, or type the values.' : 'Reading a label needs internet the first time. Type the values instead.'); }
}

document.addEventListener('change', ev => {
  if (ev.target.id === 'scanbar' || ev.target.id === 'scanlabel') { const fl = ev.target.files?.[0], kind = ev.target.id; ev.target.value = ''; if (fl) startCrop(fl, kind); return; }
  const e = ev.target;
  if (e.dataset.cf) ui.cf[e.dataset.cf] = e.type === 'checkbox' ? e.checked : e.value;
  if (e.dataset.ef) { const f = e.dataset.ef; if (f.startsWith('v:')) ui.ef.vals[f.slice(2)] = e.value; else ui.ef[f] = e.value; }
  if (e.dataset.c === 'tick') {
    const g = S.goals[S.me].find(x => x.id === e.dataset.id), k = pkey(g.period);
    if (e.checked) g.done[k] = true; else delete g.done[k];
    commit(e.checked ? 'Nice work' : '');
  } else if (e.dataset.c === 'buy') {
    const wk = monday(ui.grocWeek), b = S.bought[wk] || (S.bought[wk] = {});
    if (e.checked) b[e.dataset.ing] = true; else delete b[e.dataset.ing];
    commit();
  } else if (e.dataset.c === 'eat') {
    const k = e.dataset.slot, i = +e.dataset.i, d = ui.planDate, it = (menuOf(ui.plan)[d] || {})[k][i];
    const src = ui.plan + ':' + k + ':' + i + ':' + it.f, L = S.logs[S.me] || (S.logs[S.me] = {}), day = L[d] || (L[d] = {});
    day[k] = (day[k] || []).filter(x => x.src !== src);
    if (e.checked) day[k].push({ f: it.f, q: it.q, a: it.a, u: it.u, src });
    commit(e.checked ? 'Logged in Calories' : 'Removed from Calories');
  } else if (e.dataset.c === 'gitem') {
    const l = S.glists.find(x => x.id === e.dataset.l), it = l.items.find(x => x.id === e.dataset.id);
    it.done = e.checked; if (!e.checked) it.asked = false; commit();
  } else if (e.dataset.c === 'efsplit') {
    ui.ef.split = e.checked; if (e.checked && !ui.ef.with.length) ui.ef.with = S.users.map(u => u.id); render();
  } else if (e.dataset.c === 'efwith') {
    const v = e.value; ui.ef.with = e.checked ? [...new Set([...ui.ef.with, v])] : ui.ef.with.filter(x => x !== v); render();
  } else if (e.dataset.c === 'prof') {
    prof()[e.id.slice(2)] = e.value; commit();
  } else if (e.id === 'actname' || e.id === 'actmin') estimateAct();
});
document.addEventListener('input', ev => {
  const cf = ev.target.dataset?.cf; if (cf) ui.cf[cf] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value;
  const f = ev.target.dataset?.ef;
  if (f) { if (f.startsWith('v:')) ui.ef.vals[f.slice(2)] = ev.target.value; else ui.ef[f] = ev.target.value; }
  if (ev.target.id === 'foodq') { ui.q = ev.target.value; renderFoodList(); }
  if (ev.target.id === 'actmin') estimateAct();
  if (ev.target.id === 'pamt' && ui.portion) {
    ui.portion.a = +ev.target.value || 0; const fd = FOOD[ui.portion.f], u = units(fd)[ui.portion.ui], q = ui.portion.a / u.per;
    $('#ptot').innerHTML = `= <b>${r0(fd.n.kcal * q)} kcal</b> · ${r1(fd.n.protein * q)} g protein · ${r1(fd.n.carbs * q)} g carbs · ${r1(fd.n.fat * q)} g fat`;
    $('[data-a=padd]').textContent = `Add ${fmtAmt(ui.portion.a)} ${u.u}`;
  }
});
function estimateAct() {
  const met = (D.ACTIVITIES.find(a => a[0] === $('#actname').value) || [0, 4])[1];
  const w = latestW() || D.REF_WEIGHT[prof().sex === 'male' ? 'male' : 'female'];
  $('#actkcal').placeholder = r0(met * w * (+$('#actmin').value || 0) / 60);
}
document.addEventListener('submit', ev => {
  ev.preventDefault();
  const id = ev.target.id;
  if (id === 'actform') {
    const kcal = +$('#actkcal').value || +$('#actkcal').placeholder || 0;
    const A2 = S.acts[S.me] || (S.acts[S.me] = {});
    (A2[ui.logDate] = A2[ui.logDate] || []).push({ a: $('#actname').value, min: +$('#actmin').value || 0, kcal });
    commit('Activity added');
  } else if (id === 'goaltitle' || id === 'goalform') {
    const t = $('#goaltitle').value.trim(); if (!t) return;
    (S.goals[S.me] = S.goals[S.me] || []).push({ id: uid(), title: t, period: ui.gPeriod, done: {} }); commit('Goal added');
  } else if (id === 'buyform') {
    if (!document.querySelector('#buyform input[name=sw]:checked')) return toast('Pick at least one person to split with');
    S.purchases.push({ id: uid(), item: $('#buyitem').value.trim(), amount: +$('#buyamt').value, cat: $('#buycat').value, date: $('#buydate').value || today(), paidBy: $('#buyby').value, splitWith: [...document.querySelectorAll('#buyform input[name=sw]:checked')].map(x => x.value) });
    commit('Bill saved');
  } else if (id === 'pexpform') {
    const ef = ui.ef, amount = +$('#pamt').value, item = $('#pitem').value.trim(), cat = $('#pcat').value, date = $('#pdate').value || today();
    if (ef.split) {
      if (!ef.with.length) return toast('Pick who to split with');
      const shares = {};
      if (ef.mode === 'equal') ef.with.forEach(x => shares[x] = Math.round(amount / ef.with.length * 100) / 100);
      else {
        const vals = ef.with.map(x => +(ef.vals[x] || 0)), tot = vals.reduce((a, b) => a + b, 0);
        if (ef.mode === 'percent' && Math.abs(tot - 100) > 0.5) return toast(`Percentages add up to ${r1(tot)}%, not 100%`);
        if (ef.mode === 'amount' && Math.abs(tot - amount) > 1) return toast(`Amounts add up to ${rupee(tot)}, not ${rupee(amount)}`);
        ef.with.forEach((x, i) => shares[x] = ef.mode === 'percent' ? Math.round(amount * vals[i]) / 100 : vals[i]);
      }
      (S.splits = S.splits || []).push({ id: uid(), item, amount, cat, date, paidBy: S.me, shares });
    } else {
      const P = S.pexp || (S.pexp = {});
      (P[S.me] = P[S.me] || []).push({ id: uid(), item, amount, cat, date });
    }
    ui.ef = { item: '', amt: '', cat: ef.cat, date: '', split: false, with: [], mode: 'equal', vals: {} };
    commit(ef.split ? 'Split saved and shared' : 'Expense saved');
  } else if (id === 'tform') {
    const fm = ev.target, tc = {};
    for (const el of fm.querySelectorAll('input')) { const [w, k] = el.name.split('_'); if (+el.value > 0) (tc[k] = tc[k] || {})[w] = +el.value; }
    for (const [k, v] of Object.entries(tc)) if (v.min && v.max && v.max < v.min) return toast('The "to" value should be bigger');
    if (ui.sheet.v === 'home') S.homeT = tc; else { const p = prof(); p.tc = tc; delete p.kcalCustom; delete p.proteinCustom; }
    ui.sheet = null; commit('Targets saved');
  } else if (id === 'tplform') {
    const day = menuOf(ui.plan)[ui.planDate] || {}, t = { id: 'ut' + uid(), name: $('#tplname').value.trim(), note: 'Saved by ' + me().name, day: {} };
    for (const [k, items] of Object.entries(day)) t.day[k] = items.map(x => [x.f, x.q]);
    (S.utemplates = S.utemplates || []).unshift(t); ui.sheet = null; commit('Template saved');
  } else if (id === 'offform') {
    const q = $('#offq').value.trim(); if (!q) return; ui.offq = q;
    toast('Searching…');
    fetch('https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(q) + '&search_simple=1&action=process&json=1&page_size=8&fields=product_name,brands,nutriments,serving_quantity')
      .then(r => r.json()).then(j => {
        const g = (n, k, m = 1) => n[k] != null && n[k] !== '' ? Math.round(+n[k] * m * 100) / 100 : undefined;
        ui.offRes = (j.products || []).filter(x => x.product_name).map(x => { const n = x.nutriments || {}; return { name: [x.brands?.split(',')[0], x.product_name].filter(Boolean).join(' '), grams: +x.serving_quantity || 0, kcal: g(n, 'energy-kcal_100g'), protein: g(n, 'proteins_100g'), carbs: g(n, 'carbohydrates_100g'), fat: g(n, 'fat_100g'), fibre: g(n, 'fiber_100g'), calcium: g(n, 'calcium_100g', 1000), iron: g(n, 'iron_100g', 1000), vitC: g(n, 'vitamin-c_100g', 1000) }; });
        if (ui.sheet?.type === 'cfood') renderSheet();
      }).catch(() => toast('Online lookup failed. Enter the label values instead.'));
  } else if (id === 'cfform') {
    const c = ui.cf, k = c.per === 'serving' ? 1 : (+c.grams || 100) / 100, n = Object.fromEntries(D.NKEYS.map(x => [x, 0]));
    for (const x of ['kcal', 'protein', 'carbs', 'fat', 'fibre', 'calcium', 'iron', 'vitC']) n[x] = Math.round((+c[x] || 0) * k * 10) / 10;
    if (!c.name || !n.kcal) return toast('Add at least a name and calories');
    const fd = { id: 'c' + uid(), name: c.name.trim(), serving: c.serving || (c.grams ? c.grams + ' g' : '1 serving'), group: 'My foods', n, tags: ['added by ' + me().name], ing: {}, egg: !!c.egg };
    (S.cfoods = S.cfoods || []).push(fd); FOOD[fd.id] = fd;
    ui.q = fd.name; ui.grp = 'All'; ui.sheet = ui.back && ui.back.type === 'food' ? ui.back : null; save(); render(); toast('Food saved for everyone');
  } else if (id === 'glform') {
    (S.glists = S.glists || []).unshift({ id: uid(), name: $('#glname').value.trim(), items: [] }); commit('List created');
  } else if (ev.target.classList.contains('gaddform')) {
    const l = S.glists.find(x => x.id === ev.target.dataset.l), t = ev.target.elements.t.value.trim(); if (!t) return;
    l.items.push({ id: uid(), t, done: false }); commit();
    setTimeout(() => document.querySelector(`.gaddform[data-l="${l.id}"] input`)?.focus(), 0);
  } else if (id === 'bform') {
    (S.pbudget || (S.pbudget = {}))[S.me] = +$('#pbudget').value || 0; commit('Budget set');
  } else if (id === 'wform') {
    const kg = +$('#wkg').value; if (!kg) return;
    const W = S.weights[S.me] || (S.weights[S.me] = []), d = today(), ex = W.find(x => x.date === d);
    if (ex) ex.kg = kg; else W.push({ date: d, kg }); commit('Weight saved');
  } else if (id === 'uform' && cloud.on) {
    const em = $('#uemail').value.trim(); if (!em) return toast('Add their email so they can sign in');
    cloud.addMember($('#uname').value.trim(), em);
  } else if (id === 'uform') {
    const nid = 'u' + uid();
    S.users.push({ id: nid, name: $('#uname').value.trim(), email: $('#uemail').value.trim(), role: 'member' });
    S.profiles[nid] = { sex: 'female', activity: 'sedentary', diet: 'veg-egg', goal: 'lose' };
    commit('User added');
  }
});
addEventListener('hashchange', () => { ui.sheet = null; render(); scrollTo(0, 0); });

function start(data) {
  if (cloud.on) return cloud.boot();
  S = load() || (data && data.S) || seed();
  S.pexp = S.pexp || {}; S.pbudget = S.pbudget || {}; S.glists = S.glists || []; S.splits = S.splits || [];
  save(); render();
  window.claude?.hot?.snapshot?.(() => ({ S }));
}

// ---------- cloud (Supabase): login and shared data ----------
const CFG = window.NS_CONFIG || {};
const cloud = {
  on: !!(CFG.supabaseUrl && CFG.supabaseAnonKey),
  sb: null, timer: null, lastShared: '', lastPersonal: '', email: '',
  async lib() {
    if (window.supabase) return;
    await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js'; sc.onload = ok; sc.onerror = no; document.head.append(sc); });
  },
  async boot() {
    try { await this.lib(); } catch (e) { return this.screen('<h2>No connection</h2><p class="muted">Could not reach the server. Check your internet and reopen the app.</p>'); }
    const recovery = /type=recovery/.test(location.hash);
    this.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
    if (!this.listening) { this.listening = true; this.sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(() => this.login('newpass'), 0); }); }
    const { data } = await this.sb.auth.getSession();
    if (recovery && data.session) return this.login('newpass');
    if (!data.session) return this.login();
    this.email = data.session.user.email.toLowerCase();
    // show cached copy straight away, then refresh from the server
    let dirty = false;
    try { const c = localStorage.getItem(KEY + '.' + this.email); if (c) { S = JSON.parse(c); render(); } dirty = !!localStorage.getItem(KEY + '.dirty.' + this.email); } catch (e) { }
    // changes made while offline go up first, then we load everyone else's
    if (dirty && S?.cloud && navigator.onLine) { this.lastShared = ''; this.lastPersonal = ''; await this.push(); }
    await this.pull();
    if (!this.netBound) {
      this.netBound = true;
      addEventListener('online', async () => { this.offline = false; if (S?.cloud) { await this.push(); await this.pull(); } });
      addEventListener('offline', () => { this.offline = true; render(); });
    }
    addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.pullShared(); });
  },
  screen(inner) {
    $('#tabs').innerHTML = ''; $('#tabs').hidden = true; const fl = $('#pflag'); if (fl) fl.hidden = true;
    $('#view').innerHTML = header('Goals', 'Plan, eat, glow.').replace(/<a class="avatar"[^]*?<\/a>/, '') + `<main><section class="card">${inner}</section></main>`;
  },
  login(step, msg) {
    const pw = (id, ac) => `<input id="${id}" type="password" autocomplete="${ac}" placeholder="Password (8+ characters)" minlength="8" required>`;
    if (step === 'signup') {
      this.screen(`<h2>First time here</h2><p class="muted">Use the email the admin added for you, and choose a password.</p>
      <form id="signupform" style="display:grid;gap:10px"><input id="lemail" type="email" autocomplete="email" placeholder="you@example.com" required>${pw('lpass', 'new-password')}<button class="btn">Create my login</button></form>
      <p class="small"><a href="#" data-a="relogin">I already have a password</a></p>`);
    } else if (step === 'newpass') {
      this.screen(`<h2>Set a new password</h2><form id="newpassform" style="display:grid;gap:10px">${pw('lpass', 'new-password')}<button class="btn">Save password</button></form>`);
    } else if (step === 'info') {
      this.screen(`<h2>Check your email</h2><p class="muted">${esc(msg)}</p><p class="small"><a href="#" data-a="relogin">Back to sign in</a></p>`);
    } else {
      this.screen(`<h2>Sign in</h2><p class="muted">Only people the admin has added can sign in.</p>
      <form id="loginform" style="display:grid;gap:10px"><input id="lemail" type="email" autocomplete="email" placeholder="you@example.com" required>${pw('lpass', 'current-password')}<button class="btn">Sign in</button></form>
      <p class="small"><a href="#" data-a="signup">First time? Create your password</a> · <a href="#" data-a="forgot">Forgot password</a></p>`);
    }
  },
  async signIn(email, password) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) return toast(/confirm/i.test(error.message) ? 'Please confirm your email first (check your inbox).' : 'Email or password is wrong.');
    this.boot();
  },
  async signUp(email, password) {
    const { data, error } = await this.sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) return toast(error.message);
    if (data.session) return this.boot();
    this.login('info', `We sent a confirmation link to ${email}. Tap it once, then come back here and sign in with your password.`);
  },
  async forgot() {
    const email = ($('#lemail')?.value || '').trim().toLowerCase();
    if (!email) return toast('Type your email first');
    const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) return toast(error.message);
    this.login('info', `We sent a password reset link to ${email}. Open it on this device to set a new password.`);
  },
  async newPass(password) {
    const { error } = await this.sb.auth.updateUser({ password });
    if (error) return toast(error.message);
    toast('Password saved'); this.boot();
  },
  async pull() {
    const e = this.email;
    const [m, sh, pe] = await Promise.all([
      this.sb.from('members').select('*').order('created_at'),
      this.sb.from('shared').select('data').eq('id', 'home').maybeSingle(),
      this.sb.from('personal').select('data').eq('user_email', e).maybeSingle(),
    ]);
    const members = m.data || [];
    const err = m.error || sh.error || pe.error;
    if (err && S && S.cloud && (!navigator.onLine || /fetch|network|load failed/i.test(err.message))) { this.offline = true; render(); return; }
    this.offline = false;
    if (err) return this.screen(`<h2>Can't load your data</h2><p class="muted">The server said: ${esc(err.message)}</p><p class="small">Send this message to Claude.</p><button class="btn ghost" data-a="signout">Sign out</button>`);
    if (!members.some(x => x.email.toLowerCase() === e)) {
      return this.screen(`<h2>Not invited yet</h2><p class="muted">${esc(e)} is not on the member list. Ask the admin to add this email in the app.</p><button class="btn ghost" data-a="signout">Sign out</button>`);
    }
    const base = seed(), SH = sh.data?.data, P = pe.data?.data || {};
    S = {
      v: 1, cloud: true,
      users: members.map(x => ({ id: x.email.toLowerCase(), name: x.name, email: x.email, role: x.role })),
      me: e,
      profiles: { [e]: P.profile || { sex: 'female', birthYear: '', height: '', activity: 'sedentary', diet: 'veg-egg', goal: 'lose' } },
      weights: { [e]: P.weights || [] },
      menus: { home: SH ? (SH.home || {}) : base.menus.home, personal: { [e]: P.menu || {} } },
      logs: { [e]: P.logs || {} }, acts: { [e]: P.acts || {} },
      goals: { [e]: P.goals || base.goals.u1 },
      pexp: { [e]: P.pexp || [] }, pbudget: { [e]: P.pbudget || 0 },
      bought: SH?.bought || {}, purchases: SH?.purchases || [], glists: SH?.glists || [], splits: SH?.splits || [], presetSkip: SH?.presetSkip || {}, homeT: SH?.homeT || {}, cfoods: SH?.cfoods || [], utemplates: SH?.utemplates || [],
    };
    this.lastShared = JSON.stringify(this.sharedOf());
    this.lastPersonal = SH && pe.data ? JSON.stringify(this.personalOf()) : '';
    if (!SH) this.lastShared = '';
    try { localStorage.setItem(KEY + '.' + e, JSON.stringify(S)); } catch (er) { }
    render(); this.queue();
  },
  async pullShared() {
    if (!S?.cloud) return;
    const { data } = await this.sb.from('shared').select('data').eq('id', 'home').maybeSingle();
    if (!data) return;
    const SH = data.data; S.menus.home = SH.home || {}; S.bought = SH.bought || {}; S.purchases = SH.purchases || []; S.glists = SH.glists || []; S.splits = SH.splits || []; S.presetSkip = SH.presetSkip || {}; S.cfoods = SH.cfoods || []; S.utemplates = SH.utemplates || [];
    this.lastShared = JSON.stringify(this.sharedOf());
    render();
  },
  sharedOf() { return { home: S.menus.home, bought: S.bought, purchases: S.purchases, glists: S.glists || [], splits: S.splits || [], presetSkip: S.presetSkip || {}, homeT: S.homeT || {}, cfoods: S.cfoods || [], utemplates: S.utemplates || [] }; },
  personalOf() { const e = S.me; return { profile: S.profiles[e], weights: S.weights[e], menu: S.menus.personal[e], logs: S.logs[e], acts: S.acts[e], goals: S.goals[e], pexp: S.pexp[e], pbudget: S.pbudget[e] }; },
  queue() { if (!S?.cloud || !navigator.onLine) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 800); },
  async push() {
    const sh = this.sharedOf(), pe = this.personalOf(), now = new Date().toISOString();
    const jsh = JSON.stringify(sh), jpe = JSON.stringify(pe), jobs = [];
    if (jsh !== this.lastShared) jobs.push((async () => {
      // merge in lists and splits someone else added since we last loaded
      const { data } = await this.sb.from('shared').select('data').eq('id', 'home').maybeSingle();
      const R = data?.data, prev = this.lastShared ? JSON.parse(this.lastShared) : {};
      if (R) for (const key of ['glists', 'splits', 'cfoods', 'utemplates']) {
        const known = new Set((prev[key] || []).map(x => x.id)), mine = new Set((S[key] || []).map(x => x.id));
        for (const x of R[key] || []) if (!mine.has(x.id) && !known.has(x.id)) (S[key] = S[key] || []).push(x);
      }
      const body = this.sharedOf(), j = JSON.stringify(body);
      const r = await this.sb.from('shared').upsert({ id: 'home', data: body, updated_by: S.me, updated_at: now });
      if (!r.error) { this.lastShared = j; if (j !== jsh) render(); }
      return r;
    })());
    if (jpe !== this.lastPersonal) jobs.push(this.sb.from('personal').upsert({ user_email: S.me, data: pe, updated_at: now }).then(r => { if (!r.error) this.lastPersonal = jpe; return r; }));
    let res = [];
    try { res = await Promise.all(jobs); } catch (er) { res = [{ error: er }]; }
    if (res.some(r => r.error)) { if (navigator.onLine) setTimeout(() => this.queue(), 8000); return; }
    try { localStorage.removeItem(KEY + '.dirty.' + S.me); } catch (er) { }
  },
  async addMember(name, email) {
    const { error } = await this.sb.from('members').insert({ email: email.toLowerCase(), name, role: 'member' });
    if (error) return toast(error.message);
    await this.pull(); toast(name + ' can now sign in with ' + email);
  },
  async removeMember(email) {
    const { error } = await this.sb.from('members').delete().eq('email', email);
    if (error) return toast(error.message);
    await this.pull(); toast('User removed');
  },
  async signOut() { await this.sb.auth.signOut(); try { localStorage.removeItem(KEY + '.' + this.email); } catch (e) { } S = null; this.login(); },
};
document.addEventListener('submit', ev => {
  const id = ev.target.id;
  if (id === 'loginform') { ev.preventDefault(); cloud.signIn($('#lemail').value.trim().toLowerCase(), $('#lpass').value); }
  if (id === 'signupform') { ev.preventDefault(); cloud.signUp($('#lemail').value.trim().toLowerCase(), $('#lpass').value); }
  if (id === 'newpassform') { ev.preventDefault(); cloud.newPass($('#lpass').value); }
}, true);

window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});

if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai') && !location.hostname.includes('claudeusercontent')) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update().catch(() => { }); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); }); }).catch(() => { });
  let reloaded = false, hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded && !document.querySelector('.sheet input:focus')) { reloaded = true; location.reload(); } hadCtrl = true; });
}
}
