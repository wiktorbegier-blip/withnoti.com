// NōTI site. Everything here is progressive: without it the page still reads and the form still posts.
document.documentElement.classList.add('js');
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- the menu on narrow screens ----
const toggle = $('.menu-toggle');
const nav = $('#site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); toggle.setAttribute('aria-expanded', String(open)); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); } });
}

// ---- the hero: the platform at work, as one story on a loop ----
// The interface is there from the first frame. Then one client goes through it: the call, the proposal and the
// founder's approval, the signature, the deposit, the kickoff, and a question asked at the end.
const plane = $('.cluster__plane');
if (plane) {
  const q = (sel) => $(sel, plane);
  const node = (n) => q(`.pc-run li[data-node="${n}"]`);
  const call = q('.pc-call'), prop = q('.pc-prop'), phone = q('.pc-phone'), pay = q('.pc-pay'), toast = q('.pc-toast'), ask = q('.pc-ask'), app = q('.pc-app');
  const deal = q('.pc-deal--hero');
  const dealAv = q('[data-av]');
  const lines = $$('.pc-line', plane);
  const bars = $$('.pc-bars i', plane);
  const typed = q('[data-type]');
  const kpi = (name) => q(`[data-kpi="${name}"]`);
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const say = (key, value) => { const el = q(`[data-t="${key}"]`); if (el) el.textContent = value; };
  const STATES = ['is-live', 'is-done', 'is-busy', 'is-in', 'is-chips', 'is-priced', 'is-gate', 'is-aim', 'is-pressed', 'is-signed', 'is-paid', 'is-hot', 'is-answered', 'is-dim', 'is-lit'];
  let timers = [];
  let frames = [];
  let runs = 127;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  function count(el, ms) {
    const from = Number(el.dataset.from), to = Number(el.dataset.count), start = performance.now();
    const tick = (now) => { const k = Math.min(1, (now - start) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) frames.push(requestAnimationFrame(tick)); };
    frames.push(requestAnimationFrame(tick));
  }
  function type(el, ms) {
    const text = el.dataset.type; el.textContent = '';
    [...text].forEach((ch, i) => later((ms / text.length) * i, () => { el.textContent += ch; }));
  }
  const busy = (n, text) => { const li = node(n); li.classList.remove('is-done'); li.classList.add('is-busy'); say(`n${n}`, text); };
  const done = (n, text) => { const li = node(n); li.classList.remove('is-busy'); li.classList.add('is-done'); say(`n${n}`, text); };
  const ran = () => { runs += 1; say('runs', runs); bars[18 + (runs - 128)]?.classList.add('is-lit'); };
  const move = (col, tag, av) => { deal.style.setProperty('--col', col); deal.classList.add('is-in'); say('tag', tag); dealAv.className = `av av-${av}`; };

  function reset() {
    for (const t of timers) clearTimeout(t);
    for (const f of frames) cancelAnimationFrame(f);
    timers = []; frames = []; runs = 127;
    for (const el of $$(STATES.map((c) => `.${c}`).join(','), plane)) el.classList.remove(...STATES);
    for (const el of $$('[data-t]', plane)) el.textContent = el.dataset.idle;
    for (const el of $$('[data-count]', plane)) el.textContent = fmt(Number(el.dataset.from));
    deal.style.setProperty('--col', 0);
    typed.textContent = '';
  }

  function finalState() { // for people who asked for no motion: the scene as it stands at the end
    reset();
    call.classList.add('is-done', 'is-chips'); lines.forEach((l) => l.classList.add('is-in')); say('call', 'Call ended'); say('clock', '24:10');
    prop.classList.add('is-done', 'is-priced'); say('trace', 'Sent'); say('gate', 'Approved by you'); say('btn', 'Sent');
    phone.classList.add('is-live', 'is-signed', 'is-paid'); say('sign', 'Signed'); say('due', 'Paid');
    pay.classList.add('is-live'); say('pay', 'Deposit paid'); say('receipt', 'Receipt sent');
    toast.classList.add('is-live');
    done(1, '3 goals found'); done(2, '2 options'); done(3, 'Approved'); done(4, 'Signed'); done(5, 'Paid'); done(6, 'Booked');
    for (const el of $$('[data-count]', plane)) el.textContent = fmt(Number(el.dataset.count));
    say('runs', 132); say('delta', '5 invoices'); bars.slice(18, 23).forEach((bar) => bar.classList.add('is-lit'));
    move(4, 'Mon 10:00', 5);
  }

  function play() {
    reset();
    // 1. the call: the notes agent listens, and a deal appears on the board
    later(700, () => { call.classList.add('is-live'); say('call', 'Live call'); say('clock', '12:41'); busy(1, 'Taking notes'); });
    later(1400, () => lines[0].classList.add('is-in'));
    later(2200, () => lines[1].classList.add('is-in'));
    later(2900, () => call.classList.add('is-chips'));
    later(3500, () => { call.classList.remove('is-live'); call.classList.add('is-done'); say('call', 'Call ended'); say('clock', '24:10'); done(1, '3 goals found'); move(0, '$18,400', 1); ran(); });
    // 2. the proposal: drafted, priced, and held at the gate until a person says yes
    later(4200, () => { prop.classList.add('is-live'); busy(2, 'Drafting'); say('trace', 'Reading the call notes'); });
    later(5000, () => say('trace', 'Matching 2 past projects'));
    later(5800, () => { prop.classList.add('is-priced'); say('trace', 'Pricing two options'); });
    later(6600, () => { prop.classList.add('is-gate'); say('trace', 'Ready'); say('gate', 'Needs your approval'); done(2, '2 options'); busy(3, 'Approve?'); say('wait', 1); kpi('wait').classList.add('is-hot'); });
    later(7200, () => prop.classList.add('is-aim'));
    later(8100, () => prop.classList.add('is-pressed'));
    later(8400, () => { prop.classList.remove('is-live', 'is-gate', 'is-pressed', 'is-aim'); prop.classList.add('is-done'); say('trace', 'Sent'); say('gate', 'Approved by you'); say('btn', 'Sent'); done(3, 'Approved'); say('wait', 0); kpi('wait').classList.remove('is-hot'); move(1, 'Sent', 2); ran(); });
    // 3. the signature, on the client's phone
    later(9200, () => { phone.classList.add('is-live'); say('sign', 'Signing'); busy(4, 'Following up'); });
    later(11000, () => { phone.classList.add('is-signed'); say('sign', 'Signed'); done(4, 'Signed'); move(2, 'Signed', 3); ran(); });
    // 4. the deposit
    later(11700, () => busy(5, 'Collecting'));
    later(12300, () => { phone.classList.add('is-paid'); say('due', 'Paid'); pay.classList.add('is-live'); say('pay', 'Deposit paid'); say('receipt', 'Receipt sent'); count($('[data-count]', pay), 900); });
    later(12900, () => { const tile = kpi('collected'); tile.classList.add('is-hot'); count($('[data-count]', tile), 1100); say('delta', '+$5,520 just now'); done(5, 'Paid'); move(3, 'Paid', 4); ran(); });
    later(14600, () => kpi('collected').classList.remove('is-hot'));
    // 5. the kickoff
    later(14000, () => busy(6, 'Setting up'));
    later(15000, () => { toast.classList.add('is-live'); done(6, 'Booked'); move(4, 'Mon 10:00', 5); ran(); });
    later(17400, () => toast.classList.remove('is-live'));
    // 6. a question, answered from this client's own record
    later(17000, () => { app.classList.add('is-dim'); ask.classList.add('is-live'); type(typed, 1300); });
    later(18800, () => ask.classList.add('is-answered'));
    later(23400, () => plane.classList.add('is-wiping'));
    later(23800, () => { play(); plane.classList.remove('is-wiping'); });
  }

  requestAnimationFrame(() => plane.classList.add('is-ready'));
  if (calm) finalState(); else play();
  document.addEventListener('visibilitychange', () => { if (!calm && !document.hidden) play(); });

  // The scene leans a little towards the pointer.
  const hero = $('.hero');
  if (hero && !calm && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      plane.style.setProperty('--tx', `${((e.clientX - r.left) / r.width - 0.5) * 5}deg`);
      plane.style.setProperty('--ty', `${((e.clientY - r.top) / r.height - 0.5) * -3.5}deg`);
    });
    hero.addEventListener('pointerleave', () => { plane.style.setProperty('--tx', '0deg'); plane.style.setProperty('--ty', '0deg'); });
  }
}

// ---- the live preview in the hero ----
const sheet = $('.sheet');
if (sheet) {
  const tabs = $$('[role="tab"]', sheet);
  const panes = $$('.pane', sheet);
  const show = (name) => {
    for (const t of tabs) t.setAttribute('aria-selected', String(t.dataset.pane === name));
    for (const p of panes) p.hidden = p.dataset.pane !== name;
    if (name === 'pipeline') play();
  };
  for (const t of tabs) t.addEventListener('click', () => show(t.dataset.pane));
  for (const b of $$('[data-go]', sheet)) b.addEventListener('click', () => show(b.dataset.go));

  // One client's journey, played step by step: each line arrives and its stage fills in.
  const rows = $$('.journey li', sheet);
  const stages = $$('.stages li', sheet);
  const stageFor = [0, 1, 1, 3, 4]; // the stage each line completes (line 4 is both "signed" and "deposit paid")
  let timers = [];
  function play() {
    for (const t of timers) clearTimeout(t);
    timers = [];
    for (const r of rows) r.classList.remove('is-in');
    for (const s of stages) s.classList.remove('is-done');
    rows.forEach((row, i) => {
      timers.push(setTimeout(() => {
        row.classList.add('is-in');
        for (let s = 0; s <= stageFor[i]; s++) stages[s]?.classList.add('is-done');
      }, calm ? 0 : 350 + i * 750));
    });
  }
  const replay = $('.replay', sheet);
  if (replay) replay.addEventListener('click', play);
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { play(); seen.disconnect(); } }, { threshold: 0.25 });
    seen.observe(sheet);
  } else play();

  // The proposal is approved; the client signs. Each is one click.
  const send = $('[data-send]', sheet);
  if (send) send.addEventListener('click', () => { send.textContent = 'Sent'; send.disabled = true; $('.pane__state', sheet).hidden = false; });
  const sign = $('[data-sign]', sheet);
  if (sign) sign.addEventListener('click', () => { sign.hidden = true; $('.portal__pick', sheet).hidden = true; $('.portal__hello', sheet).textContent = 'Thank you, Dana. You are booked.'; $('.portal__done', sheet).hidden = false; });
}

// ---- the configurator ----
// Four steps on the left (trade, core, add-ons, one-off set-up), the app on the right that changes as the visitor
// chooses, and a bar with the total, the plan line by line and the ask, riding at the bottom of the screen while the
// configurator is on it (redesign of 2026-12-04, research/configurator-ux-2026-12-04/). Each add-on card carries a
// small copy of the widget it adds; on a wide screen the widget flies from the card into the app.
// The price list is in the page (data-price on each add-on, data-once on one-off work, data-instead on what the same
// job costs bought from a known tool for a team of 10). Two rules live here, both a founders' decision: three or more
// add-ons take BUNDLE_OFF off the add-ons, and a year paid up front costs YEAR_MONTHS months.
const boxes = $$('.config input[type="checkbox"][data-key]');
if (boxes.length) {
  const CORE = 399, BUNDLE_AT = 3, BUNDLE_OFF = 0.10, YEAR_MONTHS = 10;
  // Picking a trade offers its set of add-ons as one click; it does not switch them on by itself. Wiktor asked on 2026-12-03
  // for the switch-on; both research strands of 2026-12-04 (research/configurator-ux-2026-12-04/) found that a pre-loaded
  // paid choice lowers buying from visitors not yet committed, while a set the buyer picks leads to richer plans.
  // true brings his first version back.
  const AUTO_ON = false;
  const CORE_INSTEAD = 845; // HubSpot, DocuSign, Calendly, Asana and Harvest for a team of 10 (the core card lists them; Harvest
  // since time and profit moved into the core, Wiktor's decision 8 of 2026-12-04). QuickBooks left on
  // 2026-12-03 on Wiktor's question ("isnt that an accounting software"): NōTI works with accounting, it does not replace it.
  const totalEl = $('#total');
  const sumEl = $('.bar__total');
  const line = $('#plan-line');
  const bundle = $('#bundle');
  const narrow = window.matchMedia('(max-width: 700px)');
  const url = $('#url');
  const formPlan = $('#form-plan');
  const planField = $('#plan-field');
  const industryField = $('#industry-field');
  const bills = $$('.billing button');
  const onceLine = $('#once-line');
  const insteadLine = $('#instead-line');
  const rcLines = $('#rc-lines'), rcOnce = $('#rc-once'), rcTotal = $('#rc-total'), rcTotalLabel = $('.receipt__total span');
  const edNames = [$('#rc-edition'), $('#bar-edition')].filter(Boolean);
  const app = $('.app');
  const rcDue = $('#rc-due'), yearSaves = $$('.billing__save');
  const pack = $('#launch-pack'), packBtn = $('#pack-btn'), packWas = $('#pack-was'), packSave = $('#pack-save');
  const corePrice = $('#core-price'), corePer = $('#core-per'), corePerson = $('#core-person');
  const set = $('#ed-set'), setBtn = $('#set-btn'), setName = $('#set-name'), setItems = $('#set-items'), setPrice = $('#set-price');
  const setWas = $('#set-was'), setSave = $('#set-save'), setFor = $('#set-for');
  const usd = (v) => `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  const box = (key) => boxes.find((b) => b.dataset.key === key);

  // Each kind of business is an edition: the whole platform shaped for one trade, with its own words, records and
  // numbers on Today (docs/19, Wiktor's direction of 2026-12-04). Named in the buyer's own word (docs/16). The add-ons
  // it suggests are only a start: every add-on stays on the list, and the visitor can switch any of them on or off.
  const INDUSTRIES = {
    agency: { edition: 'NōTI Studio', name: 'agencies and studios', who: 'Your agency', example: 'Ridgeway Studio', slug: 'youragency', addons: ['co', 'flows', 'forecast'], // Forecast instead of Films: Wiktor, 2026-12-04 about 21:17 UTC (docs/08)
      made: 'jobs with their rounds counted, retainers month by month, and rights released when the final invoice is paid.',
      nav: ['Today', 'Pipeline', 'Proposals', 'Jobs', 'Clients', 'Money', 'Reports'],
      w: [['Over scope, unbilled', '$2,850', 'Extra rounds on 3 jobs'], ['Margin by client', '$94/h', 'Target $110/h'], ['Owed', '$12,400', '$3,100 overdue']] },
    consulting: { edition: 'NōTI Practice', name: 'online mentors and coaches', who: 'Your programme', example: 'Ridgeway Mentoring', slug: 'yourprogramme', addons: ['lead', 'flows', 'reviews'],
      made: 'applications qualified and booked onto sales calls, programmes paid in full or in parts, students onboarded and checked in on, renewals and testimonials in one place.',
      nav: ['Today', 'Applications', 'Sales calls', 'Students', 'Programmes', 'Money', 'Reports'],
      w: [['New applications', '23', '11 qualified'], ['Cash collected', '$38,500', 'This month'], ['Owed', '$22,000', '$2,400 overdue']] },
    trades: { edition: 'NōTI Field', name: 'trades and home services', who: 'Your company', example: 'Ridgeway Builders', slug: 'yourcompany', addons: ['co', 'cap', 'lead', 'reviews'],
      made: 'jobs at each site, payments by stage, and a job sheet on the phone that works without signal.',
      nav: ['Today', 'Enquiries', 'Quotes', 'Jobs', 'Schedule', 'Sites', 'Money'],
      w: [['To collect', '$18,900', '3 stages done, 1 extra'], ['Quotes waiting', '$41,800', '4 past their follow-up'], ['Booked ahead', '6 weeks', 'Two crews']] },
    architecture: { edition: 'NōTI Elevation', name: 'architects and engineers', who: 'Your practice', example: 'Ridgeway Architects', slug: 'yourpractice', addons: ['co', 'forecast', 'visuals', 'cap'],
      made: 'fees by work stage, a drawing register, and permit deadlines on the same page as the money.',
      nav: ['Today', 'Enquiries', 'Fee proposals', 'Projects', 'Drawings', 'Clients', 'Money'],
      w: [['Earned, not invoiced', '$22,600', 'Stage 3 at 60%'], ['Fee at risk', '$8,900', 'Hours ahead of progress'], ['Owed', '$38,200', '41 days on average']] },
    events: { edition: 'NōTI Host', name: 'venues, caterers and planners', who: 'Your company', example: 'Ridgeway Events', slug: 'yourevents', addons: ['flows', 'co', 'lead'],
      made: 'date holds that expire, guest counts with minimums, and event sheets for the kitchen, bar and floor.',
      nav: ['Today', 'Enquiries', 'Holds', 'Events', 'Suppliers', 'Clients', 'Money'],
      w: [['Enquiries waiting', '4', 'Median reply 22 min'], ['Booked, 12 months', '$412,000', '$96,000 on hold'], ['Due in 30 days', '$12,400', '$2,100 overdue']] },
    detailing: { edition: 'NōTI Detailing', name: 'detailing studios', who: 'Your studio', example: 'Ridgeway Detail', slug: 'yourstudio', addons: ['co', 'lead', 'reviews'],
      made: 'quotes by vehicle, check-in photos marked on the car, and the warranty and inspection dates that bring cars back.',
      nav: ['Today', 'Enquiries', 'Quotes', 'Jobs', 'Bays', 'Cars', 'Money'],
      w: [['Quotes to chase', '6', '$31,400 waiting'], ['Bays booked', '78%', 'Next 14 days'], ['Due back', '9', 'Inspections in 30 days']] },
    other: { edition: 'NōTI Core', name: 'your business', who: 'Your business', example: 'Ridgeway & Co', slug: 'yourbusiness', addons: [],
      nav: ['Today', 'Pipeline', 'Proposals', 'Projects', 'Clients', 'Money', 'Reports'],
      w: [['Needs you', '2', 'A proposal, a question'], ['Pipeline', '$64,200', '5 open deals'], ['Unpaid', '$3,100', 'Reminder sent']] },
  };
  let industry = null;
  const manual = new Set(); // add-ons the visitor switched themselves: a later industry choice leaves them alone
  let yearly = true; // the yearly price first (stage 3, Wiktor, 2026-12-04 about 21:28 UTC; docs/16)
  let shown = CORE;
  let raf = 0;

  function count(to) {
    cancelAnimationFrame(raf);
    if (calm || to === shown) { shown = to; totalEl.textContent = to.toLocaleString('en-US'); return; }
    const from = shown; const start = performance.now(); const ms = 420;
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      totalEl.textContent = shown.toLocaleString('en-US');
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    sumEl.classList.remove('is-bump'); void sumEl.offsetWidth; sumEl.classList.add('is-bump');
  }

  // "NōTI Studio" with the word mark in its own face
  function editionName(el) {
    const ed = industry ? INDUSTRIES[industry].edition : 'NōTI';
    const mark = document.createElement('span'); mark.className = 'wm'; mark.textContent = 'NōTI';
    el.replaceChildren(mark, document.createTextNode(ed.slice(4)));
  }

  // The preview: its name, address and opening screen follow the industry and the brand switch.
  const branded = () => Boolean(box('brand')?.checked);
  function dress() {
    const ind = INDUSTRIES[industry] || INDUSTRIES.agency;
    const slug = branded() ? ind.example.toLowerCase().replace(/[^a-z]+/g, '') : ind.slug;
    const name = branded() ? ind.example : ind.who;
    const brandName = $('#brand-name'), logo = $('.app__logo');
    if (brandName) brandName.textContent = name;
    if (logo) logo.textContent = name.charAt(0).toUpperCase();
    url.textContent = box('white')?.checked ? `portal.${slug}.com` : `${slug}.noti.app`;
    $$('.app__nav li[data-base]').forEach((li, i) => { li.textContent = ind.nav[i] || ''; });
    $$('.w[data-base]').forEach((w) => {
      const [label, big, sub] = ind.w[Number(w.dataset.base)];
      $('.w__label', w).textContent = label;
      const b = $('.w__big', w); b.textContent = '';
      if (big.startsWith('$')) { const c = document.createElement('span'); c.className = 'cur'; c.textContent = '$'; b.append(c, big.slice(1)); } else b.textContent = big;
      $('.w__sub', w).textContent = sub;
    });
    const title = $('.app__title');
    if (title) title.textContent = branded() ? title.dataset.brand : title.dataset.plain;
  }

  // The brand design: the preview turns into a finished example of a branded platform. Where the browser can,
  // the new look opens out from the logo (a view transition); elsewhere it changes with a sweep of light.
  function brandSwap(on) {
    if (!app) return;
    const apply = () => { app.classList.toggle('is-branded', on); dress(); };
    if (calm) { apply(); return; }
    if (!document.startViewTransition) { apply(); app.classList.remove('is-reskin'); void app.offsetWidth; app.classList.add('is-reskin'); return; }
    app.style.viewTransitionName = 'brand-app';
    document.documentElement.classList.toggle('vt-unbrand', !on);
    const vt = document.startViewTransition(apply);
    // A transition cut short by the next one (a quick double toggle) rejects; that is expected, not an error.
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { app.style.viewTransitionName = ''; document.documentElement.classList.remove('vt-unbrand'); });
  }

  // The example film plays in the preview while its add-on is on.
  function filmWidget(on) {
    const v = $('.w--film video');
    if (!v) return;
    if (on) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => {}); } else v.pause();
  }

  // One line of the itemised plan: a name and a figure (a saving is shown as a minus).
  function row(name, figure, cls) {
    const li = document.createElement('li');
    if (cls) li.className = cls;
    const n = document.createElement('span'); n.textContent = name;
    const f = document.createElement('b'); f.textContent = figure;
    li.append(n, f);
    return li;
  }

  function update(changed) {
    const on = boxes.filter((b) => b.checked);
    // A custom feature is quoted by us, and one-off work (the brand design, the film, the training) is paid once:
    // none of them has a monthly price, so none is counted as an add-on.
    const priced = on.filter((b) => !('quoted' in b.dataset) && !('once' in b.dataset));
    const quoted = on.some((b) => 'quoted' in b.dataset);
    const once = on.filter((b) => 'once' in b.dataset);
    // The launch package: its four pieces of set-up, all chosen, cost the package's price (stage 3, 2026-12-04; docs/16).
    const packItems = pack ? pack.dataset.keys.split(',').map(box).filter(Boolean) : [];
    const packFull = packItems.reduce((sum, b) => sum + Number(b.dataset.once), 0);
    const packOn = packItems.length > 0 && packItems.every((b) => b.checked);
    const packCut = packOn ? packFull - Number(pack.dataset.once) : 0;
    const onceRest = packOn ? once.filter((b) => !packItems.includes(b)) : once;
    const onceSum = once.reduce((sum, b) => sum + Number(b.dataset.once), 0) - packCut;
    const n = priced.length;
    const addons = priced.reduce((sum, b) => sum + Number(b.dataset.price), 0);
    const off = n >= BUNDLE_AT ? Math.round(addons * BUNDLE_OFF) : 0;
    const monthly = CORE + addons - off;
    const perMonth = yearly ? Math.round(monthly * YEAR_MONTHS / 12) : monthly;
    const instead = CORE_INSTEAD + on.reduce((sum, b) => sum + Number(b.dataset.instead || 0), 0);

    if (changed) {
      const key = changed.dataset.key;
      for (const el of $$(`[data-show="${key}"]`)) { el.classList.remove('is-on'); if (changed.checked) { void el.offsetWidth; el.classList.add('is-on'); } }
      for (const el of $$(`[data-hide="${key}"]`)) el.classList.toggle('is-off', changed.checked);
      if (key === 'white') { dress(); url.parentElement.classList.toggle('is-new', changed.checked); }
      if (key === 'brand') brandSwap(changed.checked);
      if (key === 'film') filmWidget(changed.checked);
    }
    count(perMonth);
    // The empty places in the preview fill up as add-ons arrive.
    const filled = $$('.w--add.is-on').length;
    $$('.w--ghost').forEach((g, i) => g.classList.toggle('is-gone', i < filled));
    app?.classList.toggle('is-full', filled >= 6);

    // the bar
    edNames.forEach(editionName);
    line.textContent = (n === 0 ? 'The core' : `The core + ${n} add-on${n === 1 ? '' : 's'}`) + (quoted ? ' + a custom feature' : '') + (yearly ? `, ${usd(monthly * YEAR_MONTHS)} a year` : '');
    if (onceLine) { onceLine.hidden = !onceSum; onceLine.textContent = onceSum ? `+ ${usd(onceSum)} once` : ''; }
    const left = BUNDLE_AT - n;
    bundle.classList.toggle('is-won', left <= 0);
    // A phone's bar has room for about 24 characters beside "Line by line", so it gets the short form.
    bundle.textContent = narrow.matches
      ? (left <= 0 ? `10% off: −${usd(off)} a month` : left === 3 ? '3 add-ons: 10% off' : `Add ${left} more: 10% off`)
      : left <= 0 ? `Add-ons 10% off: you save ${usd(off)} a month`
      : left === 1 ? 'One more add-on: 10% off all'
      : left === 2 ? 'Two more add-ons: 10% off all'
      : 'Three add-ons: 10% off all';

    // the plan, line by line
    if (rcLines) {
      const lines = [row('The core', usd(CORE))];
      for (const b of priced) lines.push(row(b.dataset.name, usd(Number(b.dataset.price))));
      if (off) lines.push(row(`${n} add-ons together: 10% off`, `−${usd(off)}`, 'is-save'));
      if (yearly) lines.push(row('Paid yearly: 2 months free', `−${usd(monthly - perMonth)}`, 'is-save'));
      rcLines.replaceChildren(...lines);
      rcTotal.textContent = usd(perMonth);
      rcTotalLabel.textContent = yearly ? `A month, billed ${usd(monthly * YEAR_MONTHS)} a year` : 'A month';
      const onceRows = onceRest.map((b) => row(b.dataset.name, `${usd(Number(b.dataset.once))} once`));
      if (packOn) onceRows.unshift(row('The launch package', `${usd(Number(pack.dataset.once))} once`));
      if (quoted) onceRows.push(row('A custom feature', 'Quoted'));
      rcOnce.hidden = !onceRows.length;
      rcOnce.replaceChildren(...onceRows);
      const first = (yearly ? monthly * YEAR_MONTHS : monthly) + onceSum;
      rcDue.textContent = `Due at the start: ${usd(first)} (the first ${yearly ? 'year' : 'month'}${onceSum ? ' and the set-up' : ''})${quoted ? ', the custom feature quoted apart' : ''}.`;
    }
    for (const y of yearSaves) y.textContent = `, save ${usd((CORE + addons - off) * (12 - YEAR_MONTHS))}`;
    // the core's own price follows the billing choice
    if (corePrice) {
      const c = yearly ? Math.round(CORE * YEAR_MONTHS / 12) : CORE;
      corePrice.textContent = c;
      corePer.textContent = yearly ? 'a month,\nbilled yearly' : 'a month';
      if (corePerson) corePerson.textContent = `Under ${usd(Math.floor(c / 15) + 1)} a person.`;
    }
    if (pack) {
      packWas.textContent = usd(packFull);
      packSave.textContent = `You save ${usd(packFull - Number(pack.dataset.once))}`;
      pack.classList.toggle('is-on', packOn);
      packBtn.textContent = packOn ? 'In your plan' : 'Add all four';
      packBtn.setAttribute('aria-pressed', String(packOn));
    }
    showSet();
    if (insteadLine) { insteadLine.textContent = 'The same tools bought separately: '; const s = document.createElement('s'); s.textContent = `${usd(Math.round(instead))} a month`; insteadLine.append(s); }

    const onceNames = [...(packOn ? ['the launch package'] : []), ...onceRest.map((b) => b.dataset.name.toLowerCase())];
    const onceText = onceSum ? `${onceNames.join(' and ')}, ${usd(onceSum)} once` : '';
    const names = priced.map((b) => b.dataset.name);
    const terms = yearly ? `${usd(monthly * YEAR_MONTHS)} a year` : `${usd(monthly)} a month`;
    const ed = industry ? INDUSTRIES[industry].edition : 'NōTI';
    if (formPlan) formPlan.textContent = (n === 0 ? `Your plan: ${ed}, the core. ${terms}` : `Your plan: ${ed}, the core + ${names.join(', ')}. ${terms}`) + (onceSum ? `. Plus ${onceText}` : '') + (quoted ? '. Plus a custom feature, quoted separately' : '');
    if (planField) planField.value = ['core', ...on.map((b) => b.dataset.key), yearly ? 'yearly' : 'monthly'].join(',');
    if (industryField) industryField.value = industry || '';
  }

  // The trade's set: its suggested add-ons as one choice, with what they cost together (the 10% applies from three).
  function showSet() {
    const ind = INDUSTRIES[industry];
    if (!set || !ind || !ind.addons.length) { if (set) set.hidden = true; return; }
    const items = ind.addons.map(box).filter(Boolean);
    const sum = items.reduce((t, b) => t + Number(b.dataset.price), 0);
    const cut = items.length >= BUNDLE_AT ? Math.round(sum * BUNDLE_OFF) : 0;
    const all = items.every((b) => b.checked);
    set.hidden = false;
    set.classList.toggle('is-on', all);
    const short = ind.edition.replace('NōTI ', '');
    setName.textContent = `The ${short} set`;
    setFor.textContent = `${items.length} add-ons picked for ${ind.name}`;
    // Each add-on in the set, with the same small widget its card shows, its price and its line.
    if (set.dataset.for !== industry) {
      set.dataset.for = industry;
      setItems.replaceChildren(...items.map((b) => {
        const card = b.closest('.add'), li = document.createElement('li');
        const mini = card && $('.add__mini', card)?.cloneNode(true);
        const name = document.createElement('b'), price = document.createElement('span'), desc = document.createElement('span');
        name.className = 'set__name'; name.textContent = b.dataset.name;
        price.className = 'set__each'; price.textContent = usd(Number(b.dataset.price));
        desc.className = 'set__desc'; desc.textContent = card ? $('.add__desc', card)?.textContent || '' : '';
        if (mini) li.append(mini);
        li.append(name, price, desc);
        return li;
      }));
      // a light passes over the card once when a trade shows its set
      set.classList.remove('is-new'); void set.offsetWidth; set.classList.add('is-new');
    }
    setWas.textContent = cut ? usd(sum) : '';
    setWas.hidden = !cut;
    setPrice.textContent = `+${usd(sum - cut)}`;
    setSave.textContent = cut ? `You save ${usd(cut)} a month` : '';
    setBtn.textContent = all ? 'In your plan' : `Add the ${short} set`;
    setBtn.setAttribute('aria-pressed', String(all));
  }
  if (packBtn) packBtn.addEventListener('click', () => {
    const items = pack.dataset.keys.split(',').map(box).filter(Boolean);
    const all = items.every((b) => b.checked);
    for (const b of items) if (b.checked === all) { b.checked = !all; update(b); }
  });
  if (setBtn) setBtn.addEventListener('click', () => {
    const items = (INDUSTRIES[industry]?.addons || []).map(box).filter(Boolean);
    const all = items.every((b) => b.checked);
    for (const b of items) if (b.checked === all) { b.checked = !all; manual.add(b.dataset.key); update(b); }
  });

  // Choosing an industry switches on its add-ons (and off those it switched on for an earlier choice), marks them,
  // and dresses the preview. What the visitor switched by hand stays as they left it.
  const note = $('#industry-note');
  function pickIndustry(key) {
    const ind = INDUSTRIES[key];
    if (!ind) return;
    industry = key;
    for (const b of boxes) {
      const k = b.dataset.key, rec = ind.addons.includes(k);
      b.closest('.add')?.classList.toggle('is-rec', rec);
      if (!AUTO_ON || manual.has(k) || 'once' in b.dataset || 'quoted' in b.dataset) continue;
      if (b.checked !== rec) { b.checked = rec; update(b); }
    }
    dress();
    if (app && !calm) { app.classList.remove('is-preset'); void app.offsetWidth; app.classList.add('is-preset'); }
    if (note) {
      const picked = ind.addons.map((k) => box(k)?.dataset.name).filter(Boolean);
      // The edition's name is the moment: the visitor's kind of business becomes a product of its own.
      const title = document.createElement('strong');
      title.className = 'step__edition';
      editionName(title);
      // An edition is the whole platform shaped for one trade (docs/19); the add-ons it suggests come second.
      note.replaceChildren(title, document.createTextNode(ind.made
        ? ` Made for ${ind.name}: ${ind.made}${AUTO_ON && picked.length ? ` Switched on for you: ${picked.join(', ')}.` : ''}`
        : ' The core, ready for any business. Add what you need below.'));
    }
    update(null);
  }
  for (const r of $$('.eds input[name="industry"]')) r.addEventListener('change', () => pickIndustry(r.value));

  // Ticking a card on a wide screen: its small widget flies into the app and becomes the real one (a view transition;
  // without one, or for people who asked for less motion, the widget simply appears).
  const wide = window.matchMedia('(min-width: 1021px)');
  function fly(b) {
    const mini = $('.add__mini', b.closest('.add')), w = $(`.w--add[data-show="${b.dataset.key}"]`);
    if (!b.checked || calm || !wide.matches || !document.startViewTransition || !mini || !w || b.dataset.key === 'brand') return false;
    const r = w.closest('.app')?.getBoundingClientRect();
    if (!r || r.bottom < 0 || r.top > innerHeight) return false;
    mini.style.viewTransitionName = 'addon-fly';
    document.documentElement.classList.add('vt-fly');
    const vt = document.startViewTransition(() => { mini.style.viewTransitionName = ''; w.classList.add('is-flown'); update(b); w.style.viewTransitionName = 'addon-fly'; });
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { w.style.viewTransitionName = ''; w.classList.remove('is-flown'); document.documentElement.classList.remove('vt-fly'); });
    return true;
  }
  for (const b of boxes) b.addEventListener('change', () => { manual.add(b.dataset.key); if (!fly(b)) update(b); });

  // The core lists six parts and folds the other seven.
  const coreMore = $('#core-more');
  const featsAll = $('#feats-all'), featsLabel = coreMore?.textContent;
  if (coreMore && featsAll) coreMore.addEventListener('click', () => {
    const open = featsAll.hidden;
    featsAll.hidden = !open;
    coreMore.setAttribute('aria-expanded', String(open));
    coreMore.textContent = open ? 'Show fewer' : featsLabel;
    if (!open) coreMore.closest('.feats')?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  });

  // The plan line by line opens from the bar; a click elsewhere or Escape closes it.
  const more = $('#bar-more');
  if (more) {
    document.addEventListener('click', (e) => { if (more.open && !more.contains(e.target)) more.open = false; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && more.open) { more.open = false; $('summary', more)?.focus(); } });
  }
  for (const b of bills) b.addEventListener('click', () => {
    yearly = b.dataset.bill === 'year';
    for (const x of bills) { const on = x.dataset.bill === b.dataset.bill; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); }
    update(null);
  });
  narrow.addEventListener('change', () => update(null));
  update(null);

  // What the visitor wrote about their own feature travels with the plan.
  const customText = $('#custom-text'), customField = $('#custom-field');
  if (customText && customField) customText.addEventListener('input', () => { customField.value = customText.value.trim().slice(0, 600); });

  // A link can carry an industry and a plan: ?industry=trades&plan=co,lead&bill=month (for ads and for a plan sent on).
  // Yearly is the default since stage 3; a link from before it, with bill=year, still opens yearly.
  // The plan in a link is exact: what it lists is on, and an edition's suggestion it leaves out stays off.
  const q = new URLSearchParams(location.search);
  const askedIndustry = q.get('industry');
  if (askedIndustry && INDUSTRIES[askedIndustry]) { const r = $(`.eds input[value="${askedIndustry}"]`); if (r) r.checked = true; pickIndustry(askedIndustry); }
  const asked = q.get('plan');
  if (asked) {
    const want = new Set(asked.split(',').map((k) => k.trim()));
    for (const b of boxes) if (b.checked !== want.has(b.dataset.key)) { b.checked = want.has(b.dataset.key); manual.add(b.dataset.key); update(b); }
  }
  if (q.get('bill') === 'month') $('.billing button[data-bill="month"]')?.click();

  // A plan can be sent: the link rebuilds it here (two owners usually decide together; research/configurator-ux-2026-12-04).
  const copy = $('#plan-copy');
  if (copy) copy.addEventListener('click', async () => {
    const u = new URL(location.href);
    u.search = ''; u.hash = 'configure';
    if (industry) u.searchParams.set('industry', industry);
    const keys = boxes.filter((b) => b.checked).map((b) => b.dataset.key);
    if (keys.length) u.searchParams.set('plan', keys.join(','));
    u.searchParams.set('bill', yearly ? 'year' : 'month');
    try { await navigator.clipboard.writeText(u.href); copy.textContent = 'Link copied'; }
    catch { window.prompt('Copy this link:', u.href); }
    setTimeout(() => { copy.textContent = 'Copy a link to this plan'; }, 2200);
  });
}

// ---- the example film ----
const filmDialog = $('#film-dialog');
if (filmDialog) {
  const v = $('video', filmDialog);
  for (const b of $$('[data-watch]')) b.addEventListener('click', () => {
    if (!v.src) v.src = v.dataset.src;
    if (typeof filmDialog.showModal === 'function') filmDialog.showModal(); else filmDialog.setAttribute('open', '');
    v.play().catch(() => {});
  });
  const close = () => { v.pause(); filmDialog.close?.(); filmDialog.removeAttribute('open'); };
  $('[data-close]', filmDialog)?.addEventListener('click', close);
  filmDialog.addEventListener('click', (e) => { if (e.target === filmDialog) close(); });
  filmDialog.addEventListener('close', () => v.pause());
}

// ---- the brief: ten questions, one at a time ----
// Without this script the page is one long form. With it, each question has the screen to itself, a film asks its own two
// questions in place of a build's, and the answers leave as one tidy brief: to our own inbox route when the page was built
// with one ("intake"), otherwise as a letter in the visitor's own email ("mail"). On this computer nothing is sent.
const brief = $('.brief__form');
if (brief) {
  const steps = $$('.q', brief);
  const bar = $('.brief__bar i', brief), nowEl = $('#brief-now'), allEl = $('#brief-all');
  const back = $('[data-back]', brief), next = $('[data-next]', brief), send = $('[data-send]', brief);
  const err = $('.brief__error', brief), done = $('.brief__done');
  const kind = () => (brief.elements.kind.value === 'film' ? 'film' : 'build');
  const live = () => steps.filter((s) => !s.dataset.for || s.dataset.for === kind());
  let at = 0;

  function show(i, focus = true) {
    const list = live();
    at = Math.max(0, Math.min(i, list.length - 1));
    for (const s of steps) s.hidden = s !== list[at];
    const last = at === list.length - 1;
    back.hidden = at === 0; next.hidden = last; send.hidden = !last;
    bar.style.width = `${((at + 1) / list.length) * 100}%`;
    nowEl.textContent = String(at + 1); allEl.textContent = String(list.length);
    err.hidden = true;
    if (focus) list[at].querySelector('textarea, input[type="text"], input[type="email"]')?.focus({ preventScroll: true });
  }
  // What stops this step, in words; an empty string when nothing does.
  function problem(step) {
    for (const el of $$('[required]', step)) {
      if (el.type === 'radio') { if (!brief.elements[el.name].value) return 'Choose one to go on.'; }
      else if (el.type === 'checkbox') { if (!el.checked) return 'Tick the box so we may read your answers and reply.'; }
      else if (!el.value.trim()) return 'We need this one to prepare the call.';
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(el.value.trim())) return 'That email address does not look right.';
    }
    return '';
  }
  function go(d) {
    const p = d > 0 ? problem(live()[at]) : '';
    if (p) { err.textContent = p; err.hidden = false; return; }
    show(at + d);
  }
  back.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  // A step that is one choice moves on by itself.
  for (const s of steps.filter((x) => 'auto' in x.dataset)) s.addEventListener('change', () => setTimeout(() => go(1), calm ? 0 : 260));
  brief.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.matches('button, a')) return;
    const area = e.target.matches('textarea');
    if (area && !(e.metaKey || e.ctrlKey)) return;          // a new line in a long answer; Cmd or Ctrl with Enter goes on
    if (at === live().length - 1) return;                    // on the last step Enter sends, as a form does
    e.preventDefault(); go(1);
  });

  const said = (name) => (brief.elements[name]?.value ?? '').trim();
  function collect() {
    const data = new FormData(brief), answers = {};
    const own = ['kind', 'name', 'email', 'company', 'site', 'consent', 'hp'];
    for (const step of live()) for (const name of new Set($$('[name]', step).map((el) => el.name))) {
      if (own.includes(name)) continue;
      const all = data.getAll(name).map((v) => String(v).trim()).filter(Boolean);
      if (all.length) answers[name] = $(`[name="${name}"][type="checkbox"]`, step) ? all : all[0];
    }
    if (said('kind') === 'unsure') answers.kind_note = 'Not sure yet which fits';
    return {
      kind: said('kind') === 'film' ? 'film' : 'custom-build',
      contact: { name: said('name'), email: said('email'), company: said('company'), site: said('site') },
      answers, consent: true, consent_text: $('.check span', brief).textContent.trim().replace(/\s+/g, ' '), hp: said('hp'),
    };
  }
  // The same brief as plain text: what a person reads in an email, and what our assistant reads.
  function asText(data) {
    const c = data.contact, lines = ['NōTI brief', `Kind: ${data.kind}`, `Name: ${c.name}`, `Email: ${c.email}`, `Business: ${c.company || '-'}`, `Website: ${c.site || '-'}`, ''];
    for (const step of live()) {
      const names = [...new Set($$('[name]', step).map((el) => el.name))].filter((n) => n in data.answers);
      if (!names.length) continue;
      lines.push($('legend', step).textContent.trim());
      for (const n of names) lines.push(`  ${[].concat(data.answers[n]).join(', ')}`);
      lines.push('');
    }
    if (data.answers.kind_note) lines.push(data.answers.kind_note, '');
    lines.push(`Agreed to: ${data.consent_text}`);
    return lines.join('\n');
  }
  function finish(title, note, text) {
    brief.hidden = true; done.hidden = false;
    $('#brief-done-title').textContent = title; $('#brief-done-note').textContent = note;
    $('pre', done).textContent = text;
    $('.brief__count')?.setAttribute('hidden', '');
    done.scrollIntoView({ block: 'center' });
  }
  const copy = $('[data-copy]', done);
  if (copy) copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('pre', done).textContent); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select the text and copy it'; } });

  brief.addEventListener('submit', async (e) => {
    e.preventDefault();
    const p = problem(live()[at]);
    if (p) { err.textContent = p; err.hidden = false; return; }
    const data = collect(), text = asText(data), mode = brief.dataset.mode, mail = brief.dataset.mail;
    const byMail = () => { window.location.href = `mailto:${mail}?subject=${encodeURIComponent(`Brief: ${data.contact.company || data.contact.name}`)}&body=${encodeURIComponent(text)}`; };
    if (mode === 'intake') {
      send.disabled = true; send.textContent = 'Sending';
      try {
        const res = await fetch(brief.dataset.intake, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
        const got = await res.json().catch(() => ({}));
        // a brief the inbox refuses for what is in it is said plainly, so the visitor can put it right and send again
        if (res.status === 400 && got.error) { send.disabled = false; send.textContent = 'Send the brief'; err.textContent = got.error; err.hidden = false; return; }
        if (res.status !== 201 || !got.ok) throw new Error(got.error || 'It did not go through.');
        return finish('Thank you. Your brief is with us.', `Your reference is ${got.ref}. We read every brief ourselves and reply within two working days.`, text);
      } catch {
        // our route did not answer: the brief must not be lost, so it leaves as a letter instead
        send.disabled = false; send.textContent = 'Send the brief';
        byMail();
        return finish('One more step: press send in your email.', `Our inbox did not answer, so your email opened with the brief in it. If nothing opened, copy the brief below and send it to ${mail}.`, text);
      }
    }
    if (mode === 'mail') { byMail(); return finish('One more step: press send in your email.', `Your email opened with the brief in it. If nothing opened, copy the brief below and send it to ${mail}. We reply within two working days.`, text); }
    return finish('Preview build: nothing was sent.', 'Below is the brief as it would arrive.', text);
  });

  // A link can open on the film's questions: /brief/?for=film
  if (new URLSearchParams(location.search).get('for') === 'film') { const film = $('[name="kind"][value="film"]', brief); if (film) film.checked = true; }
  show(brief.elements.kind.value ? 1 : 0, false);
}

// ---- the free-demo form ----
// On this computer it sends nothing. Online it goes to our own inbox route when the page was built with one ("intake"),
// otherwise as a letter in the visitor's own email ("mail"); if the route does not answer, the letter is the way out.
const form = $('.ea-form[data-mode]');
if (form) {
  const tz = $('#tz-field', form);
  try { if (tz) tz.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* no time zone to tell */ }
  const note = $('.ea-form__note', form), button = $('button[type="submit"]', form), label = button?.textContent ?? '';
  const say = (t) => { if (note) { note.hidden = false; note.textContent = t; } };
  const done = (title, line, extra = []) => {
    const box = document.createElement('div'), h = document.createElement('p'), p = document.createElement('p');
    box.className = 'ea-done'; box.setAttribute('role', 'status'); h.className = 'ea-done__title';
    h.textContent = title; p.textContent = line; box.append(h, p, ...extra);
    form.replaceChildren(box);
  };

  // ---- Picking a time (asked by Wiktor on 2026-12-03). The free times come from our own server, in UTC, and are shown in
  // the visitor's own time zone. Without them (mail mode, or the server not answering) the plain "When suits you?" stays.
  const pick = $('.slot-pick', form), timesField = $('.times-field', form);
  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
  const dayKey = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayName = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const timeName = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
  const longName = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  let slots = [], chosen = '', day = '', picking = false;
  const button$ = (cls, text, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', on); return b; };
  const drawSlots = () => {
    const days = [...new Set(slots.map((t) => dayKey.format(new Date(t))))];
    if (!days.length) { picking = false; pick.hidden = true; timesField.hidden = false; return; }
    if (!days.includes(day)) day = days[0];
    if (!slots.includes(chosen)) chosen = '';
    $('.slot-days', pick).replaceChildren(...days.map((d) => { const first = slots.find((t) => dayKey.format(new Date(t)) === d); const b = button$('slot-day', dayName.format(new Date(first)), () => { day = d; drawSlots(); }); b.setAttribute('aria-pressed', String(d === day)); return b; }));
    $('.slot-times', pick).replaceChildren(...slots.filter((t) => dayKey.format(new Date(t)) === day).map((t) => { const b = button$('slot-time', timeName.format(new Date(t)), () => { chosen = t; drawSlots(); }); b.setAttribute('aria-pressed', String(t === chosen)); return b; }));
    $('.slot-zone', pick).textContent = zone || 'your computer\'s clock';
    picking = true; pick.hidden = false; timesField.hidden = true;
  };
  $('.slot-none', form)?.addEventListener('click', () => { picking = false; chosen = ''; pick.hidden = true; timesField.hidden = false; $('input', timesField)?.focus(); });
  if (pick && form.dataset.mode === 'intake' && form.dataset.slots) {
    fetch(form.dataset.slots).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { slots = Array.isArray(d.slots) ? d.slots.filter((t) => typeof t === 'string') : []; drawSlots(); }).catch(() => { /* the plain field stays */ });
  }
  // A calendar file for the visitor's own calendar, made here: nothing is fetched for it.
  const calendarLink = (start, minutes, link) => {
    const stamp = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), t = Date.parse(start);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NoTI//Demo//EN', 'BEGIN:VEVENT', `UID:${t}-${Math.random().toString(36).slice(2)}@withnoti.com`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(t)}`, `DTEND:${stamp(t + minutes * 60000)}`,
      'SUMMARY:Free demo with NōTI', ...(link ? [`URL:${link}`, `LOCATION:${link}`] : []), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const a = document.createElement('a');
    a.className = 'ea-done__cal'; a.textContent = 'Add it to your calendar'; a.download = 'noti-demo.ics';
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    return a;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const value = (name) => (form.elements[name]?.value ?? '').trim();
    const plan = ($('#form-plan')?.textContent ?? '').replace(/^Your plan[^:]*:\s*/, '').trim();
    const wanted = $('.config input[data-quoted]')?.checked ? (value('custom_feature') || 'not described yet') : '';
    if (picking && !chosen) { say('Pick a time, or choose "None of these work for me".'); return; }
    const answers = { request: 'Free demo call' };
    if (picking && chosen) answers.times = `${longName.format(new Date(chosen))} (${zone || 'visitor\'s clock'})`;
    else if (value('times')) answers.times = value('times');
    if (value('timezone')) answers.timezone = value('timezone');
    if (value('industry')) answers.industry = value('industry');
    if (wanted) answers.custom_feature = wanted;
    const data = {
      kind: 'early-access', contact: { name: value('name'), email: value('email'), company: value('business'), site: '' },
      answers, plan, consent: true, consent_text: ($('.check span', form)?.textContent ?? '').trim().replace(/\s+/g, ' '), hp: value('hp'),
      ...(picking && chosen ? { slot: chosen } : {}),
    };
    const text = ['Free demo request', '', `Name: ${data.contact.name}`, `Business: ${data.contact.company}`, `Work email: ${data.contact.email}`,
      `When: ${answers.times || 'not said'}${answers.timezone ? ` (${answers.timezone})` : ''}`, `Plan: ${plan}`, ...(wanted ? [`Custom feature to quote: ${wanted}`] : []), '', `Agreed to: ${data.consent_text}`].join('\n');
    const byMail = () => { window.location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(`Free demo: ${data.contact.company}`)}&body=${encodeURIComponent(text)}`; };
    const first = data.contact.name.split(/\s+/)[0];
    if (form.dataset.mode === 'intake') {
      button.disabled = true; button.textContent = 'Sending';
      // Only the sending is inside the try: once the inbox has kept the request, nothing on this page may open the email
      // as well (a second request) or say the inbox did not answer (independent review, 2026-12-03).
      let res, got;
      try {
        res = await fetch(form.dataset.intake, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
        got = await res.json().catch(() => ({}));
        if (!got || typeof got !== 'object') got = {};
        if (![201, 400, 409].includes(res.status) || (res.status === 201 && !got.ok)) throw new Error(got.error || 'It did not go through.');
      } catch {
        button.disabled = false; button.textContent = label;
        byMail();
        return say(`Our inbox did not answer, so your email opened with the request in it. Press send there. If nothing opened, write to ${form.dataset.mail}.`);
      }
      // a request the inbox refuses for what is in it is said plainly, so the visitor can put it right and send again
      if (res.status === 400) { button.disabled = false; button.textContent = label; say(got.error || 'Please check the form and send it again.'); return; }
      // the time went to someone else a moment ago: the free times as they are now, and nothing was kept
      if (res.status === 409) { button.disabled = false; button.textContent = label; slots = Array.isArray(got.slots) ? got.slots.filter((t) => typeof t === 'string') : []; chosen = ''; drawSlots(); say(got.error || 'That time was just taken. Please pick another.'); return; }
      const ref = typeof got.ref === 'string' ? got.ref : '';
      const start = got.call && typeof got.call.start === 'string' ? Date.parse(got.call.start) : NaN;
      if (Number.isFinite(start)) {
        const minutes = Number.isInteger(got.call.minutes) ? got.call.minutes : 30;
        const link = typeof got.call.link === 'string' && /^https:\/\//.test(got.call.link) ? got.call.link : '';
        const join = document.createElement('p');
        if (link) { join.append('Join here at that time: '); const a = document.createElement('a'); a.href = link; a.textContent = link.replace(/^https:\/\//, ''); a.rel = 'noopener'; join.append(a); } else join.textContent = 'We email you the link to join.';
        let cal = null; try { cal = calendarLink(got.call.start, minutes, link); } catch { /* the booking stands without the calendar file */ }
        return done(`Thank you${first ? `, ${first}` : ''}. Your call is booked.`, `${longName.format(new Date(start))}, your time, for ${minutes} minutes.${ref ? ` Your reference is ${ref}.` : ''}`, cal ? [join, cal] : [join]);
      }
      return done(`Thank you${first ? `, ${first}` : ''}. Your demo is requested.`, `${ref ? `Your reference is ${ref}. ` : ''}We email you within two working days with a time that suits you.`);
    }
    if (form.dataset.mode === 'mail') { byMail(); if (note) note.hidden = false; return; }
    if (note) note.hidden = false;
  });
}
