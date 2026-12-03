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
// The price list is in the page (data-price on each add-on). Two rules live here, both a founders' decision:
// three or more add-ons take BUNDLE_OFF off the add-ons, and a year paid up front costs YEAR_MONTHS months.
const boxes = $$('.opt input[type="checkbox"]');
if (boxes.length) {
  const CORE = 399, BUNDLE_AT = 3, BUNDLE_OFF = 0.10, YEAR_MONTHS = 10;
  const totalEl = $('#total');
  const sumEl = $('.total__sum');
  const line = $('#plan-line');
  const save = $('#save-line');
  const bundle = $('#bundle');
  const url = $('#url');
  const formPlan = $('#form-plan');
  const planField = $('#plan-field');
  const bills = $$('.billing button');
  let yearly = false;
  let shown = CORE;
  let raf = 0;

  function count(to) {
    cancelAnimationFrame(raf);
    if (calm || to === shown) { shown = to; totalEl.textContent = String(to); return; }
    const from = shown; const start = performance.now(); const ms = 420;
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      totalEl.textContent = String(shown);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    sumEl.classList.remove('is-bump'); void sumEl.offsetWidth; sumEl.classList.add('is-bump');
  }

  function update(changed) {
    const on = boxes.filter((b) => b.checked);
    const n = on.length;
    const addons = on.reduce((sum, b) => sum + Number(b.dataset.price), 0);
    const off = n >= BUNDLE_AT ? Math.round(addons * BUNDLE_OFF) : 0;
    const monthly = CORE + addons - off;
    const perMonth = yearly ? Math.round(monthly * YEAR_MONTHS / 12) : monthly;
    const saved = (CORE + addons) - perMonth;

    if (changed) {
      const key = changed.dataset.key;
      for (const el of $$(`[data-show="${key}"]`)) { el.classList.remove('is-on'); if (changed.checked) { void el.offsetWidth; el.classList.add('is-on'); } }
      for (const el of $$(`[data-hide="${key}"]`)) el.classList.toggle('is-off', changed.checked);
      if (key === 'white') { url.textContent = changed.checked ? 'portal.youragency.com' : 'youragency.noti.app'; url.parentElement.classList.toggle('is-new', changed.checked); }
    }
    count(perMonth);
    // The empty places in the preview fill up as add-ons arrive.
    const filled = $$('.w--add.is-on').length;
    $$('.w--ghost').forEach((g, i) => g.classList.toggle('is-gone', i < filled));

    line.textContent = (n === 0 ? 'The core' : `The core + ${n} add-on${n === 1 ? '' : 's'}`) + (yearly ? `. $${monthly * YEAR_MONTHS} billed yearly` : '');
    save.hidden = saved <= 0;
    if (saved > 0) save.textContent = `You save $${saved} a month`;
    const left = BUNDLE_AT - n;
    bundle.classList.toggle('is-won', left <= 0);
    bundle.textContent = left <= 0 ? `10% off your add-ons: applied. You save $${off} a month.`
      : left === 1 ? 'One more add-on takes 10% off all of them.'
      : left === 2 ? 'Two more add-ons take 10% off all of them.'
      : 'Pick any three add-ons and take 10% off all of them.';

    const names = on.map((b) => b.dataset.name);
    const terms = yearly ? `$${monthly * YEAR_MONTHS} a year` : `$${monthly} a month`;
    if (formPlan) formPlan.textContent = n === 0 ? `Your plan: the core. ${terms}` : `Your plan: the core + ${names.join(', ')}. ${terms}`;
    if (planField) planField.value = ['core', ...on.map((b) => b.dataset.key), yearly ? 'yearly' : 'monthly'].join(',');
  }
  for (const b of boxes) b.addEventListener('change', () => update(b));
  for (const b of bills) b.addEventListener('click', () => {
    yearly = b.dataset.bill === 'year';
    for (const x of bills) { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); }
    update(null);
  });
  update(null);
  // A link can carry a plan: ?plan=co,time,proof switches those add-ons on (for ads and for sharing).
  const asked = new URLSearchParams(location.search).get('plan');
  if (asked) for (const key of asked.split(',')) { const b = boxes.find((x) => x.dataset.key === key.trim()); if (b && !b.checked) { b.checked = true; update(b); } }
}

// ---- on a phone the running total rides at the bottom while the configurator is on screen ----
const config = $('.config');
if (config && 'IntersectionObserver' in window) {
  new IntersectionObserver((entries) => { for (const e of entries) document.body.classList.toggle('config-in-view', e.isIntersecting); }, { rootMargin: '-30% 0px -30% 0px' }).observe(config);
}

// ---- the early-access form ----
// On this computer it sends nothing. Online it is a letter: the visitor's own email opens with the request written out.
const form = $('.ea-form[data-mode]');
if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  const note = $('.ea-form__note', form); if (note) note.hidden = false;
  if (form.dataset.mode !== 'mail') return;
  const value = (name) => (form.elements[name]?.value ?? '').trim();
  const plan = ($('#form-plan')?.textContent ?? '').replace(/^Your plan:\s*/, '').trim();
  const body = ['Early access request', '', `Business: ${value('business')}`, `Work email: ${value('email')}`, `Plan: ${plan}`, '', 'I agree that NōTI may contact me about early access.'].join('\n');
  window.location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(`Early access: ${value('business')}`)}&body=${encodeURIComponent(body)}`;
});
