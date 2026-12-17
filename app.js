// Nutri SiNi app. Plain JavaScript, no build step.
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
  if (cloud.on) cloud.queue();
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
function applyTemplate(menu, date, tid) {
  const t = D.TEMPLATES.find(x => x.id === tid); if (!t) return;
  menu[date] = {};
  for (const [slot, items] of Object.entries(t.day)) menu[date][slot] = items.map(([f, q]) => ({ f, q }));
}

// ---------- ui state ----------
const ui = { exp: 'mine', expMonth: today().slice(0, 7), calc: '', split: 2, prefill: '', plan: 'home', planDate: today(), planView: 'week', logDate: today(), gPeriod: 'daily', groc: 'list', grocWeek: today(), month: today().slice(0, 7), sheet: null, q: '', grp: 'All' };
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
  let kcal = perKg * calcW;
  if (p.goal === 'lose') kcal = Math.max(1000, kcal - 500);
  const protein = (p.goal === 'lose' ? 1.0 : 0.83) * calcW;
  let bmr = null;
  if (ready) {
    const eq = sex === 'female'
      ? (age < 30 ? [14.818, 486.6] : age < 60 ? [8.126, 845.6] : [9.082, 658.5])
      : (age < 30 ? [15.057, 692.2] : age < 60 ? [11.472, 873.1] : [11.711, 587.7]);
    bmr = (eq[0] * w + eq[1]) * 0.9;
  }
  const t = { kcal, protein };
  for (const [k, v] of Object.entries(D.MICRO_TARGETS[sex])) t[k] = v[0];
  return { ready, bmi, bmr, w, calcW, t, ear: D.MICRO_TARGETS[sex] };
}
const bmiLabel = b => b < 18.5 ? 'Underweight' : b < 23 ? 'Healthy range' : b < 25 ? 'Overweight' : 'Obese range';
function sum(items) {
  const t = Object.fromEntries(D.NKEYS.map(k => [k, 0]));
  for (const it of items || []) { const fd = FOOD[it.f]; if (!fd) continue; for (const k of D.NKEYS) t[k] += fd.n[k] * it.q; }
  return t;
}
const dayItems = day => Object.values(day || {}).flat();
const burnt = (date, id = S.me) => ((S.acts[id] || {})[date] || []).reduce((a, x) => a + x.kcal, 0);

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
    return `<div class="bar"><span>${n[3]}</span><div class="track"><div class="fill ${cls}" style="width:${Math.min(100, p * 100)}%"></div></div><span class="v">${r1(v)} / ${r1(tgt)}${n[2] === 'kcal' ? '' : ' ' + n[2]}</span></div>`;
  }).join('');
}
const MICRO = ['iron', 'zinc', 'vitA', 'vitC', 'folate', 'b12', 'vitD', 'calcium', 'omega3'];
function itemRow(it, ctx, i, slot, editable) {
  const fd = FOOD[it.f]; if (!fd) return '';
  return `<div class="item"><div class="nm">${esc(fd.name)}<small>${esc(fd.serving)} × ${it.q} · ${r0(fd.n.kcal * it.q)} kcal · ${r1(fd.n.protein * it.q)} g protein</small></div>
  ${editable ? `<div class="qty"><button data-a="qty" data-ctx="${ctx}" data-slot="${slot}" data-i="${i}" data-d="-0.5" aria-label="Less">−</button><span>${it.q}</span><button data-a="qty" data-ctx="${ctx}" data-slot="${slot}" data-i="${i}" data-d="0.5" aria-label="More">+</button></div>` : ''}</div>`;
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
    <div>${ring(eaten.kcal, T.t.kcal, 'var(--clay)', r0(eaten.kcal), 'of ' + r0(T.t.kcal) + ' kcal')}<div class="small" style="margin-top:4px">Calories</div></div>
    <div>${ring(eaten.protein, T.t.protein, 'var(--sage)', r0(eaten.protein) + ' g', 'of ' + r0(T.t.protein) + ' g')}<div class="small" style="margin-top:4px">Protein</div></div></div>
    <div class="stats"><div><b>${r0(b)}</b>burnt</div><div><b>${r0(Math.max(0, left))}</b>kcal left</div><div><b>${r0(eaten.fibre)} g</b>fibre</div></div></section>
  <section class="card"><div class="spread"><h2>Today's goals</h2><span class="muted">${doneN} of ${daily.length} done</span></div>
  <div class="prog"><div style="width:${daily.length ? doneN / daily.length * 100 : 0}%"></div></div>
  <div style="margin-top:6px">${daily.length ? daily.map(g => goalRow(g)).join('') : '<div class="empty">No daily goals yet.</div>'}</div>
  ${others.length ? `<h3 style="margin:14px 0 4px">This week and month</h3>${others.map(g => goalRow(g)).join('')}` : ''}
  <a class="small" href="#goals">All goals</a></section></main>`;
}

function vPlan() {
  const menu = menuOf(ui.plan), d = ui.planDate, day = menu[d] || {}, T = targets();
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
  return header('Menu', ui.plan === 'home' ? 'The home menu everyone sees. Vegetarian, cooked at home.' : 'Your own menu, just for you. Egg and outside food welcome.') + `<main>
  <div class="seg" style="margin-bottom:12px"><button class="${ui.plan === 'home' ? 'on' : ''}" data-a="ptype" data-v="home">Home menu</button><button class="${ui.plan === 'personal' ? 'on' : ''}" data-a="ptype" data-v="personal">My menu</button></div>
  <section class="card"><div class="chips" style="margin-bottom:8px"><button class="chip ${ui.planView === 'week' ? 'on' : ''}" data-a="pview" data-v="week">Week</button><button class="chip ${ui.planView === 'month' ? 'on' : ''}" data-a="pview" data-v="month">Month</button></div>${cal}</section>
  <section class="card"><div class="spread"><h2>${nice(d)}</h2><span class="muted">${r0(tot.kcal)} kcal · ${r0(tot.protein)} g protein</span></div>
  ${D.SLOTS.map(([k, lab]) => `<div class="slot"><div class="slot-h"><h3>${lab}</h3><button class="btn sm ghost" data-a="addfood" data-ctx="plan" data-slot="${k}">+ Add</button></div>
    ${(day[k] || []).length ? day[k].map((it, i) => itemRow(it, 'plan', i, k, true)).join('') : '<div class="empty">Nothing planned</div>'}</div>`).join('')}
  <div class="row" style="margin-top:12px"><button class="btn soft sm" data-a="tplsheet">Use a template</button><button class="btn soft sm" data-a="copyweek">Copy day to whole week</button><button class="btn soft sm" data-a="copymonth">Copy week to next 3 weeks</button><button class="btn ghost sm" data-a="clearday">Clear day</button></div></section>
  <section class="card"><h2>This day vs your targets</h2>${bars(tot, T, ['kcal', 'protein', ...MICRO])}</section></main>`;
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

function shopping(wkStart) {
  const ppl = S.users.length, need = {};
  for (const d of weekDays(wkStart)) for (const it of dayItems(S.menus.home[d])) {
    const fd = FOOD[it.f]; if (!fd) continue;
    for (const [ing, g] of Object.entries(fd.ing)) need[ing] = (need[ing] || 0) + g * it.q * ppl;
  }
  const byCat = {};
  for (const [ing, g] of Object.entries(need)) { const c = D.ING[ing] || 'Other'; (byCat[c] = byCat[c] || []).push([ing, g]); }
  return byCat;
}
const fmtQty = (ing, g) => ['Banana', 'Guava', 'Orange', 'Amla', 'Apple', 'Eggs'].includes(ing) ? `${r0(g)} pcs` : ['Milk', 'Curd'].includes(ing) ? (g >= 1000 ? `${r1(g / 1000)} L` : `${r0(g)} ml`) : g >= 1000 ? `${r1(g / 1000)} kg` : `${r0(g / 10) * 10} g`;
function vGroc() {
  let body = '';
  if (ui.groc === 'list') {
    const wk = monday(ui.grocWeek), byCat = shopping(wk), bk = S.bought[wk] || {};
    body = `<section class="card"><div class="spread"><button class="icon-btn" data-a="gweek" data-d="-7" aria-label="Previous week">‹</button><b>Week of ${nice(wk)}</b><button class="icon-btn" data-a="gweek" data-d="7" aria-label="Next week">›</button></div>
    <p class="small">From the home menu, for ${S.users.length} people, raw weights. Tick items as you buy them.</p></section>
    ${Object.keys(byCat).length ? D.CATS.filter(c => byCat[c]).map(c => `<section class="card"><h3 style="margin-bottom:6px">${c}</h3>${byCat[c].sort().map(([ing, g]) => `<div class="goal ${bk[ing] ? 'done' : ''}"><input type="checkbox" class="tick" data-c="buy" data-ing="${esc(ing)}" ${bk[ing] ? 'checked' : ''} aria-label="${esc(ing)}"><div class="t">${esc(ing)}</div><span class="muted">${fmtQty(ing, g)}</span></div>`).join('')}</section>`).join('') : '<section class="card"><div class="empty">No home menu planned for this week yet.</div></section>'}`;
  } else {
    const m = ui.month, list = S.purchases.filter(p => p.date.slice(0, 7) === m).sort((a, b) => a.date < b.date ? 1 : -1);
    const total = list.reduce((a, p) => a + +p.amount, 0), byCat = {}, paid = {};
    const owe = {}, ids = S.users.map(u => u.id);
    list.forEach(p => {
      byCat[p.cat] = (byCat[p.cat] || 0) + +p.amount; paid[p.paidBy] = (paid[p.paidBy] || 0) + +p.amount;
      const sw = (p.splitWith && p.splitWith.length ? p.splitWith : ids);
      sw.forEach(x => owe[x] = (owe[x] || 0) + +p.amount / sw.length);
    });
    const max = Math.max(1, ...Object.values(byCat));
    const nameOf = id => S.users.find(u => u.id === id)?.name || 'Former user';
    const people = [...new Set([...ids, ...Object.keys(paid), ...Object.keys(owe)])];
    const bal = Object.fromEntries(people.map(x => [x, (paid[x] || 0) - (owe[x] || 0)]));
    // who pays whom, fewest payments
    const cred = people.filter(x => bal[x] > 0.5).map(x => [x, bal[x]]).sort((a, b) => b[1] - a[1]);
    const debt = people.filter(x => bal[x] < -0.5).map(x => [x, -bal[x]]).sort((a, b) => b[1] - a[1]);
    const settle = [];
    for (let i = 0, j = 0; i < debt.length && j < cred.length;) {
      const amt = Math.min(debt[i][1], cred[j][1]); settle.push([debt[i][0], cred[j][0], amt]);
      debt[i][1] -= amt; cred[j][1] -= amt; if (debt[i][1] < 0.5) i++; if (cred[j][1] < 0.5) j++;
    }
    const [y, mo] = m.split('-').map(Number);
    body = `<section class="card"><div class="spread"><button class="icon-btn" data-a="gmonth" data-d="-1" aria-label="Previous month">‹</button><b>${MON[mo - 1]} ${y}</b><button class="icon-btn" data-a="gmonth" data-d="1" aria-label="Next month">›</button></div>
      <div class="big">${rupee(total)}</div><div class="muted">household total this month</div></section>
    <section class="card"><h2>Split</h2><div class="list">${people.map(x => `<div class="li"><span>${esc(nameOf(x))}<br><span class="small">paid ${rupee(paid[x] || 0)} · share ${rupee(owe[x] || 0)}</span></span><b style="color:${bal[x] >= 0 ? 'var(--sage)' : 'var(--clay)'}">${Math.abs(bal[x]) < 0.5 ? 'settled' : (bal[x] > 0 ? 'gets back ' : 'owes ') + rupee(Math.abs(bal[x]))}</b></div>`).join('')}</div>
      ${settle.length ? `<h3 style="margin:12px 0 4px">To settle up</h3>${settle.map(([a, b, m]) => `<div class="small">${esc(nameOf(a))} pays ${esc(nameOf(b))} <b>${rupee(m)}</b></div>`).join('')}` : ''}</section>
    <section class="card"><h2>By category</h2><div class="money-bars">${Object.keys(byCat).length ? Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="bar"><span>${esc(c)}</span><div class="track"><div class="fill" style="width:${v / max * 100}%"></div></div><span class="v">${rupee(v)}</span></div>`).join('') : '<div class="empty">No spending this month yet.</div>'}</div></section>
    <section class="card"><h2>Add a bill</h2><form id="buyform" class="grid2">
      <label class="f">Item<input id="buyitem" placeholder="Vegetables from market" required></label>
      <label class="f">Amount (₹)<input id="buyamt" type="number" inputmode="decimal" min="0" step="any" required></label>
      <label class="f">Category<select id="buycat">${D.CATS.map(c => `<option>${c}</option>`).join('')}</select></label>
      <label class="f">Date<input id="buydate" type="date" value="${today()}"></label>
      <label class="f">Paid by<select id="buyby">${S.users.map(u => `<option value="${u.id}" ${u.id === S.me ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>
      <div class="f" style="grid-column:1/-1"><span>Split between</span><div class="chips" style="flex-wrap:wrap">${S.users.map(u => `<label class="chip pick"><input type="checkbox" name="sw" value="${esc(u.id)}" checked> ${esc(u.name)}</label>`).join('')}</div></div>
      <div style="align-self:end"><button class="btn" style="width:100%">Save bill</button></div></form></section>
    <section class="card"><h2>Bills</h2><div class="list">${list.length ? list.map(p => `<div class="li"><span>${esc(p.item)}<br><span class="small">${nice(p.date)} · ${esc(p.cat)} · paid by ${esc(nameOf(p.paidBy))}${p.splitWith && p.splitWith.length && p.splitWith.length < ids.length ? ' · split with ' + p.splitWith.map(x => esc(nameOf(x))).join(', ') : ' · split with all'}</span></span><span>${rupee(p.amount)} <button class="icon-btn" data-a="delbuy" data-id="${p.id}" aria-label="Delete bill">×</button></span></div>`).join('') : '<div class="empty">No bills yet.</div>'}</div></section>`;
  }
  return header('Groceries', 'Shopping lists and shared household bills.') + `<main>
  <div class="seg" style="margin-bottom:12px"><button class="${ui.groc === 'list' ? 'on' : ''}" data-a="gtab" data-v="list">Shopping list</button><button class="${ui.groc === 'spend' ? 'on' : ''}" data-a="gtab" data-v="spend">Household expenses</button></div>${body}</main>`;
}

function vMe() {
  const p = prof(), T = targets(), ws = (S.weights[S.me] || []).slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const sel = (id, opts, v) => `<select id="${id}" data-c="prof">${opts.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return header(me().name, (isAdmin() ? 'Admin' : 'Member') + ' · profile and settings') + `<main>
  <section class="card"><h2>Your numbers</h2>
    ${T.ready ? `<div class="grid2"><div><div class="big">${r1(T.bmi)}</div><div class="muted">BMI · ${bmiLabel(T.bmi)}</div></div><div><div class="big">${r0(T.bmr)}</div><div class="muted">BMR, kcal at rest</div></div>
    <div><div class="big">${r0(T.t.kcal)}</div><div class="muted">daily calorie target</div></div><div><div class="big">${r0(T.t.protein)} g</div><div class="muted">daily protein</div></div></div>
    <p class="small">Indian BMI ranges: healthy 18.5 to 22.9, overweight from 23, obese from 25. ${T.bmi > 23 ? `Targets use a healthy-range weight of ${r1(T.calcW)} kg. ` : ''}${p.goal === 'lose' ? 'Weight-loss mode takes 500 kcal off, never below 1,000 kcal.' : ''}</p>`
      : '<p class="muted">Add your height and weight below to see BMI, BMR and your targets.</p>'}</section>
  <section class="card"><h2>Profile</h2><div class="grid2">
    <label class="f">Sex${sel('p_sex', [['female', 'Female'], ['male', 'Male']], p.sex)}</label>
    <label class="f">Birth year<input id="p_birthYear" data-c="prof" type="number" inputmode="numeric" placeholder="1995" value="${esc(p.birthYear)}"></label>
    <label class="f">Height (cm)<input id="p_height" data-c="prof" type="number" inputmode="decimal" placeholder="160" value="${esc(p.height)}"></label>
    <label class="f">Activity${sel('p_activity', [['sedentary', 'Mostly sitting'], ['moderate', 'Moderately active'], ['heavy', 'Very active']], p.activity)}</label>
    <label class="f">Diet${sel('p_diet', [['veg', 'Vegetarian'], ['veg-egg', 'Vegetarian + egg']], p.diet)}</label>
    <label class="f">Goal${sel('p_goal', [['lose', 'Lose weight'], ['maintain', 'Maintain']], p.goal)}</label></div></section>
  <section class="card"><h2>Weight</h2><form id="wform" class="row"><input id="wkg" type="number" inputmode="decimal" step="0.1" placeholder="Weight in kg" style="flex:1" required><button class="btn">Save</button></form>
    <div class="list" style="margin-top:8px">${ws.slice(0, 8).map(w => `<div class="li"><span>${nice(w.date)}</span><b>${w.kg} kg</b></div>`).join('') || '<div class="empty">No weight saved yet.</div>'}</div></section>
  ${isAdmin() ? `<section class="card"><h2>Users</h2><p class="small">Only you (admin) can add or remove people. They create their password in the app using the email you add here.</p><div class="list">${S.users.map(u => `<div class="li"><span>${esc(u.name)}<br><span class="small">${esc(u.email || 'no email yet')} · ${u.role}</span></span>${u.id !== S.me ? `<button class="icon-btn" data-a="deluser" data-id="${u.id}" aria-label="Remove user">×</button>` : ''}</div>`).join('')}</div>
    <form id="uform" class="grid2" style="margin-top:10px"><label class="f">Name<input id="uname" required></label><label class="f">Email<input id="uemail" type="email"></label><div></div><div style="align-self:end"><button class="btn" style="width:100%">Add user</button></div></form></section>` : ''}
  ${cloud.on ? `<section class="card"><h2>Account</h2><p class="small">Signed in as ${esc(S.me)}</p><button class="btn ghost sm" data-a="signout">Sign out</button></section>` : `<section class="card"><h2>Preview tools</h2><p class="small">Until login is connected, switch who is using the app here.</p>
    <div class="chips">${S.users.map(u => `<button class="chip ${u.id === S.me ? 'on' : ''}" data-a="as" data-id="${u.id}">${esc(u.name)}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-a="reset">Reset sample data</button></div></section>`}
  <p class="small" style="padding:0 6px">Targets from ICMR-NIN Nutrient Requirements for Indians (2020) and Dietary Guidelines for Indians (2024). Food values are approximate. General guidance, not medical advice.</p></main>`;
}

const PCATS = ['Food and eating out', 'Travel', 'Shopping', 'Bills and recharge', 'Health and beauty', 'Fitness', 'Gifts', 'Other'];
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
    const m = ui.expMonth, mine = ((S.pexp || {})[S.me] || []).filter(p => p.date.slice(0, 7) === m).sort((a, b) => a.date < b.date ? 1 : -1);
    const total = mine.reduce((a, p) => a + +p.amount, 0), byCat = {};
    mine.forEach(p => byCat[p.cat] = (byCat[p.cat] || 0) + +p.amount);
    const budget = +((S.pbudget || {})[S.me] || 0), max = Math.max(1, ...Object.values(byCat));
    const [y, mo] = m.split('-').map(Number);
    body = `<section class="card"><div class="spread"><button class="icon-btn" data-a="emonth" data-d="-1" aria-label="Previous month">‹</button><b>${MON[mo - 1]} ${y}</b><button class="icon-btn" data-a="emonth" data-d="1" aria-label="Next month">›</button></div>
      <div class="big">${rupee(total)}</div><div class="muted">spent this month${budget ? ` · ${total <= budget ? rupee(budget - total) + ' left of ' : rupee(total - budget) + ' over '}${rupee(budget)} budget` : ''}</div>
      ${budget ? `<div class="prog"><div style="width:${Math.min(100, total / budget * 100)}%;background:${total > budget ? 'var(--rose)' : 'var(--mustard)'}"></div></div>` : ''}
      <form id="bform" class="row" style="margin-top:12px"><input id="pbudget" type="number" inputmode="decimal" min="0" placeholder="Monthly budget (₹)" value="${budget || ''}" style="flex:1"><button class="btn soft">Set budget</button></form></section>
    <section class="card"><h2>Add an expense</h2><form id="pexpform" class="grid2">
      <label class="f">What for<input id="pitem" placeholder="Coffee with friends" required></label>
      <label class="f">Amount (₹)<input id="pamt" type="number" inputmode="decimal" min="0" step="any" required value="${ui.prefill || ''}"></label>
      <label class="f">Category<select id="pcat">${PCATS.map(c => `<option>${c}</option>`).join('')}</select></label>
      <label class="f">Date<input id="pdate" type="date" value="${today()}"></label>
      <div></div><div style="align-self:end"><button class="btn" style="width:100%">Save</button></div></form></section>
    <section class="card"><h2>By category</h2><div class="money-bars">${Object.keys(byCat).length ? Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="bar"><span>${esc(c)}</span><div class="track"><div class="fill" style="width:${v / max * 100}%"></div></div><span class="v">${rupee(v)}</span></div>`).join('') : '<div class="empty">Nothing spent this month yet.</div>'}</div></section>
    <section class="card"><h2>Expenses</h2><div class="list">${mine.length ? mine.map(p => `<div class="li"><span>${esc(p.item)}<br><span class="small">${nice(p.date)} · ${esc(p.cat)}</span></span><span>${rupee(p.amount)} <button class="icon-btn" data-a="delpexp" data-id="${p.id}" aria-label="Delete expense">×</button></span></div>`).join('') : '<div class="empty">No expenses yet.</div>'}</div></section>`;
  } else {
    const res = calcEval(ui.calc), ppl = ui.split || 2;
    const keys = ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '00', '0', '.', '='];
    body = `<section class="card calc"><div class="screen"><div class="expr">${esc(ui.calc || '0')}</div><div class="res">${rupee(res).replace('₹', '₹ ')}</div></div>
      <div class="keys">${keys.map(k => `<button data-a="key" data-k="${k}" class="${'+-×÷='.includes(k) ? 'op' : k === 'C' || k === '⌫' || k === '%' ? 'fn' : ''}">${k}</button>`).join('')}</div></section>
    <section class="card"><h2>Split it</h2><div class="spread"><span class="muted">Between</span><div class="qty"><button data-a="split" data-d="-1" aria-label="Fewer people">−</button><span>${ppl}</span><button data-a="split" data-d="1" aria-label="More people">+</button></div><span class="muted">people</span></div>
      <div class="big" style="margin-top:8px">${rupee(res / ppl)} <span class="muted">each</span></div></section>
    <button class="btn" style="width:100%" data-a="calcadd">Add ${rupee(res)} to my expenses</button>`;
  }
  return header('Expenses', 'Your own spending. Only you see this.') + `<main>
  <div class="seg" style="margin-bottom:12px"><button class="${ui.exp === 'mine' ? 'on' : ''}" data-a="etab" data-v="mine">My expenses</button><button class="${ui.exp === 'calc' ? 'on' : ''}" data-a="etab" data-v="calc">Calculator</button></div>${body}</main>`;
}

// ---------- sheet ----------
function sheet() {
  if (!ui.sheet) return '';
  let inner = '';
  if (ui.sheet.type === 'food') {
    const home = ui.sheet.ctx === 'plan' && ui.plan === 'home';
    const groups = ['All', ...new Set(D.FOODS.map(x => x.group))];
    const q = ui.q.trim().toLowerCase();
    const list = D.FOODS.filter(x => !(home && x.egg) && !(prof().diet === 'veg' && x.egg) && (ui.grp === 'All' || x.group === ui.grp) && (!q || (x.name + ' ' + x.tags.join(' ')).toLowerCase().includes(q)));
    inner = `<div class="spread"><h2>Add to ${D.SLOTS.find(s => s[0] === ui.sheet.slot)[1].toLowerCase()}</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div>
    ${home ? '<p class="small">Home menu: egg dishes are hidden because egg is not cooked at home.</p>' : ''}
    <input id="foodq" type="search" placeholder="Search jowar, dal, amla, iron…" value="${esc(ui.q)}" style="margin:8px 0">
    <div class="chips">${groups.map(g => `<button class="chip ${ui.grp === g ? 'on' : ''}" data-a="grp" data-v="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    <div id="foodlist">${list.map(x => `<div class="food"><div class="nm">${esc(x.name)}<small>${esc(x.serving)} · ${r0(x.n.kcal)} kcal · ${r1(x.n.protein)} g protein</small>${x.tags.slice(0, 3).map(t => `<span class="tag ${x.egg ? 'egg' : ''}">${esc(t)}</span>`).join('')}</div><button class="btn sm" data-a="pick" data-f="${x.id}">Add</button></div>`).join('') || '<div class="empty">No match.</div>'}</div>`;
  } else if (ui.sheet.type === 'tpl') {
    inner = `<div class="spread"><h2>Day templates</h2><button class="icon-btn" data-a="close" aria-label="Close">×</button></div><p class="small">Replaces ${nice(ui.planDate)} on the ${ui.plan === 'home' ? 'home menu' : 'your menu'}.</p>
    ${D.TEMPLATES.map(t => { const tot = sum(Object.values(t.day).flat().map(([f, q]) => ({ f, q }))); return `<button class="tpl" data-a="usetpl" data-id="${t.id}"><b>${esc(t.name)}</b><span class="small">${esc(t.note)} · about ${r0(tot.kcal)} kcal, ${r0(tot.protein)} g protein</span></button>`; }).join('')}`;
  } else if (ui.sheet.type === 'confirm') {
    inner = `<h2>${esc(ui.sheet.title)}</h2><p class="muted">${esc(ui.sheet.text)}</p><div class="row"><button class="btn" data-a="confirm">${esc(ui.sheet.ok)}</button><button class="btn ghost" data-a="close">Cancel</button></div>`;
  }
  return `<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div></div>`;
}

// ---------- render ----------
function render() {
  if (!S) return;
  const r = route();
  const views = { home: vHome, menu: vPlan, calories: vLog, groceries: vGroc, expenses: vExp, goals: vGoals, me: vMe };
  $('#view').innerHTML = views[r]();
  $('#tabs').innerHTML = `<div class="in">${TABS.map(([k, l, ic]) => `<a href="#${k}" class="${r === k ? 'on' : ''}" aria-label="${l}">${svgI(ic || k)}<span>${l}</span></a>`).join('')}</div>`;
  $('#sheet').innerHTML = sheet();
  const fl = $('#pflag'); if (fl) fl.hidden = cloud.on;
  $('#tabs').hidden = false;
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
    const items = ((src[ui.logDate] || {})[k] || []).map(x => ({ f: x.f, q: x.q }));
    if (!items.length) return toast('Nothing planned there');
    target('log')[k] = items; commit('Logged');
  },
  qty(e) {
    const day = target(e.dataset.ctx), arr = day[e.dataset.slot], i = +e.dataset.i;
    arr[i].q = Math.round((arr[i].q + +e.dataset.d) * 10) / 10;
    if (arr[i].q <= 0) arr.splice(i, 1);
    commit();
  },
  addfood(e) { ui.sheet = { type: 'food', ctx: e.dataset.ctx, slot: e.dataset.slot }; ui.q = ''; ui.grp = 'All'; renderSheet(); },
  pick(e) {
    const day = target(ui.sheet.ctx), k = ui.sheet.slot;
    (day[k] = day[k] || []).push({ f: e.dataset.f, q: 1 }); save(); render(); toast('Added ' + FOOD[e.dataset.f].name);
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
  clearday() { confirmThen('Clear this day?', `All meals on ${nice(ui.planDate)} will be removed.`, 'Clear', () => { delete menuOf(ui.plan)[ui.planDate]; commit('Cleared'); }); },
  lday(e) { ui.logDate = addDays(ui.logDate, +e.dataset.d); render(); },
  delact(e) { S.acts[S.me][ui.logDate].splice(+e.dataset.i, 1); commit(); },
  gper(e) { ui.gPeriod = e.dataset.v; render(); },
  delgoal(e) { const g = S.goals[S.me].find(x => x.id === e.dataset.id); confirmThen('Delete goal?', g.title, 'Delete', () => { S.goals[S.me] = S.goals[S.me].filter(x => x !== g); commit('Goal deleted'); }); },
  gtab(e) { ui.groc = e.dataset.v; render(); },
  gweek(e) { ui.grocWeek = addDays(ui.grocWeek, +e.dataset.d); render(); },
  gmonth(e) { const [y, m] = ui.month.split('-').map(Number), d = new Date(y, m - 1 + +e.dataset.d, 1); ui.month = ds(d).slice(0, 7); render(); },
  delbuy(e) { S.purchases = S.purchases.filter(p => p.id !== e.dataset.id); commit('Bill deleted'); },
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
  calcadd() { const r = calcEval(ui.calc); if (!(r > 0)) return toast('Enter an amount first'); ui.prefill = r; ui.exp = 'mine'; render(); $('#pitem').focus(); },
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
document.addEventListener('change', ev => {
  const e = ev.target;
  if (e.dataset.c === 'tick') {
    const g = S.goals[S.me].find(x => x.id === e.dataset.id), k = pkey(g.period);
    if (e.checked) g.done[k] = true; else delete g.done[k];
    commit(e.checked ? 'Nice work' : '');
  } else if (e.dataset.c === 'buy') {
    const wk = monday(ui.grocWeek), b = S.bought[wk] || (S.bought[wk] = {});
    if (e.checked) b[e.dataset.ing] = true; else delete b[e.dataset.ing];
    commit();
  } else if (e.dataset.c === 'prof') {
    prof()[e.id.slice(2)] = e.value; commit();
  } else if (e.id === 'actname' || e.id === 'actmin') estimateAct();
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'foodq') { ui.q = ev.target.value; renderFoodList(); }
  if (ev.target.id === 'actmin') estimateAct();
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
    const P = S.pexp || (S.pexp = {});
    (P[S.me] = P[S.me] || []).push({ id: uid(), item: $('#pitem').value.trim(), amount: +$('#pamt').value, cat: $('#pcat').value, date: $('#pdate').value || today() });
    ui.prefill = ''; commit('Expense saved');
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
  S.pexp = S.pexp || {}; S.pbudget = S.pbudget || {};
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
    try { const c = localStorage.getItem(KEY + '.' + this.email); if (c) { S = JSON.parse(c); render(); } } catch (e) { }
    await this.pull();
    addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.pullShared(); });
  },
  screen(inner) {
    $('#tabs').innerHTML = ''; $('#tabs').hidden = true; const fl = $('#pflag'); if (fl) fl.hidden = true;
    $('#view').innerHTML = header('Nutri SiNi', 'Plan, eat, glow.').replace(/<a class="avatar"[^]*?<\/a>/, '') + `<main><section class="card">${inner}</section></main>`;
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
      bought: SH?.bought || {}, purchases: SH?.purchases || [],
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
    const SH = data.data; S.menus.home = SH.home || {}; S.bought = SH.bought || {}; S.purchases = SH.purchases || [];
    this.lastShared = JSON.stringify(this.sharedOf());
    render();
  },
  sharedOf() { return { home: S.menus.home, bought: S.bought, purchases: S.purchases }; },
  personalOf() { const e = S.me; return { profile: S.profiles[e], weights: S.weights[e], menu: S.menus.personal[e], logs: S.logs[e], acts: S.acts[e], goals: S.goals[e], pexp: S.pexp[e], pbudget: S.pbudget[e] }; },
  queue() { if (!S?.cloud) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 800); },
  async push() {
    const sh = this.sharedOf(), pe = this.personalOf(), now = new Date().toISOString();
    const jsh = JSON.stringify(sh), jpe = JSON.stringify(pe), jobs = [];
    if (jsh !== this.lastShared) jobs.push(this.sb.from('shared').upsert({ id: 'home', data: sh, updated_by: S.me, updated_at: now }).then(r => { if (!r.error) this.lastShared = jsh; return r; }));
    if (jpe !== this.lastPersonal) jobs.push(this.sb.from('personal').upsert({ user_email: S.me, data: pe, updated_at: now }).then(r => { if (!r.error) this.lastPersonal = jpe; return r; }));
    const res = await Promise.all(jobs);
    if (res.some(r => r.error)) toast('Not saved to the cloud yet. Will retry.'), setTimeout(() => this.queue(), 5000);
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
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
}
