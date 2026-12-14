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

// ---- the light under the pointer: any element marked "lit" shows where the pointer is (as in the app, js/core.js) ----
document.addEventListener('pointermove', (e) => {
  const el = e.target instanceof Element ? e.target.closest('.lit') : null;
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
  el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
}, { passive: true });

// The app's motion, shared by the live preview and the configurator's app: figures that count up, and Ōto's words
// arriving one after another. For a person who asked for less motion, both land at once.
const ease4 = (t) => 1 - (1 - t) ** 4;
function countUp(el, to, { ms = 1100, delay = 0, from = 0 } = {}) {
  cancelAnimationFrame(el.raf || 0);
  if (calm || to === from) { el.textContent = to.toLocaleString('en-US'); return; }
  el.textContent = from.toLocaleString('en-US');
  let start = 0;
  const step = (now) => {
    if (!start) start = now + delay;
    const t = Math.max(0, Math.min(1, (now - start) / ms));
    el.textContent = Math.round(from + (to - from) * ease4(t)).toLocaleString('en-US');
    if (t < 1) el.raf = requestAnimationFrame(step);
  };
  el.raf = requestAnimationFrame(step);
}
function says(el, text) {
  el.replaceChildren();
  String(text).split(/(\s+)/).forEach((w, i) => {
    if (/^\s+$/.test(w)) el.append(w);
    else if (w) { const s = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--i', String(Math.min(i / 2, 80))); s.textContent = w; el.append(s); }
  });
}
// Ōto, the kit (2026-12-06). One drawing for every Ōto: a red dot, two lidded eyes (each can move), the line above him
// ("the yes"), and what he wears or holds for the job he is doing. Moods are told by the eyes and the line; never a smile,
// a sparkle, a blush or a bounce.
const OTO_MOODS = ['rest', 'greeting', 'listening', 'thinking', 'reading', 'working', 'caught', 'concerned', 'yes', 'alert', 'pleased', 'done', 'cannot', 'asleep'];
const OTO_GEAR = {
  // Front Desk: a headset (he answers enquiries and books the call)
  headset: '<path class="g-s" d="M20.8 64A40 40 0 0 1 99.2 64"/><rect class="g-f" x="13.5" y="59" width="11" height="23" rx="5.5"/><rect class="g-f" x="95.5" y="59" width="11" height="23" rx="5.5"/><path class="g-s g-t" d="M19 81c0 15 9 22 25 22"/><rect class="g-f" x="42" y="98.5" width="11" height="9" rx="4.5"/>',
  // drafting an offer: a pen
  pen: '<g transform="rotate(40 101 95)"><rect class="g-f" x="97" y="70" width="8" height="30" rx="2.4"/><rect class="g-k" x="97" y="76" width="8" height="2.6"/><path class="g-f" d="M97 101.5h8l-4 8.5z"/></g>',
  // checking figures, Scope watch: a monocle on the right eye
  monocle: '<circle class="g-s" cx="72" cy="63.5" r="12"/><path class="g-s g-t" d="M83.5 67c6 10 0 22 9 33"/>',
  // Forecast: a visor, looking ahead
  visor: '<rect class="g-v" x="27" y="51.5" width="66" height="21" rx="10.5"/>',
  // sending, following up: a paper dart on its way
  plane: '<path class="g-s g-t g-d" d="M80 50c6-6 10-9 15-11"/><path class="g-f" d="M95 37l25-15-9 26-6-8z"/><path class="g-ks g-kt" d="M105 40l15-18"/>',
  // getting paid: a card
  card: '<g transform="rotate(-12 96 99)"><rect class="g-f" x="79" y="87" width="34" height="22" rx="3.5"/><rect class="g-k" x="79" y="92" width="34" height="5"/><rect class="g-k" x="84" y="101" width="9" height="3" rx="1"/></g>',
  // the kickoff, a client's journey: a flag
  flag: '<path class="g-s" d="M104 113V44"/><path class="g-f" d="M104 42.5l17 7-17 7z"/>',
  // Scope watch: a stopwatch (time running past the offer)
  watch: '<rect class="g-f" x="95.5" y="78" width="7" height="6" rx="1.6"/><circle class="g-f" cx="99" cy="99" r="15"/><path class="g-ks" d="M99 99v-8.5M99 99l5.5 3.5"/>',
  // Films: a clapperboard
  clapper: '<g transform="rotate(-8 96 101)"><rect class="g-f" x="79" y="94" width="34" height="19" rx="2.5"/><g transform="rotate(-20 79 92)"><rect class="g-f" x="79" y="85" width="34" height="7" rx="1.5"/><path class="g-ks g-kt" d="M86 85l4 7M95 85l4 7M104 85l4 7"/></g></g>',
  // sales numbers: a small chart
  chart: '<rect class="g-f" x="83" y="85" width="30" height="27" rx="7"/><path class="g-ks" d="M91 105v-5M98 105v-10M105 105v-15"/>',
  // messages, Ōto on WhatsApp: a speech bubble with three dots
  bubble: '<path class="g-f" d="M86 20h26a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6H99l-8 7v-7h-5a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z"/><circle class="g-k" cx="91" cy="32.5" r="2.4"/><circle class="g-k" cx="99" cy="32.5" r="2.4"/><circle class="g-k" cx="107" cy="32.5" r="2.4"/>',
};
let otoN = 0;
const OTO_NS = 'http://www.w3.org/2000/svg';
function otoSvg({ mood = 'rest', gear = '', label = '' } = {}) {
  const id = `oto-k${++otoN}`;
  const svg = document.createElementNS(OTO_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('class', `oto is-${mood}`);
  if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); } else svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = otoInside(id);
  if (gear) otoGear(svg, gear);
  return svg;
}
function otoInside(id) {
  return `<mask id="${id}"><rect width="120" height="120" fill="#fff"/><g class="oto-eyes"><path class="oto-eye oto-eye--l" d="M44.2 56.8h7.6v9.7a3.8 3.8 0 0 1-7.6 0z"/><path class="oto-eye oto-eye--r" d="M68.2 56.8h7.6v9.7a3.8 3.8 0 0 1-7.6 0z"/></g></mask><g class="oto-body"><rect class="oto-line" x="37" y="17" width="46" height="9" rx="1.1"/><circle class="oto-dot" cx="60" cy="72" r="36" mask="url(#${id})"/><g class="oto-gear"></g></g>`;
}
// The Ōtos written into the page (they read without this script) get the drawing whose eyes and gear can move.
for (const svg of $$('svg.oto')) svg.innerHTML = otoInside(`oto-k${++otoN}`);
// A slot written as <span class="oto-slot ..." data-oto="mood gear"> becomes an Ōto that keeps the slot's other classes.
for (const slot of $$('.oto-slot')) {
  const [mood = 'rest', gear = ''] = (slot.dataset.oto || '').split(' ');
  const svg = otoSvg({ mood, gear });
  slot.classList.remove('oto-slot');
  for (const c of slot.classList) svg.classList.add(c);
  slot.replaceWith(svg);
}
function otoMood(svg, mood) {
  if (!svg) return;
  svg.classList.remove(...OTO_MOODS.map((m) => `is-${m}`));
  void svg.getBBox?.(); // a one-shot mood (greeting, alert, pleased) plays again when it is set again
  svg.classList.add(`is-${mood}`);
}
function otoGear(svg, gear) {
  const g = svg?.querySelector('.oto-gear');
  if (!g || g.dataset.gear === (gear || '')) return;
  g.dataset.gear = gear || '';
  g.innerHTML = gear ? OTO_GEAR[gear] ?? '' : '';
}
const otoState = otoMood;
// The Thread: where a deal stands on its way to signed (Deal, Offer, Approved, With client, Signed), as in the app.
const THREAD = [['deal', 'Deal'], ['draft', 'Draft'], ['approved', 'Approved'], ['sent', 'With client'], ['accepted', 'Signed']];
function setThread(el, status) {
  if (!el) return;
  const at = THREAD.findIndex(([k]) => k === status);
  el.dataset.thread = status;
  el.setAttribute('aria-label', `${THREAD[at][1]}, step ${at + 1} of 5`);
  [...el.children].forEach((step, i) => {
    step.className = `t-step${i < at ? ' is-done' : i === at ? ` is-now${status === 'draft' ? ' is-gate' : status === 'accepted' ? ' is-signed' : ''}` : ''}`;
  });
}

// ---- the hero: the platform at work, as one story on a loop (in the app's look since 2026-12-06) ----
// The interface is there from the first frame. Then one student goes through it (2026-12-11, NōTI Practice): a lead from a
// webinar ad offered to a closer, her call from her own phone and her voice note, the enrolment agreement and the yes given
// with the Seal, the student's signature on his phone, the first instalment, his enrolment starting, and a question at the end.
// Ōto's face shows what he is doing; the Thread on the deal shows where it stands.
const plane = $('.cluster__plane');
if (plane) {
  const q = (sel) => $(sel, plane);
  const node = (n) => q(`.pc-run li[data-node="${n}"]`);
  const call = q('.pc-call'), prop = q('.pc-prop'), phone = q('.pc-phone'), pay = q('.pc-pay'), toast = q('.pc-toast'), ask = q('.pc-ask'), app = q('.pc-app');
  // Booking and Payments (in Practice since 2026-12-14) and the Client Portal add-on at work beside the core (2026-12-12): Booking's round robin, Payments' recovery and commission, and
  // the student's journey (Client Portal) on his phone once he is enrolled; each is marked with its name in the page
  const book = q('.pc-book'), coll = q('.pc-coll');
  const addon = (el, fn) => { if (el) fn(el); };
  const deal = q('.pc-deal--hero');
  const dealThread = q('[data-hero-thread]');
  const runOto = q('.run-oto'), callOto = q('.call-oto'), propOto = q('.prop-oto'), askOto = q('.ask-oto');
  const runBar = q('.pc-run__bar i');
  const seal = q('.pc-seal');
  const answer = q('[data-answer]');
  const lines = $$('.pc-line', plane);
  const bars = $$('.pc-bars i', plane);
  const typed = q('[data-type]');
  const kpi = (name) => q(`[data-kpi="${name}"]`);
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const say = (key, value) => { const el = q(`[data-t="${key}"]`); if (el) el.textContent = value; };
  const STATES = ['is-live', 'is-note', 'is-done', 'is-busy', 'is-in', 'is-chips', 'is-priced', 'is-gate', 'is-aim', 'is-pressed', 'is-sent', 'is-signed', 'is-paid', 'is-hot', 'is-answered', 'is-dim', 'is-lit', 'is-booked', 'is-recovered', 'is-journey'];
  let timers = [];
  let frames = [];
  let runs = 127;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  function count(el, ms) {
    const from = Number(el.dataset.from), to = Number(el.dataset.count), start = performance.now();
    const tick = (now) => { const k = Math.min(1, (now - start) / ms); el.textContent = fmt(from + (to - from) * ease4(k)); if (k < 1) frames.push(requestAnimationFrame(tick)); };
    frames.push(requestAnimationFrame(tick));
  }
  function type(el, ms) {
    const text = el.dataset.type; el.textContent = '';
    [...text].forEach((ch, i) => later((ms / text.length) * i, () => { el.textContent += ch; }));
  }
  // the Seal fills while the pointer holds it (850 ms, as in the app), then stamps
  function hold(ms) {
    const start = performance.now();
    const tick = (now) => { const k = Math.min(1, (now - start) / ms); seal.style.setProperty('--p', String(k)); if (k < 1) frames.push(requestAnimationFrame(tick)); };
    frames.push(requestAnimationFrame(tick));
  }
  const progress = () => runBar.style.setProperty('--p', String($$('.pc-run li.is-done', plane).length / 6));
  const busy = (n, text) => { const li = node(n); li.classList.remove('is-done'); li.classList.add('is-busy'); say(`n${n}`, text); };
  const done = (n, text) => { const li = node(n); li.classList.remove('is-busy'); li.classList.add('is-done'); say(`n${n}`, text); progress(); };
  const ran = () => { runs += 1; say('runs', runs); bars[18 + (runs - 128)]?.classList.add('is-lit'); };
  // Ōto's face and what he holds follow the job: a headset on the call, a pen for the offer, the line handed over for your
  // yes, a dart when it goes out, a card for the deposit, a flag for the kickoff
  const oto = (state, text, gear) => { otoState(runOto, state); if (gear !== undefined) otoGear(runOto, gear); if (text) say('runhead', text); };
  const move = (col, status) => { deal.style.setProperty('--col', col); deal.classList.add('is-in'); deal.classList.toggle('is-gate', status === 'draft'); setThread(dealThread, status); };

  function reset() {
    for (const t of timers) clearTimeout(t);
    for (const f of frames) cancelAnimationFrame(f);
    timers = []; frames = []; runs = 127;
    for (const el of $$(STATES.map((c) => `.${c}`).join(','), plane)) if (!el.closest('.thread, .oto')) el.classList.remove(...STATES);
    for (const el of $$('[data-t]', plane)) el.textContent = el.dataset.idle;
    for (const el of $$('[data-count]', plane)) el.textContent = fmt(Number(el.dataset.from));
    deal.style.setProperty('--col', 0);
    setThread(dealThread, 'deal');
    seal.style.setProperty('--p', '0');
    runBar.style.setProperty('--p', '0');
    [runOto, callOto, propOto, askOto].forEach((o) => { otoState(o, 'rest'); otoGear(o, ''); });
    typed.textContent = '';
    answer.textContent = answer.dataset.answer;
  }

  function finalState() { // for people who asked for no motion: the scene as it stands at the end
    reset();
    call.classList.add('is-done', 'is-chips'); lines.forEach((l) => l.classList.add('is-in')); say('call', 'Sold by Ola'); say('clock', '24:10');
    prop.classList.add('is-done', 'is-sent', 'is-priced'); say('trace', 'Sent to Sam'); say('gate', 'Approved by you'); say('btn', 'Sent');
    phone.classList.add('is-live', 'is-signed', 'is-paid'); say('sign', 'Signed'); say('due', 'Paid');
    pay.classList.add('is-live'); say('pay', 'Instalment 1 of 3 paid'); say('receipt', 'Receipt sent');
    toast.classList.add('is-live');
    addon(book, (b) => b.classList.add('is-live', 'is-booked')); say('bk', 'Kai · Thu 10:00');
    addon(coll, (c) => c.classList.add('is-live', 'is-recovered'));
    if (q('.pc-phone__journey')) phone.classList.add('is-journey');
    done(1, 'Taken in 40 s'); done(2, 'Sold'); done(3, 'Approved'); done(4, 'Signed'); done(5, 'Paid'); done(6, 'Started');
    oto('done', 'Sam is enrolled', 'flag');
    for (const el of $$('[data-count]', plane)) el.textContent = fmt(Number(el.dataset.count));
    say('runs', 132); say('delta', '10 instalments this month'); bars.slice(18, 23).forEach((bar) => bar.classList.add('is-lit'));
    move(4, 'accepted');
  }

  function play() {
    reset();
    // 1. a lead from the webinar ad is offered to one closer for two minutes; she takes it and calls from her own phone
    //    (NōTI does not dial or record calls); after the call she types a note, and Ōto reads it (NōTI has no voice notes)
    later(700, () => { call.classList.add('is-live'); say('call', 'Offered to Ola'); say('clock', '2:00'); busy(1, 'Offered to Ola'); oto('alert', 'New lead from the webinar ad', ''); otoState(callOto, 'alert'); move(0, 'deal'); });
    later(1300, () => { say('call', 'Ola took it'); say('clock', '0:40'); done(1, 'Taken in 40 s'); busy(2, 'On her phone'); oto('rest', 'Ola is calling from her phone', ''); otoState(callOto, 'rest'); ran(); });
    later(1900, () => { say('call', 'On a call'); say('clock', '12:41'); });
    // Booking, meanwhile: another applicant qualifies on the routing form and is booked by round robin
    later(2000, () => addon(book, (b) => { b.classList.add('is-live'); say('bk', 'Applied · a fit'); }));
    later(2800, () => say('bk', 'Round robin · Kai'));
    later(3600, () => addon(book, (b) => { b.classList.add('is-booked'); say('bk', 'Kai · Thu 10:00'); }));
    later(2500, () => { call.classList.add('is-note'); say('call', 'Ola’s call note'); say('clock', 'typed'); oto('reading', 'Reading Ola’s note', 'monocle'); otoState(callOto, 'reading'); otoGear(callOto, 'monocle'); });
    later(2900, () => lines[0].classList.add('is-in'));
    later(3200, () => lines[1].classList.add('is-in'));
    later(3600, () => { call.classList.remove('is-live', 'is-note'); call.classList.add('is-done', 'is-chips'); say('call', 'Sold by Ola'); say('clock', '24:10'); otoState(callOto, 'done'); otoGear(callOto, ''); oto('pleased', 'Sold: the 12-week programme', ''); done(2, 'Sold'); ran(); });
    // 2. the enrolment agreement: drafted, priced, and held until a person gives the yes
    later(4200, () => { prop.classList.add('is-live'); busy(3, 'Drafting'); oto('thinking', 'Drafting the agreement', 'pen'); otoState(propOto, 'thinking'); otoGear(propOto, 'pen'); say('trace', 'Reading Ola’s notes'); });
    later(5000, () => say('trace', 'Matching the programme'));
    // Payments, meanwhile: a failed instalment of another student is retried and recovered
    later(5400, () => addon(coll, (c) => c.classList.add('is-live')));
    later(6600, () => addon(coll, (c) => c.classList.add('is-recovered')));
    later(5800, () => { prop.classList.add('is-priced'); otoState(propOto, 'working'); oto('working'); say('trace', 'Pricing two ways to pay'); });
    later(6600, () => { prop.classList.add('is-gate'); app.classList.add('is-gate'); otoState(propOto, 'yes'); otoGear(propOto, ''); oto('yes', 'Ready for your yes', ''); say('trace', 'Ōto read it: all in order'); say('gate', 'Hold to approve'); busy(3, 'Waiting for you'); move(0, 'draft'); say('wait', 1); kpi('wait').classList.add('is-hot'); });
    later(7200, () => prop.classList.add('is-aim'));
    later(7900, () => { prop.classList.add('is-pressed'); say('gate', 'Keep holding'); hold(850); });
    later(8750, () => { prop.classList.remove('is-pressed', 'is-gate'); prop.classList.add('is-done'); app.classList.remove('is-gate'); say('gate', 'Sealed · approved by you'); say('btn', 'Approved'); done(3, 'Approved'); say('wait', 0); kpi('wait').classList.remove('is-hot'); otoState(propOto, 'pleased'); oto('working', 'Sent to Sam on your yes', 'plane'); move(0, 'approved'); });
    later(9700, () => { prop.classList.remove('is-live', 'is-aim'); prop.classList.add('is-sent'); say('trace', 'Sent to Sam'); say('btn', 'Sent'); say('gate', 'Approved by you'); move(1, 'sent'); busy(4, 'With Sam'); oto('rest', 'Waiting for Sam to sign', ''); ran(); });
    // 3. he signs on his own page, on his phone
    later(10200, () => { phone.classList.add('is-live'); say('sign', 'Sign · $4,800'); });
    later(11800, () => { phone.classList.add('is-signed'); say('sign', 'Signed'); done(4, 'Signed'); oto('alert', 'Sam signed', ''); move(2, 'accepted'); ran(); });
    // 4. the first of three instalments, paid by card from his invoice
    later(12300, () => { busy(5, 'Due on signing'); oto('working', 'Instalment 1 of 3 is due', 'card'); });
    later(12900, () => { phone.classList.add('is-paid'); say('due', 'Paid'); pay.classList.add('is-live'); say('pay', 'Instalment 1 of 3 paid'); say('receipt', 'Receipt sent'); count($('[data-count]', pay), 900); });
    later(13500, () => { const tile = kpi('collected'); tile.classList.add('is-hot'); count($('[data-count]', tile), 1100); say('delta', '+$1,600 just now'); done(5, 'Paid'); oto('pleased', 'Instalment 1 in: $1,600', 'card'); move(3, 'accepted'); ran(); });
    // Payments: the closer's commission follows the money collected (10% of $1,600 in the example)
    later(13700, () => addon(coll, (c) => { c.classList.add('is-hot'); count($('[data-count]', c), 900); }));
    later(15400, () => addon(coll, (c) => c.classList.remove('is-hot')));
    later(15200, () => kpi('collected').classList.remove('is-hot'));
    // 5. the sale starts his enrolment: paid and signed, then the community invite, course access and the onboarding call
    later(14500, () => { busy(6, 'Starting'); oto('working', 'Starting Sam’s enrolment', 'flag'); });
    later(15500, () => { toast.classList.add('is-live'); done(6, 'Started'); oto('done', 'Sam is enrolled', 'flag'); move(4, 'accepted'); ran(); });
    // Client Portal: his phone turns to his own journey, step 3 of 6
    later(16400, () => { if (q('.pc-phone__journey')) phone.classList.add('is-journey'); });
    later(17900, () => toast.classList.remove('is-live'));
    // 6. a question, answered by Ōto from this student's own record, word by word
    later(17500, () => { app.classList.add('is-dim'); ask.classList.add('is-live'); otoState(askOto, 'listening'); type(typed, 1300); });
    later(19000, () => { otoState(askOto, 'reading'); otoGear(askOto, 'monocle'); });
    later(19600, () => { ask.classList.add('is-answered'); otoState(askOto, 'pleased'); otoGear(askOto, ''); says(answer, answer.dataset.answer); });
    later(21400, () => otoState(askOto, 'done'));
    // the loop: what the story changed fades out (0.55 s), is put back while out of sight, then fades in again
    later(23900, () => plane.classList.add('is-wiping'));
    later(24800, () => { play(); plane.classList.remove('is-wiping'); });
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

// ---- Ōto on WhatsApp: one chat, four moments, the list beside it lit in step (2026-12-06, evening) ----
// He writes first; the deposit invoice is approved with one tap on his question; a voice note updates a deal; a question is
// answered from the records. The thread grows from the bottom. It plays while it is on screen; a click on the list jumps
// to a moment (the chat before it is already there).
// The phone's metal wall: its rounded outline cut into flat strips, each stood on edge where it belongs and lit by the
// way it faces the light (up and to the right) and the blue horizon (below). Then the keys and the antenna lines.
// Fractions of the phone's width, read from the same variables the CSS draws the front with.
const wall = $('.phone__wall');
if (wall) {
  const cs = getComputedStyle(wall);
  const H = parseFloat(cs.getPropertyValue('--h')) || 2.1333;
  const R = parseFloat(cs.getPropertyValue('--r')) || 0.165;
  const KEY = (-50 * Math.PI) / 180, N = 10, f = (n) => n.toFixed(4);
  const strip = (x, y, phi, len, cls = '', out = 0) => {
    const i = document.createElement('i');
    if (cls) i.className = cls;
    const s = 0.6 + 0.5 * Math.max(0, Math.cos(phi - KEY)), b = Math.max(0, Math.cos(phi - Math.PI / 2));
    i.style.cssText = `--x:${f(x + Math.cos(phi) * out)};--y:${f(y + Math.sin(phi) * out)};--a:${((phi * 180) / Math.PI + 90).toFixed(2)}deg;--l:${f(len)};--s:${s.toFixed(3)};--b:${b.toFixed(3)}`;
    wall.append(i);
  };
  const P = Math.PI;
  strip(1, H / 2, 0, H - 2 * R); strip(0.5, H, P / 2, 1 - 2 * R); strip(0, H / 2, P, H - 2 * R); strip(0.5, 0, -P / 2, 1 - 2 * R);
  [[1 - R, H - R, 0], [R, H - R, P / 2], [R, R, P], [1 - R, R, 1.5 * P]].forEach(([cx, cy, a0]) => {
    const d = P / 2 / N, rm = R * Math.cos(d / 2);
    for (let k = 0; k < N; k++) { const a = a0 + (k + 0.5) * d; strip(cx + rm * Math.cos(a), cy + rm * Math.sin(a), a, 2 * R * Math.sin(d / 2)); }
  });
  // the side key on the right; the action key and the two volume keys on the left (each on a dark seat)
  [[1, 0, 0.255 * H, 0.23], [0, P, 0.175 * H, 0.08], [0, P, 0.265 * H, 0.15], [0, P, 0.355 * H, 0.15]].forEach(([x, a, y, len]) => {
    strip(x, y, a, len + 0.012, 'is-key-under', 0.0015);
    strip(x, y, a, len, 'is-key', 0.0085);
  });
  // antenna bands, where the metal is cut
  [[1, 0, R + 0.05], [1, 0, H - R - 0.05], [0, P, H - R - 0.05]].forEach(([x, a, y]) => strip(x, y, a, 0.014, 'is-band', 0.0008));
  [[0.72, H], [0.28, 0]].forEach(([x, y]) => strip(x, y, y ? P / 2 : -P / 2, 0.014, 'is-band', 0.0008));
}

const pocket = $('.pocket');
if (pocket) {
  const phone = $('.phone', pocket);
  // held in the light: it turns in as the section arrives, and leans a little toward the pointer
  let turned = false;
  if (!calm) phone.classList.add('is-away');
  if (!calm && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lim = (v) => Math.max(-1, Math.min(1, v));
    pocket.addEventListener('pointermove', (e) => {
      const r = phone.getBoundingClientRect();
      phone.style.setProperty('--px', lim((e.clientX - (r.left + r.width / 2)) / 700).toFixed(3));
      phone.style.setProperty('--py', lim((e.clientY - (r.top + r.height / 2)) / 500).toFixed(3));
    });
    pocket.addEventListener('pointerleave', () => { phone.style.setProperty('--px', '0'); phone.style.setProperty('--py', '0'); });
  }
  const thread = $('.wa-thread', pocket);
  const msgs = $$('.wa-m[data-s]', pocket);
  const items = $$('.pocket__list li', pocket);
  const face = $('.wa-oto', pocket);
  const el = (k) => $(`[data-wa="${k}"]`, pocket);
  const LEN = [5000, 7200, 7400, 7000];
  const CLOCK = ['9:41', '9:42', '10:05', '16:12'];
  let timers = [], at = 0, live = false;
  // for a person who asked for less motion, each moment lands in its final state at once
  const later = (ms, fn) => (calm ? fn() : timers.push(setTimeout(fn, ms)));
  const put = (m) => $(`[data-m="${m}"]`, pocket).classList.add('is-in');
  const typing = (on) => { phone.classList.toggle('is-typing', on); el('status').textContent = on ? 'typing…' : 'online'; };
  const field = (text) => { el('field').textContent = text || 'Message'; phone.classList.toggle('is-texting', !!text); };
  const SCENES = [
    () => {
      otoMood(face, 'rest');
      later(500, () => typing(true));
      later(1400, () => { typing(false); put('signed'); otoMood(face, 'pleased'); });
      later(2100, () => typing(true));
      later(2900, () => { typing(false); put('deposit'); otoMood(face, 'yes'); });
    },
    () => {
      otoMood(face, 'reading');
      later(300, () => typing(true));
      later(1200, () => { typing(false); put('invoice'); otoMood(face, 'yes'); });
      later(3700, () => { const b = el('approve'); b.classList.remove('is-tap'); void b.offsetWidth; b.classList.add('is-tap'); });
      later(4100, () => put('approve'));
      later(4700, () => typing(true));
      later(5500, () => { typing(false); put('sent'); otoMood(face, 'pleased'); });
    },
    () => {
      otoMood(face, 'listening');
      later(400, () => { el('timer').textContent = '0:00'; phone.classList.add('is-rec'); });
      for (let s = 1; s <= 14; s++) later(400 + s * 150, () => { el('timer').textContent = `0:${String(s).padStart(2, '0')}`; });
      later(2700, () => { phone.classList.remove('is-rec'); put('voice'); });
      later(3300, () => { typing(true); otoMood(face, 'working'); });
      later(4700, () => { typing(false); put('heard'); otoMood(face, 'yes'); });
    },
    () => {
      otoMood(face, 'rest');
      const q = "What's owed this week?";
      if (calm) field(q); else [...q].forEach((_, k) => later(300 + k * 45, () => field(q.slice(0, k + 1))));
      later(1600, () => { field(''); put('ask'); });
      later(2200, () => { typing(true); otoMood(face, 'reading'); });
      later(3600, () => { typing(false); put('owed'); otoMood(face, 'concerned'); });
    },
  ];
  // the chat as it stood just before moment i, set without motion
  function jump(i) {
    thread.classList.add('is-jump');
    msgs.forEach((m) => m.classList.toggle('is-in', Number(m.dataset.s) < i));
    void thread.offsetHeight;
    thread.classList.remove('is-jump');
  }
  function show(i) {
    timers.forEach(clearTimeout); timers = []; at = i;
    typing(false); field(''); phone.classList.remove('is-rec');
    items.forEach((li, k) => li.classList.toggle('is-on', k === i));
    pocket.style.setProperty('--len', `${LEN[i]}ms`);
    phone.dataset.scene = String(i);
    el('clock').textContent = CLOCK[i];
    const start = () => { SCENES[i](); if (live && !calm) timers.push(setTimeout(() => show((i + 1) % SCENES.length), LEN[i])); };
    const off = msgs.some((m) => m.classList.contains('is-in') !== Number(m.dataset.s) < i);
    if (off && !calm) {
      thread.classList.add('is-fade');
      timers.push(setTimeout(() => { jump(i); thread.classList.remove('is-fade'); start(); }, 380));
    } else { jump(i); start(); }
  }
  items.forEach((li, k) => $('button', li).addEventListener('click', () => show(k)));
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    if (live && !turned) {
      turned = true;
      phone.classList.add('is-coming'); phone.classList.remove('is-away');
      setTimeout(() => phone.classList.remove('is-coming'), 2300);
    }
    if (live) show(at); else { timers.forEach(clearTimeout); timers = []; }
  }, { threshold: 0.35 }).observe(pocket);
}

// ---- the demo (2026-12-14, evening; Wiktor: "we need a better demo here"): one platform, four example businesses ----
// Picking a business rebuilds the platform in its words, steps, brand and tools, with Ōto inside. Four screens each: Today,
// its board, what its client sees, and Ōto. Ōto drafts; anything that leaves the business stops for a yes, given by holding
// (as the app's Seal). Every business, name and figure is invented; the sidebar and the caption say so.
const bzRoot = $('[data-bz]');
if (bzRoot) {
  const TOOL = { gmail: 'Gmail', googlecalendar: 'Google Calendar', stripe: 'Stripe', zoom: 'Zoom', instagram: 'Instagram', googledrive: 'Google Drive', notion: 'Notion', whatsapp: 'WhatsApp', quickbooks: 'QuickBooks', hubspot: 'HubSpot', xero: 'Xero' };
  // [column, name, detail, amount, tool]; steps: [what, when, 1 done / 0 now / -1 next]
  const BIZ = [
    {
      key: 'coach', pick: 'Coaching programme', name: 'Summit Mentoring', host: 'app.summit.example', acc: '#8C9BFF',
      mark: '<path d="M2.5 19.5 9 8l3.6 6.2L15 10.5l6.5 9z"/>',
      tools: ['instagram', 'gmail', 'googlecalendar', 'zoom', 'stripe'],
      nav: ['Today', 'Pipeline', 'Elena’s page', 'Ōto'],
      hello: 'Good morning, Jo',
      brief: '2 new leads came in overnight, from Instagram and your website; both are with Ola. One agreement waits for your yes, and $3,200 is due this week.',
      kpis: [['New leads, this week', '14', '6 from Instagram'], ['Calls booked', '9', 'show rate 82%'], ['Signed, 30 days', '$14,400', '3 students'], ['Due this week', '$3,200', '2 instalments']],
      next: { what: 'Sam Ortiz’s agreement', meta: '12-week programme · $4,800 · drafted by Ōto from Ola’s call notes', checks: ['Price matches your price book', '3 instalments of $1,600', 'Starts on 6 January'], done: 'Approved by you. Sent to Sam from your email.' },
      list: [['Jade Okafor', 'Opened your offer twice', 'Follow up'], ['Priya Nair', 'Instalment 2 failed on Monday', 'Retry'], ['Marcus Lee', 'Programme ends in 3 weeks', 'Renew']],
      cols: ['New lead', 'Call booked', 'Offer', 'Enrolled, 30 days'],
      arrive: ['', 'Ōto adds your call-notes template to the call.', 'Ōto drafts the offer from the call notes, for your yes.', 'Ōto opens the student’s page and drafts the first invoice, for your yes.'],
      cards: [[0, 'Lena Hart', 'Instagram form · last night', '', 'instagram'], [0, 'Tom Reyes', 'Website form · last night', '', 'gmail'], [1, 'Ava Brooks', 'Today 11:30 with Ola', '', 'googlecalendar'], [1, 'Ravi Shah', 'Friday 15:30 with Kai', '', 'zoom'], [2, 'Sam Ortiz', '12 weeks · waits for your yes', '$4,800', 'gmail'], [2, 'Jade Okafor', '12 weeks · opened twice', '$4,800', 'gmail'], [3, 'Elena Petrov', 'Week 2 of 12', '$4,800', 'stripe'], [3, 'Nina Holt', 'Week 3 of 12', '$4,800', 'stripe'], [3, 'Omar Haddad', 'Starts Monday', '$4,800', 'stripe']],
      client: {
        at: 'summit.example/elena', hello: 'Welcome back, Elena.', sub: 'Week 2 of 12 in your programme.',
        steps: [['Agreement', 'Signed', 1], ['First payment', 'Paid', 1], ['Welcome questions', 'Answered', 1], ['Week 3 call', 'Pick a time', 0], ['Module 2', 'Opens Monday', -1]],
        act: { title: 'Your week 3 call', sub: '30 minutes with Jo, on Zoom', slots: ['Mon 10:00', 'Tue 14:30', 'Wed 09:00'], primary: 'Book {slot}', done: 'Booked: {slot} with Jo. It is in both calendars.' },
      },
      ask: [
        { q: 'Who should Ola call first?', a: 'Lena Hart. She asked for a call in her form and opened your programme page twice. Ola is free at 10:00.', src: [['Instagram lead form', 'instagram'], ['Google Calendar', 'googlecalendar']] },
        { q: 'What is due this week?', a: '$3,200 in 2 instalments: Elena Petrov’s, due today, and Priya Nair’s, which failed on Monday; a retry on Friday waits for your yes.', src: [['Stripe', 'stripe']] },
        { q: 'Write to Priya about her payment', a: 'Here is a draft. It goes from your email only after your yes.', draft: ['To Priya Nair', 'Hi Priya, your second instalment did not go through on Monday. You can pay it here, by the same card or another one. Thank you!'], done: 'Approved by you. Sent to Priya from your email.' },
      ],
    },
    {
      key: 'agency', pick: 'Creative agency', name: 'Fieldhouse Studio', host: 'app.fieldhouse.example', acc: '#E3BE7A',
      mark: '<path fill-rule="evenodd" d="M4 4h16v16H4zm8 4.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"/>',
      tools: ['gmail', 'googledrive', 'notion', 'zoom', 'stripe'],
      nav: ['Today', 'Projects', 'Juniper’s room', 'Ōto'],
      hello: 'Good morning, Maya',
      brief: 'Fern & Flour’s feedback is in: 3 changes, all inside the scope. Kite Labs asked for a third round, which is outside it. One invoice waits for your yes.',
      kpis: [['Projects', '6', '2 in client review'], ['Invoiced, this month', '$38,500', '5 invoices'], ['Unpaid', '$8,320', '1 late'], ['Team, this week', '76%', 'on client work']],
      next: { what: 'Brightside’s milestone invoice', meta: 'Identity, milestone 2 of 3 · $6,400 · drafted by Ōto when Brightside signed off round 2', checks: ['Matches the signed proposal', 'Milestone 2 of 3', 'Due in 14 days'], done: 'Approved by you. Sent to Brightside from your email.' },
      list: [['Fern & Flour', '3 changes, all inside the scope', 'Plan'], ['Kite Labs', 'Round 3 is outside the scope', 'Change order'], ['Northline Coffee', 'Kickoff on Tuesday, 10:00', 'Prep']],
      cols: ['Brief', 'In design', 'Client review', 'Signed off'],
      arrive: ['', 'Ōto sets up the design checklist and the files folder.', 'Ōto drafts the review note to the client, for your yes.', 'Ōto drafts the milestone invoice, for your yes.'],
      cards: [[0, 'Northline Coffee', 'Brand refresh · kickoff Tuesday', '$18,400', 'gmail'], [1, 'Fern & Flour', 'Packaging · 3 changes in', '$7,200', 'gmail'], [1, 'Harbor Books', 'Catalogue · pages 1–24', '$5,600', 'googledrive'], [2, 'Juniper Yoga', 'Website · version 2', '$12,800', 'notion'], [2, 'Kite Labs', 'Website · round 3 asked', '$9,600', 'zoom'], [3, 'Brightside', 'Identity · milestone 2 of 3', '$19,200', 'googledrive']],
      client: {
        at: 'fieldhouse.example/juniper', hello: 'Hello, Juniper Yoga.', sub: 'Your website, version 2, is ready for you.',
        steps: [['Discovery', 'Done', 1], ['Design direction', 'Approved', 1], ['Website, version 2', 'Your review', 0], ['Build and launch', 'From 6 January', -1]],
        act: { title: 'Website, version 2', sub: '3 pages · uploaded this morning', thumbs: 3, primary: 'Approve version 2', secondary: 'Ask for changes', altDone: 'A note box opens; what you write goes to Fieldhouse, pinned to the page it is about.', done: 'Approved. Fieldhouse starts the build on 6 January.' },
      },
      ask: [
        { q: 'Is Kite Labs’ round 3 in scope?', a: 'No. The signed proposal includes two rounds. Round 3 is $1,200 from your price book, and a change order is drafted.', src: [['Proposal, signed 2 October', 'gmail'], ['Price book', 'notion']] },
        { q: 'What is unpaid?', a: '$8,320: Kite Labs’ $2,800, 12 days late, and Northline Coffee’s $5,520 deposit, due on Friday.', src: [['Stripe', 'stripe']] },
        { q: 'Send Kite Labs the change order', a: 'Here it is. It goes from your email only after your yes.', draft: ['To Kite Labs', 'Hi Leo, happy to do a third round. It sits outside the two in our proposal, so here is a change order for $1,200. Once you accept it, we start on Monday.'], done: 'Approved by you. Sent to Kite Labs from your email.' },
      ],
    },
    {
      key: 'trades', pick: 'Electricians', name: 'Voltwise Electric', host: 'app.voltwise.example', acc: '#FFD54A',
      mark: '<path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2z"/>',
      tools: ['whatsapp', 'googlecalendar', 'quickbooks', 'stripe', 'googledrive'],
      nav: ['Today', 'Jobs', 'Jon’s quote', 'Ōto'],
      hello: 'Good morning, Dan',
      brief: '4 jobs today across 2 vans. A new request came in on WhatsApp overnight: a fuse box on Elm Road. Its quote waits for your yes.',
      kpis: [['Jobs today', '4', '2 vans'], ['Quotes out', '3', '$4,090'], ['Booked, this week', '$11,840', '14 jobs'], ['Unpaid', '$2,310', '1 invoice, 9 days']],
      next: { what: 'the quote for Ana Silva', meta: 'Fuse box replacement · $1,180 · drafted by Ōto from her photos and your price list', checks: ['Parts from your price list', 'Labour: 5 hours', 'Earliest slot: Monday 08:00'], done: 'Approved by you. Sent to Ana from your business number.' },
      list: [['Van 2', '25 minutes behind at Kemp Street', 'Text the next customer'], ['Tom Avery', 'Invoice 1047, 9 days late', 'Remind'], ['Green Street', 'Yesterday’s job: photos in, certificate drafted', 'Check']],
      cols: ['New request', 'Quote', 'Booked', 'Invoice'],
      arrive: ['', 'Ōto drafts the quote from the photos and your price list, for your yes.', 'Ōto puts the job in a van’s calendar and the parts on the list.', 'Ōto drafts the invoice in QuickBooks, for your yes.'],
      cards: [[0, 'Ana Silva', 'Fuse box · Elm Road · 3 photos', '$1,180', 'whatsapp'], [1, 'Jon Reed', 'EV charger', '$1,450', 'whatsapp'], [1, 'Lisa Moreau', 'Kitchen sockets', '$640', 'gmail'], [1, 'Ben Ward', 'Garden lights', '$2,000', 'gmail'], [2, 'Patel house', 'Lighting · today 08:00', '$860', 'googlecalendar'], [2, 'Kemp Street', '6 sockets · today 08:00', '$540', 'googlecalendar'], [2, 'Birch Court flat', 'Smoke alarms · today 10:30', '$320', 'googlecalendar'], [2, 'Hill Road', 'EV check · today 15:30', '$180', 'googlecalendar'], [3, 'Tom Avery', 'Invoice 1047 · 9 days', '$2,310', 'quickbooks']],
      client: {
        at: 'voltwise.example/q/1052', hello: 'Your quote, Jon.', sub: 'EV charger installation at 14 Ash Grove.',
        steps: [['Request', 'Sent on WhatsApp', 1], ['Photos', '3 received', 1], ['Quote', 'Your yes', 0], ['Installation', 'Pick a date', -1]],
        act: { title: 'EV charger installation', sub: 'Quote 1052 · valid for 30 days', lines: [['7 kW charger and cable', '$780'], ['Labour, 4 hours', '$520'], ['Test and certificate', '$150']], total: '$1,450', slots: ['Mon 08:00', 'Wed 13:00', 'Fri 08:00'], primary: 'Accept and book {slot}', done: 'Booked: {slot}. It is in the van’s calendar.' },
      },
      ask: [
        { q: 'Where are the vans?', a: 'Van 1 (Mo) is at the Patel house, on time. Van 2 (Ali) is at Kemp Street, 25 minutes behind; a text to the next customer is drafted.', src: [['Google Calendar', 'googlecalendar'], ['Job sheets', '']] },
        { q: 'Can we fit Ana in?', a: 'Monday 08:00 with van 1. The quote says 5 hours, so it ends before the 14:00 job on Mill Lane.', src: [['Google Calendar', 'googlecalendar'], ['Quote 1053', '']] },
        { q: 'Remind Tom Avery about 1047', a: 'Here is a friendly reminder. It goes on WhatsApp only after your yes.', draft: ['To Tom Avery', 'Hi Tom, a quick reminder that invoice 1047 for $2,310 is now 9 days past due. You can pay it here by card or bank transfer. Thanks!'], done: 'Approved by you. Sent to Tom on WhatsApp.' },
      ],
    },
    {
      key: 'consult', pick: 'Consultancy', name: 'Kestrel Advisory', host: 'app.kestrel.example', acc: '#5ED3B4',
      mark: '<path d="M3 17 12 5l9 12h-4.2L12 10.6 7.2 17z"/>',
      tools: ['gmail', 'googlecalendar', 'hubspot', 'xero', 'zoom'],
      nav: ['Today', 'Engagements', 'Client room', 'Ōto'],
      hello: 'Good morning, Elif',
      brief: 'Harbor Group opened your proposal 3 times yesterday. Two timesheets from last week are missing. One proposal waits for your yes.',
      kpis: [['Pipeline', '$100,000', '2 proposals'], ['Engagements live', '3', 'all on plan'], ['Billed, this month', '$64,800', '4 invoices'], ['Unbilled time', '$12,600', '2 engagements']],
      next: { what: 'the proposal for Alder Logistics', meta: 'Operations review, 6 weeks · $42,000 · drafted by Ōto from the discovery call', checks: ['Scope matches the call notes', 'Day rate from your rate card', '3 milestones, invoiced on each'], done: 'Approved by you. Sent to Alder Logistics from your email.' },
      list: [['Harbor Group', 'Opened the proposal 3 times', 'Follow up'], ['Timesheets', '2 missing from last week', 'Remind'], ['Brook & Vale', 'Workshop on Tuesday, 10:00', 'Open the pack']],
      cols: ['Discovery', 'Proposal', 'Live', 'Wrap-up'],
      arrive: ['', 'Ōto drafts the proposal from the discovery notes, for your yes.', 'Ōto opens the client room and the first milestone.', 'Ōto drafts the final invoice and a thank-you, for your yes.'],
      cards: [[0, 'Pine Street Hotels', 'Discovery call Monday', '', 'zoom'], [1, 'Alder Logistics', 'Operations review · waits for your yes', '$42,000', 'gmail'], [1, 'Harbor Group', 'Growth plan · opened 3 times', '$58,000', 'hubspot'], [2, 'Brook & Vale', 'Pricing review · week 3 of 8', '$64,000', 'googlecalendar'], [2, 'Moss Foods', 'Operations redesign · week 5 of 6', '$36,000', 'xero'], [2, 'Ridge Partners', 'Hiring plan · week 2 of 4', '$18,000', 'zoom'], [3, 'Orchard Retail', 'Final report sent', '$24,000', 'gmail']],
      client: {
        at: 'kestrel.example/brook-vale', hello: 'Brook & Vale: pricing review', sub: 'Week 3 of 8, on plan.',
        steps: [['Kickoff', 'Done', 1], ['Interviews', '12 of 12', 1], ['Interim findings', 'Your review', 0], ['Workshop', 'Tuesday, 10:00', -1], ['Final report', 'Week 8', -1]],
        act: { title: 'Interim findings, version 2', sub: '14 pages · uploaded on Monday', doc: true, primary: 'Approve', secondary: 'Comment', altDone: 'A comment box opens; what you write goes to Kestrel, pinned to the page it is about.', done: 'Approved. The workshop on Tuesday builds on it.' },
      },
      ask: [
        { q: 'How is Brook & Vale going?', a: 'On plan: week 3 of 8, with 36% of the budgeted days used. The interim findings have been with them since Monday.', src: [['Timesheets', ''], ['Client room', '']] },
        { q: 'What is unbilled?', a: '$12,600 across 2 engagements: Moss Foods $8,400 and Ridge Partners $4,200. Both invoices are drafted in Xero; they wait for Ben’s and Ines’s timesheets, then your yes.', src: [['Timesheets', ''], ['Xero', 'xero']] },
        { q: 'Chase the missing timesheets', a: 'Two people: Ben (Moss Foods) and Ines (Ridge Partners). Here is a note to both; it goes only after your yes.', draft: ['To Ben and Ines', 'Hi both, last week’s timesheets are still open. Could you fill them in by noon today? It keeps the invoices on time. Thanks!'], done: 'Approved by you. Sent to Ben and Ines.' },
      ],
    },
  ];
  const ICON = {
    today: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"/>',
    board: '<rect x="3.5" y="4.5" width="4.6" height="15" rx="1.4"/><rect x="9.7" y="4.5" width="4.6" height="10" rx="1.4"/><rect x="15.9" y="4.5" width="4.6" height="6.5" rx="1.4"/>',
    client: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><circle cx="12" cy="10.6" r="2.4"/><path d="M7.6 17.2c.9-1.9 2.5-2.9 4.4-2.9s3.5 1 4.4 2.9"/>',
    oto: '<path d="M8.5 4.5h7"/><circle cx="12" cy="14" r="6.2"/>',
  };
  const SCREENS = ['today', 'board', 'client', 'oto'];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (slug, cls = 'ic') => (slug ? `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ic-${slug}"/></svg>` : '');
  const svgI = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const pick = $('.bz__pick', bzRoot);
  const app = $('.bz__app', bzRoot);
  const states = new Map();   // what the visitor did in each business: kept when they switch away and back
  const stateOf = (b) => {
    if (!states.has(b.key)) states.set(b.key, { approved: false, cols: b.cards.map((c) => c[0]), client: '', slot: 0, asked: [], sent: [], picked: [] });
    return states.get(b.key);
  };
  let cur = 0, screen = 'today', busy = false;

  // the frame: the bar, the side with the business's own mark and menu, Ōto, and the screen
  app.innerHTML = `
    <div class="bz__bar"><span class="bz__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="bz__url"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg><span data-url></span></span><span class="bz__tools" data-tools></span></div>
    <div class="bz__body">
      <div class="bz__side">
        <div class="bz__brand"><span class="bz__mark" data-mark aria-hidden="true"></span><b data-name></b></div>
        <div class="bz__nav" role="tablist" aria-label="Screens">${SCREENS.map((k) => `<button type="button" role="tab" data-screen="${k}" aria-selected="false">${svgI(ICON[k])}<span data-l></span><em class="bz__badge" hidden>1</em></button>`).join('')}</div>
        <div class="bz__oto"><span class="oto-slot bz-oto" data-oto="rest"></span><p><b><span class="wm">Ōto</span></b><span data-oto-status>Ready</span></p></div>
        <p class="bz__ex">Example data</p>
      </div>
      <div class="bz__main" data-main role="tabpanel"></div>
    </div>`;
  for (const slot of $$('.oto-slot', app)) { const svg = otoSvg({ mood: 'rest' }); svg.classList.add('bz-oto'); slot.replaceWith(svg); }
  const main = $('[data-main]', app), sideOto = $('.bz__oto svg', app), status = $('[data-oto-status]', app);
  const navBtns = $$('[data-screen]', app);
  pick.innerHTML = BIZ.map((b, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-biz="${i}" style="--acc:${b.acc}"><span class="bz__pmark" aria-hidden="true"><svg viewBox="0 0 24 24">${b.mark}</svg></span><span><b>${esc(b.pick)}</b><small>${esc(b.name)}</small></span><i class="bz__timer" aria-hidden="true"></i></button>`).join('');
  const pickBtns = $$('[data-biz]', pick);

  // press and hold to give a yes; a click alone says how
  function hold(btn, done) {
    let t = 0;
    const start = (e) => {
      if (btn.disabled || (e.type === 'keydown' && (e.repeat || (e.key !== 'Enter' && e.key !== ' ')))) return;
      if (e.type === 'keydown') e.preventDefault();
      btn.classList.add('is-holding');
      clearTimeout(t);
      t = setTimeout(() => { btn.classList.remove('is-holding'); btn.disabled = true; done(); }, 1100);
    };
    const stop = () => { if (!btn.classList.contains('is-holding')) return; btn.classList.remove('is-holding'); clearTimeout(t); btn.classList.add('is-nudge'); setTimeout(() => btn.classList.remove('is-nudge'), 600); };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('keydown', start);
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) btn.addEventListener(ev, stop);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const holdBtn = (label = 'Hold to approve') => `<button type="button" class="bz-hold"><span class="bz-hold__fill" aria-hidden="true"></span><span class="bz-hold__t">${label}</span></button>`;
  const sayOto = (mood, text) => { otoMood(sideOto, mood); status.textContent = text; };

  // ---- the four screens ----
  function today(b, st) {
    const n = b.next;
    return `<div class="bz-scr bz-today">
      <p class="bz-day">Thursday</p>
      <h3 class="bz-hello">${esc(b.hello)}</h3>
      <div class="bz-brief"><span class="bz-brief__oto" aria-hidden="true"></span><p>${esc(b.brief)}</p></div>
      <div class="bz-kpis">${b.kpis.map(([k, v, s], i) => `<div class="bz-kpi" style="--i:${i}"><span>${esc(k)}</span><b class="bz-fig">${esc(v)}</b><small>${esc(s)}</small></div>`).join('')}</div>
      <div class="bz-two">
        <article class="bz-next${st.approved ? ' is-done' : ''}">
          <p class="bz-next__tag"><i aria-hidden="true"></i><span>${st.approved ? 'Done' : 'Waits for your yes'}</span></p>
          <h4><em>${st.approved ? 'Approved:' : 'Approve'}</em> ${esc(n.what)}</h4>
          <p class="bz-next__meta">${esc(n.meta)}</p>
          <ul class="bz-checks">${n.checks.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          <div class="bz-next__act">${st.approved ? `<p class="bz-next__done">${esc(n.done)}</p>` : `${holdBtn()}<span class="bz-next__how">Press and hold. Nothing leaves without it.</span>`}</div>
        </article>
        <div class="bz-list"><h4>Also on your list <span>${b.list.length}</span></h4>${b.list.map(([who, what, act], i) => `<div class="bz-li"><div><b>${esc(who)}</b><span>${esc(what)}</span></div><button type="button" class="bz-pill${st.picked.includes(i) ? ' is-drafted' : ''}" data-li="${i}">${st.picked.includes(i) ? 'Drafted for your yes' : esc(act)}</button></div>`).join('')}</div>
      </div>
    </div>`;
  }
  function board(b, st) {
    return `<div class="bz-scr bz-board">
      <p class="bz-hint"><span class="bz-hint__dot" aria-hidden="true"></span><span data-hint>Click a card to move it on to the next stage.</span></p>
      <div class="bz-cols">${b.cols.map((c, ci) => `<section class="bz-col"><h4>${esc(c)} <span data-count="${ci}"></span></h4><div class="bz-col__cards" data-col="${ci}"></div></section>`).join('')}</div>
    </div>`;
  }
  function cardEl(b, st, k) {
    const [, name, detail, amount, tool] = b.cards[k];
    const last = st.cols[k] >= b.cols.length - 1;
    return `<button type="button" class="bz-card${last ? ' is-last' : ''}" data-card="${k}"${last ? ' aria-disabled="true"' : ` aria-label="${esc(name)}: move to ${esc(b.cols[st.cols[k] + 1])}"`}><span class="bz-card__top"><b>${esc(name)}</b>${ic(tool)}</span><span class="bz-card__d">${esc(detail)}</span>${amount ? `<em class="bz-fig">${esc(amount)}</em>` : ''}</button>`;
  }
  function fillBoard(b, st) {
    for (const col of $$('[data-col]', main)) {
      const ci = Number(col.dataset.col);
      col.innerHTML = b.cards.map((c, k) => (st.cols[k] === ci ? cardEl(b, st, k) : '')).join('');
      $(`[data-count="${ci}"]`, main).textContent = String(st.cols.filter((x) => x === ci).length);
    }
  }
  function client(b, st) {
    const c = b.client, a = c.act, done = st.client === 'done';
    const slot = a.slots ? a.slots[st.slot] : '';
    const fill = (t) => esc(t.replace('{slot}', slot));
    return `<div class="bz-scr bz-client">
      <p class="bz-hint"><span class="bz-hint__eye" aria-hidden="true">${svgI('<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>')}</span>What the client sees, at <b>${esc(c.at)}</b></p>
      <div class="bz-paper">
        <header class="bz-paper__head"><span class="bz-paper__mark" aria-hidden="true"><svg viewBox="0 0 24 24">${b.mark}</svg></span><b>${esc(b.name)}</b></header>
        <div class="bz-paper__body">
          <div><h4>${esc(c.hello)}</h4><p class="bz-paper__sub">${esc(c.sub)}</p>
            <ol class="bz-steps">${c.steps.map(([w, when, s], i) => { const now = s === 0 && !done; const ok = s === 1 || (s === 0 && done); return `<li class="${ok ? 'is-done' : now ? 'is-now' : ''}"><b>${esc(w)}</b><span>${esc(ok && s === 0 ? 'Done' : when)}</span></li>`; }).join('')}</ol></div>
          <div class="bz-act${done ? ' is-done' : ''}">
            <h5>${esc(a.title)}</h5><p class="bz-act__sub">${esc(a.sub || c.sub)}</p>
            ${a.thumbs ? `<div class="bz-thumbs" aria-hidden="true">${'<i><b></b><s></s><s></s></i>'.repeat(a.thumbs)}</div>` : ''}
            ${a.doc ? '<div class="bz-docp" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><b></b></div>' : ''}
            ${a.lines ? `<table class="bz-lines">${a.lines.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}<tr class="bz-lines__t"><td>Total</td><td>${esc(a.total)}</td></tr></table>` : ''}
            ${a.slots && !done ? `<div class="bz-slots" role="radiogroup" aria-label="Times">${a.slots.map((s, i) => `<button type="button" role="radio" aria-checked="${i === st.slot}" data-slot="${i}">${esc(s)}</button>`).join('')}</div>` : ''}
            ${done ? `<p class="bz-act__done">${fill(a.done)}</p>` : st.client === 'alt' ? `<p class="bz-act__done is-note">${esc(a.altDone)}</p>` : `<div class="bz-act__btns"><button type="button" class="bz-act__go" data-client>${fill(a.primary)}</button>${a.secondary ? `<button type="button" class="bz-act__alt" data-client-alt>${esc(a.secondary)}</button>` : ''}</div>`}
          </div>
        </div>
      </div>
    </div>`;
  }
  function chat(b, st) {
    return `<div class="bz-scr bz-chat">
      <div class="bz-msgs" data-msgs><div class="bz-msg bz-msg--oto"><span class="bz-msg__oto" aria-hidden="true"></span><p>I am <span class="wm">Ōto</span>, an AI agent in ${esc(b.name)}’s platform. I read your records and the tools connected to it, and I draft; you decide. Ask me something.</p></div></div>
      <div class="bz-asks">${b.ask.map((x, i) => `<button type="button" class="bz-ask" data-ask="${i}"${st.asked.includes(i) ? ' disabled' : ''}>${esc(x.q)}</button>`).join('')}</div>
    </div>`;
  }
  function answerEl(b, st, i) {
    const x = b.ask[i], sent = st.sent.includes(i);
    const src = x.src ? `<span class="bz-src">${x.src.map(([t, s]) => `<span>${ic(s)}${esc(t)}</span>`).join('')}</span>` : '';
    const draft = x.draft ? `<div class="bz-draft${sent ? ' is-done' : ''}" data-draft="${i}"><p class="bz-draft__to">${esc(x.draft[0])}</p><p>${esc(x.draft[1])}</p><div class="bz-draft__act">${sent ? `<p class="bz-next__done">${esc(x.done)}</p>` : `${holdBtn('Hold to send')}<span class="bz-next__how">Waits for your yes</span>`}</div></div>` : '';
    return `<div class="bz-msg bz-msg--me"><p>${esc(x.q)}</p></div><div class="bz-msg bz-msg--oto"><span class="bz-msg__oto" aria-hidden="true"></span><div><p>${esc(x.a)}</p>${src}${draft}</div></div>`;
  }
  const minis = (root) => { for (const el of $$('.bz-brief__oto, .bz-msg__oto, .bz-hint__dot', root)) if (!el.firstChild) el.append(otoSvg({ mood: el.classList.contains('bz-hint__dot') ? 'working' : 'rest' })); };

  // ---- drawing a screen, and what clicking in it does ----
  function show(k, { focus = false } = {}) {
    screen = k;
    const b = BIZ[cur], st = stateOf(b);
    for (const btn of navBtns) btn.setAttribute('aria-selected', String(btn.dataset.screen === k));
    main.innerHTML = { today, board, client, oto: chat }[k](b, st);
    main.classList.remove('is-in'); void main.offsetWidth; main.classList.add('is-in');
    minis(main);
    if (k === 'today') wireToday(b, st);
    if (k === 'board') fillBoard(b, st);
    if (k === 'client') wireClient(b, st);
    if (k === 'oto') { for (const i of st.asked) $('[data-msgs]', main).insertAdjacentHTML('beforeend', answerEl(b, st, i)); minis(main); wireChat(b, st); }
    badge(b, st);
    sayOto(st.approved ? 'pleased' : 'rest', st.approved ? 'Done for now' : 'Ready for your yes');
    if (focus) $(`[data-screen="${k}"]`, app).focus();
  }
  function badge(b, st) {
    const t = $('[data-screen="today"] .bz__badge', app);
    t.hidden = st.approved;
  }
  function wireToday(b, st) {
    const h = $('.bz-hold', main);
    if (h) {
      h.addEventListener('pointerdown', () => sayOto('yes', 'Waiting for your yes'));
      hold(h, () => {
        st.approved = true;
        const card = $('.bz-next', main);
        card.classList.add('is-done');
        $('.bz-next__tag span', card).textContent = 'Done';
        $('h4 em', card).textContent = 'Approved:';
        $('.bz-next__act', card).innerHTML = `<p class="bz-next__done">${esc(b.next.done)}</p>`;
        sayOto('pleased', 'Done for now');
        badge(b, st);
      });
    }
    for (const p of $$('.bz-pill', main)) p.addEventListener('click', () => {
      const i = Number(p.dataset.li);
      if (st.picked.includes(i)) return;
      st.picked.push(i);
      p.classList.add('is-drafted');
      p.textContent = 'Drafted for your yes';
      sayOto('working', 'Drafting');
      setTimeout(() => sayOto(st.approved ? 'pleased' : 'rest', st.approved ? 'Done for now' : 'Ready for your yes'), 1400);
    });
  }
  // one listener for the board, whichever business is shown (the screen is drawn again on every visit)
  main.addEventListener('click', (e) => {
    if (screen !== 'board') return;
    const b = BIZ[cur], st = stateOf(b);
    {
      const btn = e.target.closest('.bz-card');
      if (!btn || btn.classList.contains('is-last')) return;
      const k = Number(btn.dataset.card);
      // FLIP: note where every card is, move this one on, then let each glide from where it was
      const before = new Map($$('.bz-card', main).map((c) => [c.dataset.card, c.getBoundingClientRect()]));
      st.cols[k] += 1;
      fillBoard(b, st);
      for (const c of $$('.bz-card', main)) {
        const was = before.get(c.dataset.card);
        if (!was || calm) continue;
        const now = c.getBoundingClientRect();
        const dx = was.left - now.left, dy = was.top - now.top;
        if (!dx && !dy) continue;
        c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: c.dataset.card === String(k) ? 520 : 360, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      }
      const moved = $(`[data-card="${k}"]`, main);
      moved.classList.add('is-moved');
      moved.focus({ preventScroll: true });
      $('[data-hint]', main).textContent = `${b.cards[k][1]}: ${b.cols[st.cols[k]]}. ${b.arrive[st.cols[k]]}`;
      sayOto('working', 'On it');
      setTimeout(() => sayOto('rest', 'Ready for your yes'), 1600);
    }
  });
  function wireClient(b, st) {
    for (const s of $$('[data-slot]', main)) s.addEventListener('click', () => { st.slot = Number(s.dataset.slot); show('client'); $(`[data-slot="${st.slot}"]`, main)?.focus(); });
    $('[data-client]', main)?.addEventListener('click', () => { st.client = 'done'; show('client'); sayOto('pleased', 'Your client said yes'); });
    $('[data-client-alt]', main)?.addEventListener('click', () => { st.client = 'alt'; show('client'); });
  }
  function wireChat(b, st) {
    const msgs = $('[data-msgs]', main);
    const wireDrafts = () => { for (const d of $$('.bz-draft:not(.is-done)', msgs)) { const h = $('.bz-hold', d); if (!h || h.dataset.w) continue; h.dataset.w = '1'; hold(h, () => { const i = Number(d.dataset.draft); st.sent.push(i); d.classList.add('is-done'); $('.bz-draft__act', d).innerHTML = `<p class="bz-next__done">${esc(b.ask[i].done)}</p>`; sayOto('pleased', 'Sent, after your yes'); }); } };
    wireDrafts();
    for (const a of $$('.bz-ask', main)) a.addEventListener('click', () => {
      const i = Number(a.dataset.ask);
      if (st.asked.includes(i)) return;
      st.asked.push(i);
      a.disabled = true;
      msgs.insertAdjacentHTML('beforeend', `<div class="bz-msg bz-msg--me"><p>${esc(b.ask[i].q)}</p></div><div class="bz-msg bz-msg--oto bz-msg--typing"><span class="bz-msg__oto" aria-hidden="true"></span><p><i></i><i></i><i></i></p></div>`);
      minis(msgs);
      sayOto('thinking', 'Reading your records');
      msgs.scrollTop = msgs.scrollHeight;
      setTimeout(() => {
        $('.bz-msg--typing', msgs)?.previousElementSibling?.remove();
        $('.bz-msg--typing', msgs)?.remove();
        msgs.insertAdjacentHTML('beforeend', answerEl(b, st, i));
        minis(msgs);
        wireDrafts();
        msgs.scrollTop = msgs.scrollHeight;
        sayOto(b.ask[i].draft ? 'yes' : 'rest', b.ask[i].draft ? 'Waiting for your yes' : 'Ready');
      }, calm ? 0 : 900);
    });
  }
  for (const btn of navBtns) btn.addEventListener('click', () => show(btn.dataset.screen));
  $('.bz__nav', app).addEventListener('keydown', (e) => {
    const i = SCREENS.indexOf(screen);
    const to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
    if (to === null) return;
    e.preventDefault();
    show(SCREENS[(to + SCREENS.length) % SCREENS.length], { focus: true });
  });

  // ---- switching business: the platform is taken down to its frame and built again in the new one's words ----
  function typeUrl(text) {
    const el = $('[data-url]', app);
    if (calm) { el.textContent = text; return; }
    let i = 0;
    clearInterval(el.timer);
    el.timer = setInterval(() => { i += 1; el.textContent = text.slice(0, i); if (i >= text.length) clearInterval(el.timer); }, 22);
  }
  function dress(b) {
    bzRoot.style.setProperty('--acc', b.acc);
    $('[data-mark]', app).innerHTML = `<svg viewBox="0 0 24 24">${b.mark}</svg>`;
    $('[data-name]', app).textContent = b.name;
    $('[data-tools]', app).innerHTML = `<span>Connected</span>${b.tools.map((t) => `<span class="bz__tool" title="${esc(TOOL[t])}">${ic(t)}</span>`).join('')}`;
    navBtns.forEach((btn, i) => { $('[data-l]', btn).textContent = b.nav[i]; });
    typeUrl(b.host);
  }
  function switchTo(i, { user = false } = {}) {
    if (i === cur && main.firstChild) return;
    if (busy) return;
    cur = i;
    pickBtns.forEach((p, j) => p.setAttribute('aria-selected', String(j === i)));
    if (user) stopTour();
    if (calm || !main.firstChild) { dress(BIZ[i]); show('today'); return; }
    busy = true;
    app.classList.add('is-building');
    sayOto('working', `Building ${BIZ[i].name}`);
    setTimeout(() => {
      dress(BIZ[i]);
      show('today');
      app.classList.remove('is-building');
      busy = false;
    }, 520);
  }
  pickBtns.forEach((p, i) => p.addEventListener('click', () => switchTo(i, { user: true })));
  pick.addEventListener('keydown', (e) => {
    const to = e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1 : null;
    if (to === null) return;
    e.preventDefault();
    const n = (to + BIZ.length) % BIZ.length;
    switchTo(n, { user: true });
    pickBtns[n].focus();
  });

  // ---- the tour: until the visitor touches it, the demo moves to the next business every 9 seconds ----
  let tour = 0, toured = false, paused = false;
  const TOUR_MS = 9000;
  function arm() {
    clearTimeout(tour);
    pickBtns.forEach((p) => p.classList.remove('is-timing'));
    if (toured || paused || calm) return;
    const p = pickBtns[cur];
    void p.offsetWidth;
    p.classList.add('is-timing');
    tour = setTimeout(() => { switchTo((cur + 1) % BIZ.length); setTimeout(arm, 600); }, TOUR_MS);
  }
  function stopTour() { toured = true; clearTimeout(tour); pickBtns.forEach((p) => p.classList.remove('is-timing')); }
  app.addEventListener('pointerdown', stopTour);
  app.addEventListener('keydown', stopTour);
  app.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { paused = true; arm(); } });
  app.addEventListener('pointerleave', () => { paused = false; arm(); });

  dress(BIZ[0]);
  show('today');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) arm(); else { clearTimeout(tour); pickBtns.forEach((p) => p.classList.remove('is-timing')); } }
    }, { threshold: 0.35 }).observe(bzRoot);
  }
}

// What build.mjs keeps of the parts marked <!-- addon:key --> in index.html: it reads this very line. Since 2026-12-14 the
// page sells custom builds, not a plan with add-ons; 'portal' keeps the client portal's parts of the example build in it.
// (The plan builder and its add-on scenes are archived with the page they belonged to: tag archive/saas-practice-2026-12-14.)
const ADDONS_ON_SALE = ['portal'];

// ---- the film: Ōto (data-watch="oto-dialog"; the short cut since 2026-12-14) ----
for (const filmDialog of $$('.film-dialog')) {
  const v = $('video', filmDialog);
  for (const b of $$('[data-watch]').filter((x) => (x.dataset.watch || 'film-dialog') === filmDialog.id)) b.addEventListener('click', () => {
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

// ---- the free-call form (a free demo until 2026-12-14; the same route, the same booking) ----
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
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NoTI//Call//EN', 'BEGIN:VEVENT', `UID:${t}-${Math.random().toString(36).slice(2)}@withnoti.com`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(t)}`, `DTEND:${stamp(t + minutes * 60000)}`,
      'SUMMARY:Free call with NōTI', ...(link ? [`URL:${link}`, `LOCATION:${link}`] : []), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const a = document.createElement('a');
    a.className = 'ea-done__cal'; a.textContent = 'Add it to your calendar'; a.download = 'noti-call.ics';
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    return a;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const value = (name) => (form.elements[name]?.value ?? '').trim();
    // what the request is for, as HQ's inbox shows it (the server's kind stays 'early-access', so the call still becomes a client in HQ)
    const plan = form.dataset.plan || 'Custom build: free call';
    if (picking && !chosen) { say('Pick a time, or choose "None of these work for me".'); return; }
    const answers = { request: 'Free call about a custom build' };
    if (picking && chosen) answers.times = `${longName.format(new Date(chosen))} (${zone || 'visitor\'s clock'})`;
    else if (value('times')) answers.times = value('times');
    if (value('timezone')) answers.timezone = value('timezone');
    if (value('pain')) answers.pain = value('pain');
    const data = {
      kind: 'early-access', contact: { name: value('name'), email: value('email'), company: value('business'), site: '' },
      answers, plan, consent: true, consent_text: ($('.check span', form)?.textContent ?? '').trim().replace(/\s+/g, ' '), hp: value('hp'),
      ...(picking && chosen ? { slot: chosen } : {}),
    };
    const text = ['Free call request', '', `Name: ${data.contact.name}`, `Business: ${data.contact.company}`, `Work email: ${data.contact.email}`,
      `When: ${answers.times || 'not said'}${answers.timezone ? ` (${answers.timezone})` : ''}`, `For: ${plan}`, ...(answers.pain ? [`What costs the most time: ${answers.pain}`] : []), '', `Agreed to: ${data.consent_text}`].join('\n');
    const byMail = () => { window.location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(`Free call: ${data.contact.company}`)}&body=${encodeURIComponent(text)}`; };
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
      return done(`Thank you${first ? `, ${first}` : ''}. Your call is requested.`, `${ref ? `Your reference is ${ref}. ` : ''}We email you within two working days with a time that suits you.`);
    }
    if (form.dataset.mode === 'mail') { byMail(); if (note) note.hidden = false; return; }
    if (note) note.hidden = false;
  });
}

// ---- connected (2026-12-14): the tools around the platform, one event at a time ----
// Without this script the marks read as a wall (the page's own order: the eight most used first). With it they stand on
// rings around the platform, each with a wire to it, and one event plays at a time while the section is on screen: the
// tool lights, a pulse runs in (or out, after your yes), Ōto's face follows, and the platform's log keeps the line. Every
// name, time and figure is example data. With less motion asked for, the rings and the first log stand still.
const hub = $('[data-hub]');
if (hub) {
  const wires = $('.hub__wires', hub), core = $('.hub__core', hub), log = $('.hub__log', hub);
  const tiles = $$('.hub__tools li', hub), hubOto = $('.hub-oto', hub), status = $('[data-hub="status"]', hub);
  const byTool = Object.fromEntries(tiles.map((li) => [li.dataset.tool, li]));
  const nameOf = (t) => byTool[t]?.textContent.trim() ?? t;
  // the tool, which way the work goes, whether it waited for a person's yes, Ōto's face after it, and the line the log keeps
  const EVENTS = [
    { t: 'gmail', dir: 'in', mood: 'reading', doing: 'Reading Gmail', line: 'New enquiry from Lena Hart. Added as a lead.' },
    { t: 'hubspot', dir: 'in', mood: 'reading', doing: 'Checking HubSpot', line: 'Lena’s company was already in HubSpot. Notes merged.' },
    { t: 'googlecalendar', dir: 'in', mood: 'pleased', doing: 'Booking the call', line: 'Lena booked a call: Thursday, 10:00.' },
    { t: 'zoom', dir: 'out', mood: 'working', doing: 'Adding the meeting link', line: 'Meeting link added to Thursday’s call.' },
    { t: 'gmail', dir: 'out', gate: true, mood: 'pleased', doing: 'Drafting the offer', line: 'Offer for Lena Hart sent from your Gmail.' },
    { t: 'stripe', dir: 'in', mood: 'pleased', doing: 'Reading Stripe', line: 'Deposit paid: $1,600. Invoice 0042 marked paid.' },
    { t: 'quickbooks', dir: 'out', mood: 'working', doing: 'Updating your books', line: 'Invoice 0042 recorded in QuickBooks.' },
    { t: 'googledrive', dir: 'out', mood: 'working', doing: 'Filing the agreement', line: 'Signed agreement saved to Lena’s folder.' },
    { t: 'whatsapp', dir: 'in', mood: 'listening', doing: 'Hearing your voice note', line: 'Your voice note: Lena’s kickoff moves to Monday. Updated.' },
    { t: 'instagram', dir: 'in', mood: 'alert', doing: 'A new lead', line: 'A lead from your Instagram ad, consent kept.' },
    { t: 'xero', dir: 'in', mood: 'thinking', doing: 'Planning your cash', line: 'A supplier bill in Xero, due Friday. Added to the cash plan.' },
    { t: 'notion', dir: 'out', mood: 'working', doing: 'Writing to Notion', line: 'Kickoff notes filed in Notion.' },
    { t: 'shopify', dir: 'in', mood: 'reading', doing: 'Reading Shopify', line: 'Order #1046 paid. Client record updated.' },
    { t: 'calendly', dir: 'in', mood: 'pleased', doing: 'Reading Calendly', line: 'Kai booked a discovery call through Calendly.' },
  ].filter((e) => byTool[e.t]);
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  let paths = [], cx = 0, cy = 0;

  // two rings on a wide screen (the eight most used close in), one on a narrow one; the wires bend a little on their way in
  // n angles that lie at equal distances along an ellipse, starting at its top
  function evenly(rx, ry, n) {
    const steps = 720, len = [0];
    let prev = [0, -ry];
    for (let j = 1; j <= steps; j++) {
      const a = (j / steps) * Math.PI * 2 - Math.PI / 2, q = [Math.cos(a) * rx, Math.sin(a) * ry];
      len.push(len[j - 1] + Math.hypot(q[0] - prev[0], q[1] - prev[1]));
      prev = q;
    }
    const out = [];
    for (let i = 0, j = 0; i < n; i++) {
      const want = (i / n) * len[steps];
      while (j < steps && len[j + 1] < want) j++;
      out.push((j / steps) * Math.PI * 2 - Math.PI / 2);
    }
    return out;
  }
  // The rings are measured from the platform card, so no mark ever sits on it, and the stage takes the height they need.
  function layout() {
    const W = hub.clientWidth, narrow = W < 720;
    if (!W) return;
    hub.classList.toggle('is-narrow', narrow);
    const cw = core.offsetWidth, ch = core.offsetHeight;
    let H, rings;
    if (narrow) {
      H = Math.max(Math.round(W * 1.6), ch + 2 * 96);
      rings = [[tiles.length, 0.43 * W, H / 2 - 26, 0]];
    } else {
      const ry1 = ch / 2 + 64, rx1 = Math.max(0.3 * W, cw / 2 + 76), ry2 = ry1 + 94, rx2 = Math.max(0.465 * W, rx1 + 96);
      H = Math.round(2 * (ry2 + 36));
      rings = [[8, rx1, ry1, Math.PI / 8], [tiles.length - 8, rx2, ry2, 0]];
    }
    hub.style.height = `${H}px`;
    cx = W / 2; cy = H / 2;
    let k = 0;
    const pts = [];
    for (const [n, rx, ry, turn] of rings) {
      const at = narrow ? evenly(rx, ry, n) : null;   // a tall ring spaced by angle bunches its marks at the top and bottom
      for (let i = 0; i < n && k < tiles.length; i++, k++) {
        const a = at ? at[i] : (i / n) * Math.PI * 2 - Math.PI / 2 + turn;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        pts.push([x, y]);
        tiles[k].style.setProperty('--x', `${((x / W) * 100).toFixed(2)}%`);
        tiles[k].style.setProperty('--y', `${((y / H) * 100).toFixed(2)}%`);
        tiles[k].style.setProperty('--d', `${(k * 0.37) % 4}s`);
      }
    }
    wires.setAttribute('viewBox', `0 0 ${W} ${H}`);
    wires.replaceChildren();
    paths = pts.map(([x, y]) => {
      const mx = (x + cx) / 2 + (y - cy) * 0.14, my = (y + cy) / 2 - (x - cx) * 0.14;
      const p = document.createElementNS(OTO_NS, 'path');
      p.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}`);
      wires.append(p);
      return p;
    });
  }
  hub.classList.add('is-ready');
  layout();
  new ResizeObserver(() => layout()).observe(hub);

  // a pulse along one wire: in, from the tool to the platform; out, from the platform to the tool
  let frame = 0;
  const pulse = (i, dir, ms = 760) => new Promise((done) => {
    const p = paths[i];
    if (!p) return done();
    const L = p.getTotalLength(), dot = document.createElementNS(OTO_NS, 'circle');
    dot.setAttribute('r', '3.4'); dot.setAttribute('class', `hub__pulse${dir === 'out' ? ' is-out' : ''}`);
    wires.append(dot); p.classList.add('is-lit');
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), at = p.getPointAtLength((dir === 'in' ? ease(k) : 1 - ease(k)) * L);
      dot.setAttribute('cx', at.x.toFixed(1)); dot.setAttribute('cy', at.y.toFixed(1));
      if (k < 1) frame = requestAnimationFrame(step);
      else { dot.remove(); setTimeout(() => p.classList.remove('is-lit'), 420); done(); }
    };
    frame = requestAnimationFrame(step);
  });

  let minutes = 10 * 60 + 2, n = 0, live = false, busy = false, timer = 0;
  const clock = () => { minutes += 3 + (n % 3); return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`; };
  const wait = (ms) => new Promise((r) => { timer = setTimeout(r, ms); });
  function keep(ev) {
    const li = document.createElement('li'), mark = document.createElementNS(OTO_NS, 'svg'), use = document.createElementNS(OTO_NS, 'use');
    mark.setAttribute('class', 'ic'); mark.setAttribute('viewBox', '0 0 24 24'); mark.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#ic-${ev.t}`); mark.append(use);
    const p = document.createElement('p'), b = document.createElement('b'), span = document.createElement('span'), time = document.createElement('time');
    b.textContent = nameOf(ev.t); span.textContent = ev.line; time.textContent = clock();
    p.append(b, span);
    if (ev.gate) { const em = document.createElement('em'), dot = document.createElement('i'); em.className = 'hub__yes'; dot.className = 'gate-dot'; em.append(dot, 'After your yes'); p.append(em); }
    li.className = 'is-new'; li.append(mark, p, time);
    log.prepend(li);
    while (log.children.length > 3) log.lastElementChild.remove();
    requestAnimationFrame(() => requestAnimationFrame(() => li.classList.remove('is-new')));
  }
  async function fire() {
    const ev = EVENTS[n % EVENTS.length]; n += 1;
    const tile = byTool[ev.t], i = tiles.indexOf(tile);
    tile.classList.add('is-lit');
    otoMood(hubOto, ev.dir === 'in' ? 'reading' : 'working'); status.textContent = ev.doing;
    if (ev.gate) {
      otoGear(hubOto, 'pen'); await wait(700); if (!live) return;
      core.classList.add('is-gate'); otoGear(hubOto, ''); otoMood(hubOto, 'yes'); status.textContent = 'Waiting for your yes';
      await wait(1300); if (!live) return;
      core.classList.remove('is-gate'); status.textContent = 'Approved by you. Sending';
    }
    await pulse(i, ev.dir);
    keep(ev); otoMood(hubOto, ev.mood);
    await wait(650);
    tile.classList.remove('is-lit');
  }
  async function run() {
    if (busy) return;
    busy = true;
    while (live) { await fire(); if (live) await wait(900); }
    busy = false;
  }
  function stop() { live = false; clearTimeout(timer); cancelAnimationFrame(frame); core.classList.remove('is-gate'); for (const t of tiles) t.classList.remove('is-lit'); for (const p of paths) p.classList.remove('is-lit'); $$('.hub__pulse', wires).forEach((d) => d.remove()); otoMood(hubOto, 'rest'); busy = false; }
  if (!calm) {
    let seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !document.hidden) { if (!live) { live = true; run(); } } else stop(); }, { threshold: 0.25 }).observe(hub);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (seen && !live) { live = true; run(); } });
  }
}

// ---- Ōto's day (2026-12-14): his face follows the moment in the middle of the screen (or under the pointer) ----
const day = $('[data-day]');
if (day) {
  const items = $$('.day__item', day), dayOto = $('.day-oto', day), doing = $('[data-day="doing"]', day);
  const show = (li) => {
    if (!li || li.classList.contains('is-on')) return;
    for (const x of items) x.classList.toggle('is-on', x === li);
    otoMood(dayOto, li.dataset.mood); otoGear(dayOto, li.dataset.gear || '');
    doing.textContent = li.dataset.doing;
    day.classList.toggle('is-gate', li.classList.contains('is-gate'));
  };
  day.classList.add('is-live');
  show(items[0]);
  const dayIo = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) show(e.target); }, { rootMargin: '-46% 0px -46% 0px' });
  for (const li of items) dayIo.observe(li);
  for (const li of items) li.addEventListener('pointerenter', () => show(li));
}

// ---- how it works: the line runs through the four steps once they are on screen ----
const steps = $('.steps');
if (steps) {
  if (calm) steps.classList.add('is-in');
  else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { steps.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.35 }).observe(steps);
}

// ---- what we build (2026-12-14, evening): each part plays while it is on screen, and the cash line reads under the pointer ----
const parts = $$('.mods .pt');
if (parts.length) {
  if (calm || !('IntersectionObserver' in window)) parts.forEach((pt) => pt.classList.add('is-in'));
  else {
    parts.forEach((pt) => pt.classList.add('is-pre'));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        e.target.classList.toggle('is-run', e.isIntersecting);
        if (e.isIntersecting) e.target.classList.add('is-in');
      }
    }, { threshold: 0.35 });
    parts.forEach((pt) => io.observe(pt));
  }
  // the chart's 13 points: x every 50 of 600, y of 160 (as drawn in the page); cash by week, read from the same line
  const money = $('.pt-money');
  if (money) {
    const ys = [128, 120, 124, 108, 112, 96, 100, 82, 86, 66, 70, 52, 44];
    const tip = $('.pt-money__tip', money), chart = $('.pt-money__chart', money);
    const cash = (y) => Math.round((48200 * (160 - y)) / (160 - 44) / 100) * 100;
    money.addEventListener('pointermove', (e) => {
      const r = chart.getBoundingClientRect(), m = money.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const w = Math.round(f * 12);
      const x = r.left - m.left + (w / 12) * r.width;
      const y = r.top - m.top + (ys[w] / 160) * r.height;
      money.style.setProperty('--dx', `${x}px`);
      money.style.setProperty('--dy', `${y}px`);
      tip.textContent = w === 0 ? `Today: $${cash(ys[0]).toLocaleString('en-US')}` : `Week ${w}: $${cash(ys[w]).toLocaleString('en-US')}`;
      money.classList.add('is-hover');
    });
    money.addEventListener('pointerleave', () => money.classList.remove('is-hover'));
  }
}
