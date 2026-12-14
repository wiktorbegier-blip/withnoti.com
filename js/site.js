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

// ---- the live preview: four screens of the app, in its own look and motion (rebuilt 2026-12-06; a mentor's, 2026-12-11) ----
// One student goes the whole way: Today says what waits; the sales floor holds the sale; the enrolment agreement is approved
// with the Seal (press and hold) and goes out; the student accepts it on his own page. Each screen follows what happened on
// the others. Every name and figure is invented.
const sheet = $('.sheet');
if (sheet) {
  const tabs = $$('[role="tab"]', sheet);
  const panes = $$('.pane', sheet);
  const light = $('.nav-light', sheet);
  const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  let state = 'draft';
  let chosen = 'b';
  // two ways to pay for the same programme: [name, total, payments]; the first payment is due on signing
  const OPTS = { a: ['Paid in full', 4500, 1], b: ['Three instalments', 4800, 3] };
  const firstPay = (o) => Math.round(OPTS[o][1] / OPTS[o][2]);

  function placeLight() {
    const on = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (!on || !light) return;
    light.style.setProperty('--x', `${on.offsetLeft}px`);
    light.style.setProperty('--y', `${on.offsetTop}px`);
    light.style.setProperty('--w', `${on.offsetWidth}px`);
    light.style.setProperty('--h', `${on.offsetHeight}px`);
  }
  function figures(root) { $$('[data-fig]', root).forEach((el, i) => countUp(el, Number(el.dataset.fig), { delay: i * 70 })); }

  function show(name, { focus = false } = {}) {
    for (const t of tabs) { const on = t.dataset.pane === name; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus({ preventScroll: true }); }
    for (const p of panes) p.hidden = p.dataset.pane !== name;
    const pane = panes.find((p) => p.dataset.pane === name);
    // shown again, a screen plays again: its parts rise in turn and its figures count up
    if (pane) { pane.hidden = true; void pane.offsetWidth; pane.hidden = false; }
    sheet.dataset.on = name;
    placeLight();
    if (pane) figures(pane);
    if (name === 'today') speak();
    if (name === 'pipeline') $$('.col-b > .deal', sheet).forEach((d, i) => d.style.setProperty('--i', String(i % 6)));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.pane));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show(tabs[(i + step + tabs.length) % tabs.length].dataset.pane, { focus: true });
    });
  });
  // a button inside a screen opens another, and brings the preview into view if it was scrolled past
  sheet.addEventListener('click', (e) => {
    const go = e.target instanceof Element ? e.target.closest('[data-go]') : null;
    if (!go) return;
    show(go.dataset.go, { focus: true });
    if (sheet.getBoundingClientRect().top < 0) sheet.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  });
  window.addEventListener('resize', placeLight);
  if (document.fonts) document.fonts.ready.then(placeLight);

  // ---- what each screen shows in each state: before the yes, sent, and signed ----
  function story() {
    const pick = OPTS[chosen][1];
    if (state === 'draft') return { brief: 'One thing waits for your yes. $14,400 is with students to sign. 2 new leads are with your closers. $14,400 was signed in the last 30 days.', oto: 'yes',
      path: [[33600, 6, 'deal'], [4800, 1, 'draft'], [4800, 1, 'agreement'], [14400, 2, 'agreement'], [14400, 2, 'agreement']] };
    if (state === 'sent') return { brief: 'Nothing waits for your yes. $19,200 is with students to sign. 2 new leads are with your closers. $14,400 was signed in the last 30 days.', oto: 'rest',
      path: [[33600, 6, 'deal'], [0, 0, 'draft'], [4800, 1, 'agreement'], [19200, 3, 'agreement'], [14400, 2, 'agreement']] };
    return { brief: `Nothing waits for your yes. Sam Ortiz signed ${usd(pick)} and paid ${usd(firstPay(chosen))}. His enrolment has started.`, oto: 'done',
      path: [[28800, 5, 'deal'], [0, 0, 'draft'], [4800, 1, 'agreement'], [14400, 2, 'agreement'], [14400 + pick, 3, 'agreement']] };
  }
  function speak() {
    const s = story();
    const line = $('[data-says]', sheet);
    if (line) says(line, s.brief);
  }

  // the pipeline: each column's count, sum and share follow its cards
  const cols = $$('.col', sheet);
  const home = new Map($$('.deal', sheet).map((d) => [d, d.parentElement]));
  function sums({ animate = false } = {}) {
    const vals = cols.map((c) => $$('.deal', c).reduce((t, d) => t + Number(d.dataset.v), 0));
    const all = vals.reduce((t, v) => t + v, 0) || 1;
    cols.forEach((c, i) => {
      $('.count', c).textContent = String($$('.deal', c).length);
      const sum = $('.sum', c);
      let fig = $('[data-fig]', sum);
      if (!fig) { sum.replaceChildren(Object.assign(document.createElement('span'), { className: 'cur', textContent: '$' })); fig = document.createElement('span'); sum.append(fig); }
      const before = Number(fig.dataset.fig || 0);
      fig.dataset.fig = String(vals[i]);
      if (animate) countUp(fig, vals[i], { from: before, ms: 600 }); else fig.textContent = vals[i].toLocaleString('en-US');
      $('.share i', c).style.setProperty('--w', `${Math.round((vals[i] / all) * 100)}%`);
    });
    const open = cols.filter((c) => !c.classList.contains('k-won'));
    const n = open.reduce((t, c) => t + $$('.deal', c).length, 0);
    const worth = open.reduce((t, c) => t + $$('.deal', c).reduce((s, d) => s + Number(d.dataset.v), 0), 0);
    const lineEl = $('[data-open-line]', sheet);
    if (lineEl) lineEl.textContent = `${plural(n, 'open deal')} worth ${usd(worth)}.`;
    const badge = $('[data-open]', sheet);
    if (badge) badge.textContent = String(n);
  }
  const colOf = (key) => cols.find((c) => c.dataset.stage === key);
  function land(card, col) {
    $('.col-b', col).append(card);
    card.classList.remove('is-landed'); void card.offsetWidth; card.classList.add('is-landed');
    sums({ animate: true });
  }
  const sam = $('[data-deal="sam"]', sheet);
  function samAs(status) {
    if (!sam) return;
    setThread($('.thread', sam), status);
    const next = $('.deal-next', sam);
    const [text, cls, col] = { draft: ['Agreement waiting for your yes', 'is-gate', 'call'], sent: ['With the student · just now', '', 'sent'], accepted: ['Signed and enrolled · first payment in', 'is-signed', 'won'] }[status];
    next.textContent = text;
    next.className = `deal-next${cls ? ` ${cls}` : ''}`;
    // the deal is worth the largest option until he signs one
    const v = status === 'accepted' ? OPTS[chosen][1] : OPTS.b[1];
    const changed = Number(sam.dataset.v) !== v;
    sam.dataset.v = String(v);
    $('.fig', sam).textContent = `$${v.toLocaleString('en-US')}`;
    if (sam.parentElement !== $('.col-b', colOf(col))) land(sam, colOf(col));
    else if (changed) sums();
  }

  // ---- the state of the story, drawn on every screen at once ----
  function render() {
    sheet.dataset.state = state;
    sheet.dataset.opt = chosen;
    const s = story();
    $$('.oto.dock-oto, .oto.brief-oto', sheet).forEach((o) => otoState(o, s.oto));
    $$('.station', sheet).forEach((st, i) => {
      const [fig, n, unit] = s.path[i];
      const f = $('[data-fig]', st);
      const was = Number(f.dataset.fig);
      f.dataset.fig = String(fig);
      if (!$('.pane--today', sheet).hidden) countUp(f, fig, { from: was, ms: 700 }); else f.textContent = fig.toLocaleString('en-US');
      $('small', st).textContent = plural(n, unit);
      if (i === 1) { st.classList.toggle('is-gate', n > 0); st.classList.toggle('is-zero', n === 0); }
    });
    const steps = ['draft', 'approved', 'sent', 'accepted'];
    const at = { draft: 0, sent: 2, signed: 3 }[state];
    $$('.vthread li', sheet).forEach((li) => {
      const i = steps.indexOf(li.dataset.step);
      li.className = i < at ? 'is-done' : i === at ? `is-now${state === 'draft' ? ' k-draft' : state === 'signed' ? ' k-accepted' : ''}` : '';
    });
    samAs({ draft: 'draft', sent: 'sent', signed: 'accepted' }[state]);
    $$('[data-opt-name]', sheet).forEach((el) => { el.textContent = OPTS[chosen][0]; });
    $$('[data-opt-total]', sheet).forEach((el) => { el.textContent = OPTS[chosen][1].toLocaleString('en-US'); });
    $$('[data-deposit]', sheet).forEach((el) => { el.textContent = firstPay(chosen).toLocaleString('en-US'); });
    $$('.doc-opt', sheet).forEach((o) => {
      const on = o.dataset.opt === chosen;
      o.classList.toggle('is-chosen', on);
      const b = $('.choose', o);
      if (b) { b.classList.toggle('is-on', on); b.textContent = on ? 'Chosen' : 'Choose this option'; }
    });
    // the "Accepted" stamp sits on the option he chose
    const stamp = $('.doc .stamp', sheet);
    const chosenCard = $(`.doc-opt[data-opt="${chosen}"]`, sheet);
    if (stamp && chosenCard && stamp.parentElement !== chosenCard) chosenCard.append(stamp);
    if (!$('.pane--today', sheet).hidden) speak();
  }

  const toastEl = $('.sheet-toast', sheet);
  let toastTimer = 0;
  function toast(text) {
    if (!toastEl) return;
    $('[data-toast]', toastEl).textContent = text;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 3200);
  }
  function celebrate(el) {
    if (!el || calm) return;
    const sweep = document.createElement('span');
    sweep.className = 'a-sweep';
    el.append(sweep);
    setTimeout(() => sweep.remove(), 2600);
  }

  // ---- the Seal: the yes is given by holding, so it is never a slip (as js/core.js seal() in the app) ----
  const seal = $('[data-seal]', sheet);
  let sealed = false;
  if (seal) {
    const HOLD = 850;
    let t0 = 0, raf = 0;
    const set = (p) => seal.style.setProperty('--p', p.toFixed(3));
    const reset = () => { cancelAnimationFrame(raf); seal.classList.remove('is-holding'); if (!sealed) set(0); };
    const finish = () => {
      sealed = true;
      seal.classList.remove('is-holding'); seal.classList.add('is-sealed'); set(1);
      setTimeout(() => { state = 'sent'; render(); toast('Sent to Sam Ortiz'); }, calm ? 0 : 950);
    };
    const tick = (now) => { if (sealed) return; const p = Math.min(1, (now - t0) / HOLD); set(p); if (p >= 1) finish(); else raf = requestAnimationFrame(tick); };
    const start = () => { if (sealed || seal.classList.contains('is-holding')) return; t0 = performance.now(); seal.classList.add('is-holding'); raf = requestAnimationFrame(tick); };
    seal.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; e.preventDefault(); seal.setPointerCapture?.(e.pointerId); start(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) seal.addEventListener(ev, reset);
    seal.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start(); } });
    seal.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reset(); } });
    seal.addEventListener('contextmenu', (e) => e.preventDefault());
    seal.addEventListener('click', (e) => {
      e.preventDefault();
      if (sealed || seal.classList.contains('is-holding')) return;
      // a click with no pointer behind it (a screen reader, voice control, switch access) cannot hold: it approves at once
      if (e.detail === 0) { finish(); return; }
      seal.classList.remove('is-nudge'); void seal.offsetWidth; seal.classList.add('is-nudge');
      setTimeout(() => seal.classList.remove('is-nudge'), 500);
    });
  }

  // ---- the student's page: he chooses how to pay, ticks the sentence, accepts ----
  for (const b of $$('.doc .choose', sheet)) b.addEventListener('click', () => { chosen = b.closest('.doc-opt').dataset.opt; render(); });
  const agree = $('[data-agree]', sheet), err = $('[data-err]', sheet);
  if (agree) agree.addEventListener('change', () => { if (agree.checked && err) err.hidden = true; });
  const accept = $('[data-accept]', sheet);
  if (accept) accept.addEventListener('click', () => {
    if (!agree.checked) { err.hidden = true; void err.offsetWidth; err.hidden = false; return; }
    state = 'signed'; render();
    celebrate($('.doc-done', sheet));
  });

  // ---- the pipeline's cards move: drag one to another stage, or use the arrow keys on it ----
  let dragged = null;
  for (const d of $$('.deal', sheet)) {
    d.addEventListener('dragstart', (e) => { dragged = d; d.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', d.dataset.deal); });
    d.addEventListener('dragend', () => { d.classList.remove('is-drag'); dragged = null; cols.forEach((c) => c.classList.remove('is-over')); });
    d.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { const i = cols.indexOf(d.closest('.col')); const to = cols[i + step]; if (to) { e.preventDefault(); land(d, to); d.focus(); } return; }
      if (e.key === 'Enter' && d === sam) show('proposal', { focus: true });
    });
  }
  if (sam) sam.addEventListener('click', () => show('proposal', { focus: true }));
  for (const c of cols) {
    c.addEventListener('dragover', (e) => { if (!dragged) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; c.classList.add('is-over'); });
    c.addEventListener('dragleave', (e) => { if (!c.contains(e.relatedTarget)) c.classList.remove('is-over'); });
    c.addEventListener('drop', (e) => { e.preventDefault(); c.classList.remove('is-over'); if (dragged && dragged.closest('.col') !== c) land(dragged, c); });
  }

  // ---- start again: the story and the cards go back to where they began ----
  for (const r of $$('[data-reset]', sheet)) r.addEventListener('click', () => {
    state = 'draft'; chosen = 'b'; sealed = false;
    if (seal) { seal.classList.remove('is-sealed', 'is-holding'); seal.style.setProperty('--p', '0'); }
    if (agree) agree.checked = false;
    if (err) err.hidden = true;
    for (const [d, parent] of home) if (d.parentElement !== parent) parent.append(d);
    render(); sums();
    show('today', { focus: true });
  });

  sums();
  render();
  show('today');
  // the first time the preview comes into view, its screen plays from the start
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      show(sheet.dataset.on || 'today');
    }, { threshold: 0.3 });
    seen.observe(sheet);
  }
}

// ---- the rest, by name (2026-12-13): the tools a mentor with five closers pays for today fold into one app ----
// Wiktor's task "website emphasise one app replacing a lot". The cards start apart (a tool, a login and a bill for every
// job), then fold into NōTI Practice while the counts fall: logins and bills to one, hand-offs to none, the month's bill
// to NōTI's. The page holds the folded state, so without the script, or for a person who asked for less motion, it reads
// as the end of the story. The figures follow the configurator's billing switch: restPrices is called from its update()
// with NōTI's price for Practice and every add-on on sale, computed there by the founders' rules (ten months for a year,
// 10% off three or more add-ons), and with the configurator's own comparison total as a check.
let restPrices = null, restKeys = [];
const restStack = $('.rest__stack');
if (restStack) {
  const tally = $('.rest__tally');
  const rows = $$('.rest__row', restStack);
  const figs = rows.map((r) => $('.rest__fig s', r));
  const one = (k) => $(`[data-rest="${k}"]`);
  const all = (k) => $$(`[data-rest="${k}"]`);
  const again = $('.rest__again', restStack);
  const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
  const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  const n = rows.length;
  const addonNames = [...new Set(rows.map((r) => r.dataset.addonName).filter(Boolean))];
  restKeys = [...new Set(rows.map((r) => r.dataset.addonKey).filter(Boolean))];
  const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
  rows.forEach((r, i) => r.style.setProperty('--i', i));
  restStack.style.setProperty('--n', n);
  const counts = [[one('logins'), 1, 'Login', 'Logins'], [one('bills'), 1, 'Bill', 'Bills'], [one('hands'), 0, 'Hand-off between tools', 'Hand-offs between tools']];
  const fig = { tools: 0, noti: 0 };
  let phase = 'one';
  const kOf = (el) => el.closest('.rest__count').querySelector('.rest__k');
  function words() {
    for (const el of all('tools-n')) el.textContent = n;
    for (const el of all('hand-n')) el.textContent = n - 1;
    one('tools-word').textContent = WORDS[n] ?? n;
    one('with').textContent = addonNames.length ? `with ${list(addonNames)}` : '';
    const src = one('src-addons');
    if (src && !addonNames.length) src.textContent = '';
  }
  function draw() { // the figures as the current phase shows them
    const apart = phase === 'apart';
    counts.forEach(([el, after, single, plural], i) => {
      const v = apart ? (i === 2 ? n - 1 : n) : after;
      el.textContent = v; kOf(el).textContent = v === 1 ? single : plural;
    });
    one('tools').textContent = fig.tools.toLocaleString('en-US');
    one('noti').textContent = fig.noti.toLocaleString('en-US');
  }
  restPrices = ({ yearly, noti, notiYear, core, check }) => {
    const bill = yearly ? 'year' : 'month';
    let tools = 0;
    for (const s of figs) { const v = Number(s.dataset[bill]); tools += v; s.textContent = usd(v); }
    if (check !== undefined && check !== tools) console.warn(`The rest, by name: its tools add up to ${tools}, the configurator's comparison to ${check}.`);
    fig.tools = tools; fig.noti = noti;
    one('per').textContent = yearly ? 'a month, billed yearly' : 'a month';
    one('foot').textContent = yearly ? 'List prices a month, billed yearly.' : 'List prices a month, billed monthly.';
    // the month's saving as shown; the year's from the year's totals (NōTI's year is ten months when paid yearly)
    one('keep').textContent = `${usd(tools - noti)} a month`;
    one('keep-year').textContent = `${usd(tools * 12 - notiYear)} a year`;
    const split = one('split');
    if (split) split.textContent = addonNames.length ? `${usd(core)} for Practice, ${usd(noti - core)} for the ${addonNames.length === 1 ? 'add-on' : `${WORDS[addonNames.length].toLowerCase()} add-ons`}${addonNames.length >= 3 ? ' (10% off)' : ''}` : (split.dataset.none ?? '');
    draw();
  };
  words();
  // "Build this plan" takes the plan the section priced into the configurator: the visitor's click ticks those add-ons
  // (nothing is ticked before it), so the configurator's total is the one they just read.
  $('[data-rest-plan]')?.addEventListener('click', () => {
    for (const key of restKeys) {
      const b = $(`.config input[type="checkbox"][data-key="${key}"]`);
      if (b && !b.checked) { b.checked = true; b.dispatchEvent(new Event('change')); }
    }
  });

  if (!calm && 'IntersectionObserver' in window) {
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const setPhase = (p) => { phase = p; restStack.dataset.state = p; tally.dataset.state = p; };
    function fold() {
      setPhase('one');
      counts.forEach(([el, after, single, plural], i) => {
        const from = i === 2 ? n - 1 : n;
        countUp(el, after, { from, ms: 700, delay: 380 + i * 120 });
        later(() => { kOf(el).textContent = after === 1 ? single : plural; }, 700 + i * 120);
      });
      countUp(one('noti'), fig.noti, { from: fig.tools, ms: 1300, delay: 560 });
      later(() => { restStack.classList.add('is-lit'); if (again) again.hidden = false; }, 1500);
    }
    function play({ first = false } = {}) {
      timers.splice(0).forEach(clearTimeout);
      restStack.classList.remove('is-lit');
      setPhase('apart');
      draw();
      if (first) {
        for (const [el, , , plural] of counts) kOf(el).textContent = plural;
        counts.forEach(([el], i) => countUp(el, i === 2 ? n - 1 : n, { from: 0, ms: 700, delay: i * 120 }));
        countUp(one('tools'), fig.tools, { from: 0, ms: 1000 });
      }
      later(fold, first ? 1900 : 1700);
    }
    // apart until it is seen, then it plays once; "Play it again" replays it
    setPhase('apart');
    draw();
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      play({ first: true });
    }, { threshold: 0.45 });
    seen.observe(restStack);
    again?.addEventListener('click', () => { again.hidden = true; play(); });
  }
}

// ---- the configurator ----
// What is on sale. Founders, 2026-12-11: only NōTI Practice is ready to sell, at one price with the core inside it, and a
// monthly add-on goes on the site only once it passes the readiness rule (docs/16: its parity list, an independent review,
// merged). Booking and Payments passed on 2026-12-11 (noti-platform wave 6, merged). Client Portal ($149, replacing Moxo and
// Frame.io; its card is the old Client flows block, renamed to the platform's own site key 'portal': noti-platform's
// SITE_ADDONS maps portal to addon.client_portal, and an older link's flows to the same through the add-on that takes it
// in) is proposed on the branch preview/client-portal of 2026-12-12,
// after a demo walk of noti-platform at 84b4bc8 found its parity rows working apart from what waits on a go-live key
// (portal-review/demo-check.md); a founder's yes puts it on sale. Profit is never on this site.
// ON_SALE lists the editions the configurator offers: with one, it opens as that edition and shows no trade picker; with
// more, the picker comes back and builds itself from this list. ADDONS_ON_SALE lists the add-on keys whose cards, preview
// widgets, scenes and the bundle return: build.mjs reads this very line and leaves every other add-on's marked markup
// (<!-- addon:key --> ... <!-- /addon:key -->) out of the built page, and the "Add what you need" step with it while the
// list is empty. A key here needs its card in index.html, which is still there, marked.
const ON_SALE = ['consulting'];
// Booking and Payments are in NōTI Practice since 2026-12-14 (Wiktor: "yes to all four, go ahead"; docs/08), so they are
// no longer add-ons: their parts of the page are Practice's own and unmarked.
const ADDONS_ON_SALE = ['portal'];
// Four steps on the left (trade, core, add-ons, one-off set-up), the app on the right that changes as the visitor
// chooses, and a bar with the total, the plan line by line and the ask, riding at the bottom of the screen while the
// configurator is on it (redesign of 2026-12-04, research/configurator-ux-2026-12-04/). Each add-on card carries a
// small copy of the widget it adds; on a wide screen the widget flies from the card into the app.
// The price list is in the page (data-price on each add-on, data-once on one-off work, data-instead-year and
// data-instead-month on what the same job costs bought from a known tool for 5 closers, at each billing; data-instead-note
// for a tool named but not counted, as Moxo, which publishes no price). Two rules live here, both a founders' decision:
// three or more add-ons take BUNDLE_OFF off the add-ons, and a year paid up front costs YEAR_MONTHS months.
// Ōto Pro (2026-12-14) is a radio with a price: it counts as a monthly add-on; Ōto Help, its pair, has no key and no price.
const boxes = $$('.config input[data-key]:is([type="checkbox"], [type="radio"])');
if (boxes.length) {
  // The edition's own price a month, core included: the page carries it (data-list-price, which build.mjs also reads for
  // llms.txt and the search engines' data). NōTI Practice $499 (Wiktor, 2026-12-11, replacing the core's $399).
  const CORE = Number($('[data-list-price]')?.dataset.listPrice) || 499, BUNDLE_AT = 3, BUNDLE_OFF = 0.10, YEAR_MONTHS = 10;
  // Picking a trade offers its set of add-ons as one click; it does not switch them on by itself. Wiktor asked on 2026-12-03
  // for the switch-on; both research strands of 2026-12-04 (research/configurator-ux-2026-12-04/) found that a pre-loaded
  // paid choice lowers buying from visitors not yet committed, while a set the buyer picks leads to richer plans.
  // true brings his first version back.
  const AUTO_ON = false;
  // What NōTI Practice replaces for a mentor with 5 closers, at the same billing as the price beside it, read on the vendors'
  // pricing pages on 2026-12-11 (research/saas-addons-2026-12-11/): Close Growth for 5 users ($99 a user yearly, $109
  // monthly), Typeform Plus ($56 yearly, $79 monthly) and PandaDoc Starter, one seat ($19 yearly, $35 monthly). Only tools
  // whose job NōTI does: no dialler (NōTI does not dial or record calls), no accounting, no course host (since 2026-12-14 Calendly and SamCart too: Booking and Payments are in Practice).
  // The page lists the same three with both figures (data-year, data-month on .core__tools s).
  // Since 2026-12-14 Practice includes Booking and Payments, so Calendly Teams for 5 seats ($80 yearly, $100 monthly) and
  // SamCart Pro ($149 yearly, $199 monthly) are counted here too: $799 and $958.
  const CORE_INSTEAD = { year: 799, month: 958 };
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
  const coreCount = $$('.step--core .feat, .step--core .feats__group li').length;
  const insteadSum = $('#instead-sum'), insteadNow = $('#instead-now'), insteadTools = $$('.core__tools s[data-year], .add__rep s[data-year]');
  const set = $('#ed-set'), setBtn = $('#set-btn'), setName = $('#set-name'), setItems = $('#set-items'), setPrice = $('#set-price');
  const setWas = $('#set-was'), setSave = $('#set-save'), setFor = $('#set-for');
  const usd = (v) => `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  const box = (key) => boxes.find((b) => b.dataset.key === key);
  const monthlyBoxes = boxes.filter((b) => Number(b.dataset.price) > 0 && !('once' in b.dataset) && !('quoted' in b.dataset));
  // Ōto: Help is included and chosen until the visitor picks Pro (Wiktor, 2026-12-14); one of the two is always chosen.
  const otoHelp = $('.config input[name="oto"][value="help"]'), otoPro = box('otopro');
  const otoProPrice = $('#oto-pro-price');

  // Each kind of business is an edition: the whole platform shaped for one trade, with its own words, records and
  // numbers on Today (docs/19, Wiktor's direction of 2026-12-04). Named in the buyer's own word (docs/16). The add-ons
  // it suggests are only a start: every add-on stays on the list, and the visitor can switch any of them on or off.
  const INDUSTRIES = {
    agency: { edition: 'NōTI Studio', name: 'agencies and studios', who: 'Your agency', example: 'Ridgeway Studio', slug: 'youragency', addons: ['co', 'portal', 'forecast'], // Forecast instead of Films: Wiktor, 2026-12-04 about 21:17 UTC (docs/08)
      made: 'jobs with their rounds counted, retainers month by month, and rights released when the final invoice is paid.',
      nav: ['Today', 'Pipeline', 'Proposals', 'Jobs', 'Clients', 'Money', 'Reports'],
      w: [['Over scope, unbilled', '$2,850', 'Extra rounds on 3 jobs'], ['Margin by client', '$94/h', 'Target $110/h'], ['Owed', '$12,400', '$3,100 overdue']] },
    consulting: { edition: 'NōTI Practice', name: 'online mentors and coaches with a sales team', who: 'Your programme', example: 'Summit Mentoring', slug: 'yourprogramme', addons: [],
      made: 'a sales floor that hands each lead to one closer at a time, enrolments from the first payment to the onboarding call, and renewals before a programme ends.',
      nav: ['Today', 'Applications', 'Sales floor', 'Students', 'Programmes', 'Money', 'Reports'],
      w: [['Speed to lead', '1:40', '92% within 5 minutes'], ['Cash collected', '$38,400', 'This month'], ['Not onboarded', '3', 'Paid, a step missing']] },
    trades: { edition: 'NōTI Field', name: 'trades and home services', who: 'Your company', example: 'Ridgeway Builders', slug: 'yourcompany', addons: ['co', 'cap', 'lead', 'reviews'],
      made: 'jobs at each site, payments by stage, and a job sheet on the phone that works without signal.',
      nav: ['Today', 'Enquiries', 'Quotes', 'Jobs', 'Schedule', 'Sites', 'Money'],
      w: [['To collect', '$18,900', '3 stages done, 1 extra'], ['Quotes waiting', '$41,800', '4 past their follow-up'], ['Booked ahead', '6 weeks', 'Two crews']] },
    architecture: { edition: 'NōTI Elevation', name: 'architects and engineers', who: 'Your practice', example: 'Ridgeway Architects', slug: 'yourpractice', addons: ['co', 'forecast', 'visuals', 'cap'],
      made: 'fees by work stage, a drawing register, and permit deadlines on the same page as the money.',
      nav: ['Today', 'Enquiries', 'Fee proposals', 'Projects', 'Drawings', 'Clients', 'Money'],
      w: [['Earned, not invoiced', '$22,600', 'Stage 3 at 60%'], ['Fee at risk', '$8,900', 'Hours ahead of progress'], ['Owed', '$38,200', '41 days on average']] },
    events: { edition: 'NōTI Host', name: 'venues, caterers and planners', who: 'Your company', example: 'Ridgeway Events', slug: 'yourevents', addons: ['portal', 'co', 'lead'],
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
  let industry = ON_SALE[0];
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

  // The app's sidebar draws every place with its icon, as the app does (2026-12-06). Each word of every trade's menu has one.
  const ICON_PATHS = {
    today: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    pipeline: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    folder: '<path d="M3 7.5h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 7.5V5.5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    people: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.8c1.5.7 2.6 2.4 3 4.7"/>',
    money: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 14.5h4"/>',
    chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
    phone: '<path d="M6 3.5h3l1.5 4.5-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4.5 1.5v3A2 2 0 0 1 18.5 20 15 15 0 0 1 4 5.5a2 2 0 0 1 2-2z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    layers: '<path d="m12 4 9 5-9 5-9-5z"/><path d="m3 14 9 5 9-5"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    bays: '<rect x="3.5" y="5" width="7" height="14" rx="1.5"/><rect x="13.5" y="5" width="7" height="14" rx="1.5"/>',
    car: '<path d="M4 16.5v-4l2-5h12l2 5v4zM6.5 16.5V19M17.5 16.5V19M4 12.5h16"/>',
    dot: '<circle cx="12" cy="12" r="3"/>',
  };
  const NAV_ICONS = { Today: 'today', Pipeline: 'pipeline', Enquiries: 'pipeline', Applications: 'pipeline', Proposals: 'doc', Quotes: 'doc', 'Fee proposals': 'doc',
    'Sales calls': 'phone', 'Sales floor': 'phone', Holds: 'clock', Jobs: 'folder', Projects: 'folder', Programmes: 'folder', Events: 'folder', Clients: 'people', Students: 'people',
    Money: 'money', Reports: 'chart', Schedule: 'calendar', Sites: 'pin', Drawings: 'layers', Suppliers: 'box', Bays: 'bays', Cars: 'car' };
  function navIcon(word) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
    svg.innerHTML = ICON_PATHS[NAV_ICONS[word] || 'dot'];
    return svg;
  }
  // What Ōto has ready on Today, in each trade's own words: the kind of offer, where he drafted it from, and for whom.
  // Every name and figure is invented.
  const NEXT = {
    agency: ['proposal', 'Tuesday’s call', 'Northline Coffee: brand refresh', 18400],
    consulting: ['enrolment agreement', 'the application and Ola’s notes', 'Sam Ortiz: 12-week programme', 4800],
    trades: ['quote', 'Tuesday’s site visit', 'Hale kitchen: full refit', 24600],
    architecture: ['fee proposal', 'the brief and the site survey', 'Linden House: stages 2 to 4', 38000],
    events: ['offer', 'Saturday’s viewing', 'Moreno wedding: 120 guests', 21400],
    detailing: ['quote', 'the check-in photos', 'Avery: ceramic coating', 2400],
    other: ['proposal', 'Tuesday’s call', 'Northline Coffee: new project', 18400],
  };

  // The preview: its name, address and opening screen follow the industry and the brand switch.
  const branded = () => Boolean(box('brand')?.checked);
  function dress() {
    const ind = INDUSTRIES[industry] || INDUSTRIES[ON_SALE[0]];
    const slug = branded() ? ind.example.toLowerCase().replace(/[^a-z]+/g, '') : ind.slug;
    const name = branded() ? ind.example : ind.who;
    const brandName = $('#brand-name'), logo = $('.app__logo');
    if (brandName) brandName.textContent = name;
    if (logo) logo.textContent = name.charAt(0).toUpperCase();
    url.textContent = box('white')?.checked ? `portal.${slug}.com` : `${slug}.noti.app`;
    $$('.app__nav li[data-base]').forEach((li, i) => {
      const word = ind.nav[i] || '';
      const label = document.createElement('span'); label.textContent = word;
      const parts = [navIcon(word), label];
      if (i === 0) { const gate = document.createElement('b'); gate.className = 'app__gate'; gate.textContent = '1'; parts.push(gate); }
      li.replaceChildren(...parts);
    });
    const [noun, from, what, fig] = NEXT[industry] || NEXT[ON_SALE[0]];
    const brief = $('[data-app-brief]');
    const said = `One ${noun} waits for your yes. I drafted it from ${from} and checked every figure.`;
    if (brief && brief.dataset.said !== said) { brief.dataset.said = said; says(brief, said); }
    const next = $('[data-app-next]'), nextFig = $('[data-app-fig]');
    if (next) next.textContent = what;
    if (nextFig) nextFig.textContent = usd(fig);
    $$('.w[data-base]').forEach((w) => {
      const [label, big, sub] = ind.w[Number(w.dataset.base)];
      $('.w__label', w).textContent = label;
      const b = $('.w__big', w); b.textContent = '';
      if (big.startsWith('$')) { const c = document.createElement('span'); c.className = 'cur'; c.textContent = '$'; b.append(c, big.slice(1)); } else b.textContent = big;
      $('.w__sub', w).textContent = sub;
    });
    for (const w of $$('.w[data-edition]')) w.hidden = w.dataset.edition !== industry;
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
  function row(name, figure, cls) { // cls: is-save (a saving), is-part (a part of the edition, its figure "Included")
    const li = document.createElement('li');
    if (cls) li.className = cls;
    const n = document.createElement('span'); n.textContent = name;
    const f = document.createElement('b'); f.textContent = figure;
    li.append(n, f);
    return li;
  }

  function update(changed) {
    if (otoHelp && otoPro && !otoPro.checked) otoHelp.checked = true;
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
    const insteadOf = (b) => Number(b.dataset[yearly ? 'insteadYear' : 'insteadMonth'] ?? b.dataset.instead ?? 0);
    const instead = CORE_INSTEAD[yearly ? 'year' : 'month'] + on.reduce((sum, b) => sum + insteadOf(b), 0);

    if (changed) {
      const key = changed.dataset.key;
      for (const el of $$(`[data-show="${key}"]`)) { el.classList.remove('is-on'); if (changed.checked) { void el.offsetWidth; el.classList.add('is-on'); } }
      for (const el of $$(`[data-hide="${key}"]`)) el.classList.toggle('is-off', changed.checked);
      if (key === 'white') { dress(); url.parentElement.classList.toggle('is-new', changed.checked); }
      if (key === 'brand') brandSwap(changed.checked);
      if (key === 'film') filmWidget(changed.checked);
    }
    count(perMonth);
    // The monthly add-ons on sale are always in the preview, each marked "add-on" (2026-12-12, Wiktor: "full with addons
    // ... the full potential of the product"); a ticked one lights up and says "in your plan". Nothing is ticked for the
    // visitor, and the price above counts only what is ticked.
    for (const el of $$('[data-addon]')) {
      const was = el.classList.contains('is-in'), now = !!box(el.dataset.addon)?.checked;
      el.classList.toggle('is-in', now);
      if (now && !was && changed && changed.dataset.key === el.dataset.addon && !el.classList.contains('is-flown')) { el.classList.remove('is-arrived'); void el.offsetWidth; el.classList.add('is-arrived'); }
    }
    // The empty places in the preview fill up as add-ons arrive.
    const filled = $$('.w--add.is-on').length;
    $$('.w--ghost').forEach((g, i) => g.classList.toggle('is-gone', i < filled));
    app?.classList.toggle('is-full', filled >= 6);

    // the bar
    edNames.forEach(editionName);
    // The plan is the edition (NōTI Practice, named above the line); the line says what it holds and what it costs.
    // Ōto Pro is named on the line (it counts towards the three-add-on rule like any monthly add-on)
    const pro = Boolean(otoPro?.checked), others = n - (pro ? 1 : 0);
    line.textContent = 'Sales floor, Booking, Payments and core' + (others ? ` + ${others} add-on${others === 1 ? '' : 's'}` : '') + (pro ? ' + Ōto Pro' : '') + (quoted ? ' + a custom feature' : '') + (yearly ? `, ${usd(monthly * YEAR_MONTHS)} a year` : `, ${usd(monthly)} a month`);
    if (onceLine) { onceLine.hidden = !onceSum; onceLine.textContent = onceSum ? `+ ${usd(onceSum)} once` : ''; }
    const left = BUNDLE_AT - n;
    bundle?.classList.toggle('is-won', left <= 0);
    // A phone's bar has room for about 24 characters beside "Line by line", so it gets the short form.
    if (bundle) bundle.textContent = narrow.matches
      ? (left <= 0 ? `10% off: −${usd(off)} a month` : left === 3 ? '3 add-ons: 10% off' : `Add ${left} more: 10% off`)
      : left <= 0 ? `Add-ons 10% off: you save ${usd(off)} a month`
      : left === 1 ? 'One more add-on: 10% off all'
      : left === 2 ? 'Two more add-ons: 10% off all'
      : 'Three add-ons: 10% off all';

    // the plan, line by line
    if (rcLines) {
      const ed = (INDUSTRIES[industry] || INDUSTRIES[ON_SALE[0]]).edition;
      const lines = [row(`${ed}, a month`, usd(CORE)), row('Sales floor and enrolments', 'Included', 'is-part'), row('Booking and Payments', 'Included', 'is-part'), row(`The core, all ${coreCount} features`, 'Included', 'is-part')];
      if (otoHelp && !otoPro?.checked) lines.push(row('Ōto Help', 'Included', 'is-part'));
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
      // the comparison beside it, at the same billing
      const bill = yearly ? 'year' : 'month';
      for (const t of insteadTools) t.textContent = usd(Number(t.dataset[bill]));
      // each add-on card's own price at that billing too, so it stands beside its struck tool like for like
      // (yearly: ten months over twelve, to the cent: $99 is $82.50 a month billed yearly)
      for (const b of monthlyBoxes) {
        const price = b.closest('.add')?.querySelector('.add__price');
        const v = Number(b.dataset.price) * (yearly ? YEAR_MONTHS / 12 : 1);
        if (price) price.textContent = Number.isInteger(v) ? usd(v) : `$${v.toFixed(2)}`;
      }
      for (const li of $$('.core__tools li[data-tool]')) li.hidden = !box(li.dataset.tool)?.checked;
      // Ōto Pro's card follows the same billing as the add-on cards
      if (otoPro && otoProPrice) {
        const v = Number(otoPro.dataset.price) * (yearly ? YEAR_MONTHS / 12 : 1);
        const fig = document.createElement('b'), per = document.createElement('small');
        fig.textContent = Number.isInteger(v) ? usd(v) : `$${v.toFixed(2)}`;
        per.textContent = yearly ? 'a month, billed yearly' : 'a month';
        otoProPrice.replaceChildren(fig, per);
      }
      if (insteadSum) insteadSum.textContent = `${usd(instead)} a month`;
      if (insteadNow) insteadNow.textContent = usd(perMonth);
    }
    if (pack) {
      packWas.textContent = usd(packFull);
      packSave.textContent = `You save ${usd(packFull - Number(pack.dataset.once))}`;
      pack.classList.toggle('is-on', packOn);
      packBtn.textContent = packOn ? 'In your plan' : 'Add all four';
      packBtn.setAttribute('aria-pressed', String(packOn));
    }
    showSet();
    // Only priced tools are counted; a tool named with no published price (Moxo, on Client Portal's card) says so here.
    if (insteadLine) {
      insteadLine.textContent = 'The same tools bought separately: '; const s = document.createElement('s'); s.textContent = `${usd(Math.round(instead))} a month`; insteadLine.append(s);
      const notes = on.map((b) => b.dataset.insteadNote).filter(Boolean);
      insteadLine.append(notes.length ? `. ${notes.join('. ')}.` : '');
    }
    // The rest, by name: the same jobs bought apart, against NōTI Practice with the add-ons its rows name, at this billing.
    if (restPrices) {
      const restBoxes = monthlyBoxes.filter((b) => restKeys.includes(b.dataset.key));
      const allAdd = restBoxes.reduce((sum, b) => sum + Number(b.dataset.price), 0);
      const allOff = restBoxes.length >= BUNDLE_AT ? Math.round(allAdd * BUNDLE_OFF) : 0;
      const allMonthly = CORE + allAdd - allOff;
      restPrices({ yearly, noti: yearly ? Math.round(allMonthly * YEAR_MONTHS / 12) : allMonthly, notiYear: yearly ? allMonthly * YEAR_MONTHS : allMonthly * 12,
        core: yearly ? Math.round(CORE * YEAR_MONTHS / 12) : CORE, check: CORE_INSTEAD[yearly ? 'year' : 'month'] + restBoxes.reduce((sum, b) => sum + insteadOf(b), 0) });
    }

    const onceNames = [...(packOn ? ['the launch package'] : []), ...onceRest.map((b) => b.dataset.name.toLowerCase())];
    const onceText = onceSum ? `${onceNames.join(' and ')}, ${usd(onceSum)} once` : '';
    const names = priced.map((b) => b.dataset.name);
    const terms = yearly ? `${usd(monthly * YEAR_MONTHS)} a year` : `${usd(monthly)} a month`;
    const ed = industry ? INDUSTRIES[industry].edition : 'NōTI';
    // "Your plan: NōTI Practice, $4,990 a year" (the founders' wording, 2026-12-11); the form sends this line as the plan.
    const listed = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
    if (formPlan) formPlan.textContent = (n === 0 ? `Your plan: ${ed}, ${terms}` : `Your plan: ${ed} with ${listed}, ${terms}`) + (onceSum ? `. Plus ${onceText}` : '') + (quoted ? '. Plus a custom feature, quoted separately' : '');
    if (planField) planField.value = [ed.replace('NōTI ', '').toLowerCase(), ...on.map((b) => b.dataset.key), yearly ? 'yearly' : 'monthly'].join(',');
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
  const edFor = $('#edition-for'), edName = $('#edition-name'), edMade = $('#edition-made');
  function pickIndustry(key, quiet) {
    const ind = INDUSTRIES[key];
    if (!ind || !ON_SALE.includes(key)) return;
    industry = key;
    // The edition card: its name, who it is for, and what it adds (written out in the page for an edition on sale;
    // otherwise the edition's one line).
    if (edName) editionName(edName);
    if (edFor) edFor.textContent = `For ${ind.name}`;
    let written = false;
    for (const el of $$('#edition [data-for]')) { el.hidden = el.dataset.for !== key; written ||= !el.hidden; }
    if (edMade) { edMade.hidden = written; edMade.textContent = written ? '' : `Made for ${ind.name}: ${ind.made || 'the core, ready for any business.'}`; }
    for (const b of boxes) {
      const k = b.dataset.key, rec = ind.addons.includes(k);
      b.closest('.add')?.classList.toggle('is-rec', rec);
      if (!AUTO_ON || manual.has(k) || 'once' in b.dataset || 'quoted' in b.dataset) continue;
      if (b.checked !== rec) { b.checked = rec; update(b); }
    }
    dress();
    if (app && !calm && !quiet) { app.classList.remove('is-preset'); void app.offsetWidth; app.classList.add('is-preset'); }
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
  // The trade picker, built from ON_SALE when more than one edition is on sale (it was in the page until 2026-12-11).
  const eds = $('#eds');
  if (eds && ON_SALE.length > 1) {
    eds.replaceChildren(...ON_SALE.filter((k) => INDUSTRIES[k]).map((k) => {
      const label = document.createElement('label'), input = document.createElement('input'), who = document.createElement('span');
      label.className = 'ed'; input.type = 'radio'; input.name = 'industry'; input.value = k; input.checked = k === industry;
      who.className = 'ed__who'; who.textContent = INDUSTRIES[k].name.charAt(0).toUpperCase() + INDUSTRIES[k].name.slice(1);
      label.append(input, who);
      return label;
    }));
    eds.hidden = false;
  }
  for (const r of $$('.eds input[name="industry"]')) r.addEventListener('change', () => pickIndustry(r.value));

  // Ticking a card on a wide screen: its small widget flies into the app and becomes the real one (a view transition;
  // without one, or for people who asked for less motion, the widget simply appears). A monthly add-on's widget is
  // already in the app, marked "add-on": the card's picture flies onto it, and it stays lit as "in your plan".
  const wide = window.matchMedia('(min-width: 1021px)');
  function fly(b) {
    const card = b.closest('.add');
    if (!card) return false;
    const mini = $('.add__mini', card), w = $(`.w--add[data-show="${b.dataset.key}"], .w--ao[data-addon="${b.dataset.key}"]`);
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
  // Choosing Ōto Help unchooses Pro without an event of Pro's own: update as Pro's change, so its sign in the app goes.
  if (otoHelp && otoPro) otoHelp.addEventListener('change', () => { manual.add('otopro'); update(otoPro); });

  // The core lists six parts and folds the other sixteen.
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
  pickIndustry(industry, true);

  // What the visitor wrote about their own feature travels with the plan.
  const customText = $('#custom-text'), customField = $('#custom-field');
  if (customText && customField) customText.addEventListener('input', () => { customField.value = customText.value.trim().slice(0, 600); });

  // A link can carry an industry and a plan: ?industry=consulting&plan=brand,film&bill=month (for ads and for a plan sent on).
  // Yearly is the default since stage 3; a link from before it, with bill=year, still opens yearly.
  // The plan in a link is exact: what it lists is on. Only the cards on the page are read, so a key of an add-on not on
  // sale (an older link's co or lead) is ignored, and an industry not on sale opens the edition that is (2026-12-11).
  // An older link's flows (Client flows) opens Client Portal, which takes it in, as the platform reads it (SITE_ADDONS).
  const LINK_KEYS = { flows: 'portal' };
  const q = new URLSearchParams(location.search);
  const askedIndustry = q.get('industry');
  if (askedIndustry && ON_SALE.includes(askedIndustry) && askedIndustry !== industry) { const r = $(`.eds input[value="${askedIndustry}"]`); if (r) r.checked = true; pickIndustry(askedIndustry); }
  const asked = q.get('plan');
  if (asked) {
    const want = new Set(asked.split(',').map((k) => k.trim()).map((k) => LINK_KEYS[k] || k));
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

// ---- the films: the add-on's example (data-watch with no value) and Ōto at work (data-watch="oto-dialog", 2026-12-06) ----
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

// ---- each add-on at work (2026-12-06; Wiktor: "for each addon on the website lets have an animation of what it does so
// that the viewer understand its use"). A small window beside the card plays a short scene of the add-on's job in the app's
// own pieces, rests on its last frame and plays again, only while it is open. With a mouse it opens on hover (after a
// moment) or keyboard focus and is never on the card, so the click that ticks it still lands. On a touch screen the card's
// picture becomes a "See it work" button. Claims follow docs/16 (the add-on menu) and docs/22: Ōto drafts and holds, and
// nothing reaches a client before the owner's yes. Names and figures are example data, and the window says so.
(() => {
  const cards = $$('.step--adds .add, .step--once .add');
  if (!cards.length) return;
  const tick = '<svg class="dm-tick" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="M5 8.3l2 2 4-4.3"/></svg>';
  const gate = (text, d) => `<span class="dm-chip dm-chip--gate${d === undefined ? '' : ' dm-a'}"${d === undefined ? '' : ` style="--d:${d}"`}><span class="dm-dot"></span>${text}</span>`;
  const oto = (gear, moods, extra = '') => `<span class="dm-oto ${extra}" data-gear="${gear}" data-moods="${moods}"></span>`;
  const SCENES = {
    lead: {
      len: 5.6,
      cap: 'Answers your website chat and enquiry email at any hour. It says it is AI, quotes only from your price book, and holds the call time until you say yes.',
      html: `<div class="dm-col">
        <p class="dm-s dm-a" style="--d:0;align-self:flex-end">Website chat · 01:37</p>
        <p class="dm-bub dm-bub--me dm-a" style="--d:.25">Do you do brand refreshes?</p>
        <div class="dm-row" style="align-items:flex-end">${oto('headset', '0:listening,1.0:working,2.1:rest,4.6:yes', 'dm-a" style="--d:.8')}
          <div class="dm-stack" style="flex:1;justify-items:start;align-items:end"><span class="dm-dots dm-mid" style="--d:1.0;--e:1.9"><i></i><i></i><i></i></span>
          <p class="dm-bub dm-a" style="--d:2.0;max-width:94%">I&rsquo;m <span class="wm">Ōto</span>, an AI assistant. Yes: brand identity is <b>$6,800</b>, from the price book. A call on Thu at 10:00?</p></div></div>
        <p class="dm-bub dm-bub--me dm-a" style="--d:3.4">Thu at 10:00 works.</p>
        <div class="dm-card dm-row dm-slide" style="--d:4.4"><span class="dm-t">Call · Thu 10:00 · Dana</span><span class="dm-sp"></span>${gate('Held for your yes')}</div>
      </div>`,
    },
    offerfilm: {
      len: 5.6,
      cap: 'Your approved offer becomes a short film in your brand, with the price from your price book and an AI voice that says it is AI. It goes to the client after your yes.',
      html: `<div class="dm-col">
        <div class="dm-row dm-a" style="--d:0"><span class="dm-k">Offer · Northline Coffee</span><span class="dm-chip dm-chip--ok"><span class="dm-dot dm-dot--ok"></span>Approved</span><span class="dm-sp"></span>${oto('clapper', '0:working,4.3:yes')}</div>
        <div class="dm-film dm-pop" style="--d:.5">
          <p class="dm-film__title dm-type" style="--d:1.3;--t:.9;--n:25">A new brand for Northline</p>
          <p class="dm-film__fig dm-a" style="--d:2.2">$18,400<span>from the price book</span></p>
          <span class="dm-film__ai dm-a" style="--d:2.8">AI voice</span>
          <i class="dm-film__play dm-pop" style="--d:3.9"></i>
          <span class="dm-film__bar"><i class="dm-grow" style="--d:.6;animation-duration:3.2s"></i></span>
        </div>
        <div class="dm-stack"><p class="dm-s dm-mid" style="--d:.6;--e:3.7">Making the film from the offer</p>${gate('Film ready. Yours to approve', 3.9)}</div>
      </div>`,
    },
    visuals: {
      len: 5.4,
      cap: 'A photo or a sketch in, three concept images for the offer out in about a minute. Each is marked as an AI visualisation.',
      html: `<div class="dm-col">
        <div class="dm-row" style="align-items:stretch;gap:10px;flex:1">
          <div class="dm-card dm-a" style="--d:0;width:104px;flex:none;display:flex;flex-direction:column;gap:7px"><span class="dm-k">Your sketch</span>
            <div class="dm-scanbox" style="margin:auto 0"><svg class="dm-sketch" viewBox="0 0 100 74" aria-hidden="true">
              <path class="dm-draw" pathLength="1" style="--d:.15;--t:1" d="M6 68H94M14 68V32H86V68"/>
              <path class="dm-draw" pathLength="1" style="--d:.5;--t:.9" d="M9 32l8-11h66l8 11M9 32q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0q4 6 8 0"/>
              <path class="dm-draw" pathLength="1" style="--d:.9;--t:.7" d="M44 68V46H56V68M20 44H37V58H20ZM63 44H80V58H63Z"/>
            </svg><i class="dm-scanline dm-scan" style="--d:1.3"></i></div></div>
          <div class="dm-col" style="flex:1;gap:7px;min-width:0;justify-content:center">
            <div class="dm-row dm-a" style="--d:1.2;gap:6px">${oto('', '0:reading,1.4:working,3.6:pleased')}<span class="dm-k">Three concepts</span></div>
            <div class="dm-vis"><figure class="dm-vi dm-pop" style="--d:2.0"><svg viewBox="0 0 64 88" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="dmv1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7E6C8"/><stop offset="1" stop-color="#E6C391"/></linearGradient></defs><rect width="64" height="88" fill="url(#dmv1)"/><rect y="72" width="64" height="16" fill="#B4916A"/><rect x="8" y="40" width="48" height="32" fill="#F4F5FB"/><rect x="18" y="23" width="28" height="7" rx="1.5" fill="#14231C"/><path d="M5 40l5-9h44l5 9z" fill="#1F5A45"/><path d="M15 31h6l-1.5 9h-6.5zM27 31h5v9h-6zM38 31h5l1.5 9h-6zM49 31h5l3.5 9h-6.5z" fill="#F4F5FB"/><rect x="12" y="46" width="13" height="12" rx="1" fill="#2A3EF4" opacity=".3"/><rect x="39" y="46" width="13" height="12" rx="1" fill="#2A3EF4" opacity=".3"/><rect x="28" y="50" width="8" height="22" rx="1" fill="#14231C"/></svg><figcaption>AI</figcaption></figure><figure class="dm-vi dm-pop" style="--d:2.4"><svg viewBox="0 0 64 88" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="dmv2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3EF4"/><stop offset="1" stop-color="#0E0F28"/></linearGradient></defs><rect width="64" height="88" fill="url(#dmv2)"/><rect y="72" width="64" height="16" fill="#0B0C22"/><rect x="8" y="40" width="48" height="32" fill="#1C2350"/><rect x="18" y="23" width="28" height="7" rx="1.5" fill="#C08A3E"/><path d="M5 40l5-9h44l5 9z" fill="#C08A3E"/><path d="M15 31h6l-1.5 9h-6.5zM27 31h5v9h-6zM38 31h5l1.5 9h-6zM49 31h5l3.5 9h-6.5z" fill="#14231C"/><rect x="12" y="46" width="13" height="12" rx="1" fill="#FFD58A" opacity=".95"/><rect x="39" y="46" width="13" height="12" rx="1" fill="#FFD58A" opacity=".95"/><rect x="28" y="50" width="8" height="22" rx="1" fill="#0B0C22"/></svg><figcaption>AI</figcaption></figure><figure class="dm-vi dm-pop" style="--d:2.8"><svg viewBox="0 0 64 88" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="dmv3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9C3FF"/><stop offset="1" stop-color="#6E7CFF"/></linearGradient></defs><rect width="64" height="88" fill="url(#dmv3)"/><rect y="72" width="64" height="16" fill="#2B2E52"/><rect x="8" y="40" width="48" height="32" fill="#22243F"/><rect x="18" y="23" width="28" height="7" rx="1.5" fill="#F4F5FB"/><path d="M5 40l5-9h44l5 9z" fill="#E4E5F2"/><path d="M15 31h6l-1.5 9h-6.5zM27 31h5v9h-6zM38 31h5l1.5 9h-6zM49 31h5l3.5 9h-6.5z" fill="#8E9BFF"/><rect x="12" y="46" width="13" height="12" rx="1" fill="#B9F0FF" opacity=".85"/><rect x="39" y="46" width="13" height="12" rx="1" fill="#B9F0FF" opacity=".85"/><rect x="28" y="50" width="8" height="22" rx="1" fill="#0E0F28"/></svg><figcaption>AI</figcaption></figure></div>
            <p class="dm-s dm-a" style="--d:3.1">Each marked as an AI visualisation</p>
          </div></div>
        <div class="dm-card dm-row dm-slide" style="--d:3.8"><span class="dm-t">Added to the offer · Northline Coffee</span><span class="dm-sp"></span>${tick}</div>
      </div>`,
    },
    forecast: {
      len: 5.4,
      cap: 'Cash for the next 90 days from your pipeline, invoices and retainers, and a warning before a job goes over budget.',
      html: `<div class="dm-col" style="gap:6px">
        <div class="dm-row dm-a" style="--d:0;align-items:flex-start"><div><p class="dm-k">Cash, next 90 days</p><p class="dm-big" style="margin-top:3px"><span class="cur">$</span><span data-dm-n="48200" data-dm-d=".3" data-dm-ms="1400">48,200</span></p></div><span class="dm-sp"></span>${oto('visor', '0:reading,3.0:concerned,4.4:rest')}</div>
        <svg class="dm-chart" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="dm-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5BFF" stop-opacity=".45"/><stop offset="1" stop-color="#4A5BFF" stop-opacity="0"/></linearGradient></defs>
          <path class="dm-area dm-a" style="--d:1.4" d="M0 50C40 46 60 34 100 36S160 24 200 26S260 12 300 14V60H0Z"/>
          <path class="dm-line dm-draw" pathLength="1" style="--d:.3;--t:1.4" d="M0 50C40 46 60 34 100 36S160 24 200 26S260 12 300 14"/></svg>
        <div class="dm-row dm-s dm-a" style="--d:1.2"><span>30 days</span><span class="dm-sp"></span><span>60</span><span class="dm-sp"></span><span>90</span></div>
        <div class="dm-row dm-a" style="--d:1.9;gap:5px"><span class="dm-s">From</span><span class="dm-chip">Pipeline</span><span class="dm-chip">Invoices</span><span class="dm-chip">Retainers</span></div>
        <div class="dm-card dm-row dm-slide" style="--d:3.0"><span class="dm-dot dm-dot--ember"></span><div style="min-width:0"><p class="dm-t">Harbor &amp; Pine is heading over budget</p><p class="dm-s">82% of the budget spent, 60% of the work done</p></div></div>
      </div>`,
    },
    co: {
      len: 5.6,
      cap: 'Spots extra work in client messages, and time running past the offer, and drafts the change order. You send it.',
      html: `<div class="dm-col">
        <div class="dm-card dm-a" style="--d:0"><div class="dm-row"><span class="dm-k">Dana · Northline Coffee</span><span class="dm-sp"></span><span class="dm-s">Message</span></div>
          <p class="dm-t" style="margin-top:3px">Could you <span class="dm-hl" style="--d:1.0">also add a menu page</span>?</p></div>
        <div class="dm-row dm-a" style="--d:1.1">${oto('monocle', '0:reading,1.0:caught,2.2:working,4.3:yes')}<span class="dm-chip dm-chip--blue">Not in the signed offer</span></div>
        <div class="dm-card dm-slide" style="--d:2.1"><div class="dm-row"><span class="dm-k">Change order · Menu page</span><span class="dm-sp"></span><span class="dm-big" style="font-size:22px"><span class="cur">$</span><span data-dm-n="450" data-dm-d="2.4" data-dm-ms="700">450</span></span></div>
          <div class="dm-row" style="margin-top:4px"><span class="dm-chip dm-chip--blue">Price book</span><span class="dm-sp"></span><span class="dm-s dm-a" style="--d:3.1">Extras on this project: 3 · $1,350</span></div></div>
        ${gate('Drafted. Waits for your yes', 4.2)}
      </div>`,
    },
    cap: {
      len: 5.6,
      cap: 'Each person&rsquo;s booked work against their hours, weeks ahead, and a proposed plan for next month.',
      html: `<div class="dm-col">
        <div class="dm-row dm-a" style="--d:0"><span class="dm-k">Next month · booked against hours</span><span class="dm-sp"></span>${oto('', '0:reading,2.6:thinking,3.7:yes')}</div>
        <div class="dm-capr dm-a" style="--d:.15"><span class="dm-t">Ana</span><div class="dm-bar"><i class="dm-grow" style="--d:.3;width:86%"></i></div><span class="dm-s">86%</span></div>
        <div class="dm-capr dm-a" style="--d:.3"><span class="dm-t">Leo</span><div class="dm-bar"><i class="dm-grow" style="--d:.45;width:52%"></i></div><span class="dm-s">52%</span></div>
        <div class="dm-capr dm-a" style="--d:.45"><span class="dm-t">Sam</span><div class="dm-bar dm-bar--split"><i class="dm-grow" style="--d:.6;width:30%"></i><i class="dm-prop dm-grow" style="--d:3.0;width:14%"></i></div><span class="dm-stack"><span class="dm-s dm-old" style="--e:3.0">30%</span><span class="dm-s dm-a" style="--d:3.1;color:#fff">44%</span></span></div>
        <div class="dm-card dm-row dm-slide" style="--d:1.7"><span class="dm-t">New: Northline menu page</span><span class="dm-sp"></span><span class="dm-s">12 hours</span></div>
        <div class="dm-row dm-a" style="--d:3.5;gap:6px"><span class="dm-chip dm-chip--blue">Proposed: Sam</span>${gate('Waits for your yes')}</div>
      </div>`,
    },
    portal: {
      len: 6.2,
      cap: 'On top of the student&rsquo;s room: a journey you design, step by step (the agreement, the first payment, a few questions, a booked call), then your plan on video to comment on at any moment and approve, round after round.',
      html: `<div class="dm-paper dm-col dm-a" style="--d:0;padding:10px 11px;gap:7px">
        <div class="dm-row"><span class="dm-brand"><i></i>Summit Mentoring</span><span class="dm-sp"></span><span class="dm-s">For Nina Holt · onboarding</span></div>
        <div class="dm-pips"><i class="is-done"></i><i class="is-done"></i><i class="is-done"></i><i class="is-done"></i><i class="is-done dm-grow" style="--d:4.1"></i><i></i></div>
        <p class="dm-s">Signed, paid, call booked · Step 5: your plan</p>
        <div class="dm-row" style="align-items:stretch;gap:8px">
          <figure class="dm-proof"><span class="dm-s">Round 1 · video</span><div class="dm-ofilm" style="width:auto;height:70px"><span class="dm-s">90-day plan</span><i class="dm-film__play"></i></div><span class="dm-pin dm-pop" style="--d:.9"></span><span class="dm-note dm-a" style="--d:1.2">0:04 · Goal 2 on referrals?</span></figure>
          <figure class="dm-proof dm-slide" style="--d:2.4"><span class="dm-s">Round 2 · video</span><div class="dm-ofilm" style="width:auto;height:70px"><span class="dm-s">90-day plan</span><i class="dm-film__play"></i></div></figure>
        </div>
        <div class="dm-row"><span class="dm-approve dm-press" style="--d:3.6">Approve</span><span class="dm-sp"></span><span class="dm-stack" style="justify-items:end"><span class="dm-s dm-old" style="--e:3.8">Versions side by side</span><span class="dm-chip dm-chip--okl dm-a" style="--d:3.9">Approved by Nina · recorded</span></span></div>
      </div>`,
    },
    reviews: {
      len: 5.8,
      cap: 'After every project, a request for a review at the client&rsquo;s happiest moment, and the referrals they send. Each request waits for your yes.',
      html: `<div class="dm-col">
        <div class="dm-row dm-a" style="--d:0"><span class="dm-k">Northline Coffee · work approved</span><span class="dm-sp"></span><span class="dm-chip dm-chip--ok"><span class="dm-dot dm-dot--ok"></span>Approved</span></div>
        <div class="dm-card dm-a" style="--d:.5"><div class="dm-row">${oto('pen', '0:working,2.1:yes,3.3:pleased')}<span class="dm-k">Drafted for you</span><span class="dm-sp"></span><span class="dm-stack" style="justify-items:end">${gate('Waits for your yes').replace('dm-chip--gate"', 'dm-chip--gate dm-mid" style="--d:2.1;--e:3.1"')}<span class="dm-chip dm-chip--blue dm-a" style="--d:3.2">Sent after your yes</span></span></div>
          <p class="dm-t dm-a" style="--d:1.0;margin-top:5px">Dana, would you share a few words about the new brand?</p></div>
        <div class="dm-card dm-row dm-slide" style="--d:4.0"><span class="dm-stars">★★★★★</span><span class="dm-t">&ldquo;Calm, clear and on budget.&rdquo;</span></div>
        <div class="dm-row dm-a" style="--d:4.7"><span class="dm-big" style="font-size:22px">4.9</span><span class="dm-s">average</span><span class="dm-sp"></span><span class="dm-chip">2 referrals · rewards tracked</span></div>
      </div>`,
    },
    white: {
      len: 5.2,
      cap: 'Your domain and sending address, and your brand on offers, the client&rsquo;s page and messages. Our name is gone.',
      html: `<div class="dm-col">
        <div class="dm-stack"><span class="dm-url dm-old" style="--e:1.0">app.withnoti.com/ridgeway</span><span class="dm-url dm-a" style="--d:1.0;color:#fff"><span class="dm-type" style="--d:1.05;--t:.8;--n:25">portal.ridgewaystudio.com</span></span></div>
        <div class="dm-paper" style="padding:10px 11px">
          <div class="dm-row"><span class="dm-stack"><span class="dm-k dm-old" style="--e:1.8">Client page</span><span class="dm-brand dm-a" style="--d:1.9"><i></i>Ridgeway Studio</span></span><span class="dm-sp"></span><span class="dm-s">For Dana · Northline Coffee</span></div>
          <div class="dm-row" style="margin-top:8px;gap:7px"><span class="dm-t" style="color:#0E0F28">Offer · Brand and website</span><span class="dm-sp"></span><span class="dm-stack"><span class="dm-approve dm-old" style="--e:2.4">Accept</span><span class="dm-approve dm-a" style="--d:2.5;background:#1F5A45;border-radius:999px">Accept</span></span></div>
        </div>
        <div class="dm-card dm-row dm-a" style="--d:3.0"><span class="dm-s">From</span><span class="dm-t">hello@ridgewaystudio.com</span><span class="dm-sp"></span>${tick}</div>
        <p class="dm-s dm-a" style="--d:3.6">Offers, the client&rsquo;s page and messages, in your brand</p>
      </div>`,
    },
    support: {
      len: 4.8,
      cap: 'A named person at NōTI who answers you the same day.',
      html: `<div class="dm-col">
        <div class="dm-row dm-a" style="--d:0"><b class="dm-ini">M</b><div><p class="dm-t">Maya</p><p class="dm-s">Your contact at <span class="wm">NōTI</span></p></div><span class="dm-sp"></span><span class="dm-chip dm-chip--ok dm-a" style="--d:3.2"><span class="dm-dot dm-dot--ok"></span>Same day</span></div>
        <p class="dm-bub dm-bub--me dm-a" style="--d:.5">Can we bring in last year&rsquo;s invoices?</p>
        <div class="dm-stack" style="justify-items:start"><span class="dm-dots dm-mid" style="--d:1.2;--e:2.1"><i></i><i></i><i></i></span><p class="dm-bub dm-a" style="--d:2.2">Yes. I&rsquo;ll walk you through it today at 15:00.</p></div>
        <div class="dm-card dm-row dm-slide" style="--d:3.7"><span class="dm-k">Today 15:00</span><span class="dm-t">Importing invoices, with Maya</span><span class="dm-sp"></span>${tick}</div>
      </div>`,
    },
    booking: {
      len: 5.8,
      cap: 'An application first, then the right closer&rsquo;s calendar: routing rules, round robin across the floor with the lead&rsquo;s own closer first, reminders that wait for your yes, a no-show back on the floor, and the show rate.',
      html: `<div class="dm-col">
        <div class="dm-card dm-a" style="--d:0"><div class="dm-row"><span class="dm-k">Apply for the programme</span><span class="dm-sp"></span><span class="dm-s">Routing form</span></div>
          <p class="dm-t" style="margin-top:3px">Earning from coaching now? <span class="dm-hl" style="--d:.8">Yes, $6k a month</span></p></div>
        <div class="dm-row dm-a" style="--d:1.3;gap:5px;flex-wrap:wrap"><span class="dm-chip dm-chip--blue">Sales call · 45 min</span><span class="dm-chip">Round robin</span><span class="dm-chip">His own closer first</span></div>
        <div class="dm-row dm-a" style="--d:2.1;gap:5px"><span class="dm-s">Ola is free</span><span class="dm-sp"></span><span class="dm-chip">Tue 10:00</span><span class="dm-stack"><span class="dm-chip dm-old" style="--e:2.9">Tue 14:30</span><span class="dm-chip dm-chip--ok dm-a" style="--d:2.9"><span class="dm-dot dm-dot--ok"></span>Tue 14:30</span></span></div>
        <div class="dm-card dm-row dm-slide" style="--d:3.4"><span class="dm-t">Booked · Sam Ortiz with Ola</span><span class="dm-sp"></span>${tick}</div>
        <div class="dm-row dm-a" style="--d:4.3;gap:5px">${gate('Reminders wait for your yes')}<span class="dm-sp"></span><span class="dm-chip">Show rate 82%</span></div>
      </div>`,
    },
    payments: {
      len: 6.6,
      cap: 'Each instalment charged on its day to the card the student saved with consent, after your yes or automatically. A failed one is retried on your schedule, its reminder waits for your yes, the board shows who owes what, and the closer&rsquo;s commission follows the money.',
      html: `<div class="dm-col">
        <div class="dm-row dm-a" style="--d:0"><span class="dm-k">Leah Novak · 3 instalments</span><span class="dm-sp"></span><span class="dm-chip">Card on file · consent kept</span></div>
        <div class="dm-card dm-row dm-a" style="--d:.4"><span class="dm-t">1 of 3 · $1,600</span><span class="dm-sp"></span><span class="dm-chip dm-chip--ok"><span class="dm-dot dm-dot--ok"></span>Paid</span></div>
        <div class="dm-card dm-row dm-a" style="--d:1.0"><span class="dm-t">2 of 3 · $1,600</span><span class="dm-sp"></span><span class="dm-stack" style="justify-items:end"><span class="dm-chip dm-old" style="--e:2.2"><span class="dm-dot dm-dot--ember"></span>Declined</span><span class="dm-chip dm-chip--blue dm-mid" style="--d:2.2;--e:4.3">Next try tomorrow</span><span class="dm-chip dm-chip--ok dm-a" style="--d:4.3"><span class="dm-dot dm-dot--ok"></span>Recovered on the retry</span></span></div>
        <div class="dm-row dm-a" style="--d:2.8">${oto('pen', '2.8:working,3.6:yes,4.3:pleased')}<span class="dm-s">Reminder to Leah, drafted</span><span class="dm-sp"></span>${gate('Waits for your yes')}</div>
        <div class="dm-row dm-a" style="--d:4.9;gap:5px;flex-wrap:wrap"><span class="dm-chip">Owed $9,600</span><span class="dm-chip">In recovery 1</span><span class="dm-chip">Recovered $1,600</span><span class="dm-chip dm-chip--blue">Ola&rsquo;s commission +$160</span></div>
      </div>`,
    },
    brand: {
      len: 5.4,
      cap: 'Your logo, two colours and a typeface on every screen, agreement and student page. Set once.',
      html: `<div class="dm-row" style="height:100%;align-items:center;gap:10px">
        <div class="dm-card dm-col dm-a" style="--d:0;width:112px;flex:none;gap:9px;height:auto"><span class="dm-k">Brand form</span>
          <div class="dm-row dm-pop" style="--d:.3"><i class="dm-logo-mark"></i><span class="dm-s">Logo</span></div>
          <div class="dm-row" style="gap:5px"><i class="dm-sw dm-pop" style="--d:.8;background:#1F5A45"></i><i class="dm-sw dm-pop" style="--d:1.05;background:#C08A3E"></i><span class="dm-s">Colours</span></div>
          <div class="dm-row dm-pop" style="--d:1.35"><span class="dm-aa">Aa</span><span class="dm-s">Typeface</span></div></div>
        <div class="dm-col" style="flex:1;min-width:0;height:auto">
          <div class="dm-stack">
            <div class="dm-offer dm-offer--noti"><p class="dm-offer__h">Enrolment · Sam Ortiz</p><p class="dm-ln"><span>12-week programme</span><span>$4,800</span></p><p class="dm-ln"><span>Today, 1 of 3</span><span>$1,600</span></p><p class="dm-ln"><span>Community access</span><span>Included</span></p><span class="dm-offer__btn">Sign</span></div>
            <div class="dm-offer dm-offer--brand dm-wipe" style="--d:2.0"><p class="dm-offer__h"><span class="dm-brand"><i></i>Summit Mentoring</span></p><p class="dm-ln"><span>12-week programme</span><span>$4,800</span></p><p class="dm-ln"><span>Today, 1 of 3</span><span>$1,600</span></p><p class="dm-ln"><span>Community access</span><span>Included</span></p><span class="dm-offer__btn">Sign</span></div>
          </div>
          <p class="dm-s dm-a" style="--d:3.2;white-space:normal">Every screen, agreement and student page</p></div>
      </div>`,
    },
    film: {
      len: 5.6,
      cap: 'A short film in your brand that welcomes each new student and shows how the programme goes.',
      html: `<div class="dm-col">
        <div class="dm-thread dm-a" style="--d:0"><span class="is-done"><i></i>Paid</span><span class="is-ok"><i></i>Signed</span><span><i></i>Onboarding</span></div>
        <div class="dm-paper dm-slide" style="--d:.7;padding:9px 10px">
          <div class="dm-row"><span class="dm-brand"><i></i>Summit Mentoring</span><span class="dm-sp"></span><span class="dm-s">Welcome, Sam</span></div>
          <div class="dm-row" style="gap:10px;margin-top:8px;align-items:stretch">
            <div class="dm-ofilm"><span class="dm-s">Your 12 weeks</span><i class="dm-film__play dm-pop" style="--d:1.3"></i><span class="dm-film__bar"><i class="dm-grow" style="--d:1.7;animation-duration:3s"></i></span></div>
            <div class="dm-col" style="gap:6px;justify-content:center;min-width:0">
              <div class="dm-row dm-a" style="--d:2.1;gap:6px">${tick}<span class="dm-t" style="color:#0E0F28">Community</span></div>
              <div class="dm-row dm-a" style="--d:2.8;gap:6px">${tick}<span class="dm-t" style="color:#0E0F28">Course</span></div>
              <div class="dm-row dm-a" style="--d:3.5;gap:6px">${tick}<span class="dm-t" style="color:#0E0F28">First call</span></div></div></div></div>
        <span class="dm-chip dm-chip--blue dm-a" style="--d:4.2;align-self:flex-start">Plays for every new student who signs</span>
      </div>`,
    },
    move: {
      len: 5,
      cap: 'We move your data in from a spreadsheet export and one old tool. Importing it yourself stays free.',
      html: `<div class="dm-row" style="height:100%;gap:6px">
        <div class="dm-col" style="width:122px;flex:none;gap:8px;justify-content:center">
          <div class="dm-card dm-a" style="--d:0"><p class="dm-t">students.csv</p><p class="dm-s">Spreadsheet export</p></div>
          <div class="dm-card dm-a" style="--d:.3"><p class="dm-t">Your old CRM</p><p class="dm-s">Leads and notes</p></div></div>
        <div class="dm-pipe" aria-hidden="true"><i class="dm-flow" style="--d:.8;top:30px"></i><i class="dm-flow" style="--d:1.1;top:52px"></i><i class="dm-flow" style="--d:1.4;top:74px"></i><i class="dm-flow" style="--d:1.7;top:40px"></i><i class="dm-flow" style="--d:2.0;top:64px"></i><i class="dm-flow" style="--d:2.3;top:86px"></i></div>
        <div class="dm-card dm-col dm-a" style="--d:.5;flex:1;gap:5px;min-width:0;height:auto;align-self:center"><span class="dm-k">In <span class="wm">NōTI</span></span>
          <div class="dm-row"><span class="dm-t">Students</span><span class="dm-sp"></span><span class="dm-big" style="font-size:20px" data-dm-n="214" data-dm-d="1.0" data-dm-ms="1500">214</span></div>
          <div class="dm-row"><span class="dm-t">Leads</span><span class="dm-sp"></span><span class="dm-big" style="font-size:20px" data-dm-n="137" data-dm-d="1.3" data-dm-ms="1300">137</span></div>
          <div class="dm-row"><span class="dm-t">Programmes</span><span class="dm-sp"></span><span class="dm-big" style="font-size:20px" data-dm-n="3" data-dm-d="1.6" data-dm-ms="900">3</span></div>
          <div class="dm-row dm-a" style="--d:3.0;gap:6px;margin-top:3px">${tick}<span class="dm-s">Moved in by us</span></div></div>
      </div>`,
    },
    training: {
      len: 5,
      cap: 'Two live sessions: your closers and team on the daily work, then owners on prices, approvals and reports. Both recorded and kept in your workspace.',
      html: `<div class="dm-col">
        <div class="dm-card dm-a" style="--d:0"><div class="dm-row"><span class="dm-k">Session 1 · 60 min</span><span class="dm-sp"></span><span class="dm-stack" style="justify-items:end"><span class="dm-chip dm-chip--blue dm-old" style="--e:2.2"><span class="dm-dot"></span>Live</span><span class="dm-chip dm-chip--ok dm-a" style="--d:2.3">Recorded</span></span></div>
          <p class="dm-t" style="margin-top:3px">Closers and the team: the daily work</p><div class="dm-ava" style="margin-top:6px"><i>A</i><i>L</i><i>S</i><i>M</i><i>J</i><i>+3</i></div></div>
        <div class="dm-card dm-a" style="--d:1.0"><div class="dm-row"><span class="dm-k">Session 2 · 60 min</span><span class="dm-sp"></span><span class="dm-stack" style="justify-items:end"><span class="dm-chip dm-chip--blue dm-old" style="--e:2.9"><span class="dm-dot"></span>Live</span><span class="dm-chip dm-chip--ok dm-a" style="--d:3.0">Recorded</span></span></div>
          <p class="dm-t" style="margin-top:3px">Owners and admins: price book, approvals, reports</p></div>
        <span class="dm-chip dm-a" style="--d:3.6;align-self:flex-start">Kept in your workspace for new people</span>
      </div>`,
    },
    custom: {
      len: 5,
      cap: 'Describe it. You get a fixed price, and nothing is built before your yes.',
      html: `<div class="dm-col">
        <div class="dm-card dm-a" style="--d:0"><p class="dm-k">What should it do?</p><p class="dm-t dm-a" style="--d:.4;margin-top:4px">A weekly check-in form for every student, with the answers on their coach’s list.</p></div>
        <div class="dm-thread" style="margin-top:4px"><span class="is-done dm-a" style="--d:1.3"><i></i>Described</span><span class="is-done dm-a" style="--d:2.0"><i></i>Fixed price</span><span class="is-gate dm-a" style="--d:2.7"><i></i>Your yes</span><span class="dm-a" style="--d:3.2"><i></i>Built</span></div>
        <div class="dm-card dm-row dm-slide" style="--d:2.2"><div><p class="dm-k">Quote</p><p class="dm-t">A fixed price, in writing</p></div><span class="dm-sp"></span>${gate('Waits for your yes', 2.8)}</div>
      </div>`,
    },
  };

  const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)');
  const win = document.createElement('div');
  win.className = 'dm';
  win.innerHTML = '<div class="dm__h"><span class="dm__name"></span><span class="dm__ex">Example data</span><button type="button" class="dm__x" aria-label="Close"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div><div class="dm__stage" aria-hidden="true"></div><p class="dm__cap" id="dm-cap"></p>';
  document.body.append(win);
  const stage = $('.dm__stage', win), capEl = $('.dm__cap', win), nameEl = $('.dm__name', win);
  let cur = null, touch = false, timers = [], hoverT = 0, raf = 0, seeBtn = null, hold = null;
  const later = (s, fn) => timers.push(setTimeout(fn, s * 1000));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function play(scene) {
    clearTimers();
    const otos = $$('svg.oto', stage);
    const moods = otos.map((svg) => (svg.dataset.moods || '').split(',').filter(Boolean).map((m) => { const [at, mood] = m.split(':'); return [Number(at), mood]; }));
    if (calm) { stage.classList.add('is-calm'); return; }
    stage.classList.remove('is-play', 'is-reset');
    void stage.offsetWidth;
    stage.classList.add('is-play');
    otos.forEach((svg, i) => moods[i].forEach(([at, mood]) => (at <= 0 ? otoMood(svg, mood) : later(at, () => otoMood(svg, mood)))));
    for (const el of $$('[data-dm-n]', stage)) countUp(el, Number(el.dataset.dmN), { ms: Number(el.dataset.dmMs || 1200), delay: Number(el.dataset.dmD || 0) * 1000 });
    // it rests on its last frame, then plays again
    later(scene.len + 2.8, () => { stage.classList.add('is-reset'); later(0.32, () => play(scene)); });
  }
  function place() {
    if (!cur) return;
    const r = cur.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh) { close(); return; }
    const w = win.offsetWidth, h = win.offsetHeight, g = 14, m = 12;
    let x, y;
    if (vw - r.right - g - m >= w) { x = r.right + g; y = r.top + r.height / 2 - h / 2; win.style.transformOrigin = '0 50%'; }
    else if (r.left - g - m >= w) { x = r.left - g - w; y = r.top + r.height / 2 - h / 2; win.style.transformOrigin = '100% 50%'; }
    else {
      x = Math.min(Math.max(m, r.left), vw - w - m);
      const below = r.bottom + g + h <= vh - m;
      y = below || r.top - g - h < m ? r.bottom + g : r.top - g - h;
      win.style.transformOrigin = below ? '50% 0' : '50% 100%';
    }
    y = Math.min(Math.max(m, y), vh - h - m);
    win.style.left = `${Math.round(x)}px`;
    win.style.top = `${Math.round(y)}px`;
  }
  const follow = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
  function open(card, { viaTouch = false, btn = null } = {}) {
    const input = $('input', card), scene = SCENES[input?.dataset.key];
    if (!scene) return;
    if (cur === card && touch === viaTouch) return;
    if (cur) close(true);
    cur = card; touch = viaTouch; seeBtn = btn;
    nameEl.textContent = input.dataset.name || '';
    capEl.innerHTML = scene.cap;
    stage.className = 'dm__stage';
    stage.innerHTML = scene.html;
    for (const slot of $$('.dm-oto', stage)) {
      // with less motion asked for he is drawn in his last mood, so not even his features move
      const last = (slot.dataset.moods || '').split(',').filter(Boolean).at(-1)?.split(':')[1];
      const svg = otoSvg({ mood: calm && last ? last : 'rest', gear: slot.dataset.gear || '' });
      svg.dataset.moods = slot.dataset.moods || '';
      for (const c of slot.classList) if (c !== 'dm-oto') svg.classList.add(c);
      if (slot.getAttribute('style')) svg.setAttribute('style', slot.getAttribute('style'));
      slot.replaceWith(svg);
    }
    win.classList.toggle('is-touch', touch);
    win.setAttribute('role', touch ? 'dialog' : 'tooltip');
    if (touch) { win.setAttribute('aria-label', `${input.dataset.name}: how it works`); btn?.setAttribute('aria-expanded', 'true'); }
    else { win.removeAttribute('aria-label'); input.setAttribute('aria-describedby', 'dm-cap'); }
    place();
    win.classList.add('is-open');
    play(scene);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
  }
  function close(swap = false, quick = false) {
    if (!cur) return;
    $('input', cur)?.removeAttribute('aria-describedby');
    seeBtn?.setAttribute('aria-expanded', 'false');
    cur = null; seeBtn = null; clearTimers();
    window.removeEventListener('scroll', follow);
    window.removeEventListener('resize', follow);
    if (swap) return;
    if (quick) { win.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { win.style.transition = ''; })); }
    win.classList.remove('is-open');
    later(0.36, () => stage.classList.remove('is-play'));
  }

  for (const card of cards) {
    const input = $('input', card);
    if (!SCENES[input?.dataset.key]) continue;
    // with a mouse: hover for a moment, or keyboard focus
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !hoverable.matches || hold === card) return;
      clearTimeout(hoverT);
      hoverT = setTimeout(() => open(card), cur && !touch ? 90 : 250);
    });
    card.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      // ticking runs a view transition, which takes the pointer from the card while it stays where it was: not a leave
      const r = card.getBoundingClientRect();
      if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return;
      clearTimeout(hoverT);
      if (hold === card) hold = null;
      if (cur === card && !touch) close();
    });
    input.addEventListener('focus', () => { if (input.matches(':focus-visible')) open(card); });
    // (a click on the card's label blurs and refocuses its box; the pointer still on the card keeps the window)
    input.addEventListener('blur', () => { if (cur === card && !touch && !card.matches(':hover')) close(); });
    // ticked: the window steps aside at once (before the page's own transition takes its picture), so the add-on is
    // seen flying into the app; it opens again only after the pointer has left the card
    input.addEventListener('change', () => { clearTimeout(hoverT); if (input.checked && cur === card && !touch) { hold = card; close(false, true); } }, true);
    // on a touch screen: the card's picture is the button
    const cell = document.createElement('div');
    cell.className = 'add-cell';
    card.before(cell);
    cell.append(card);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'add__see';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', `See ${input.dataset.name} at work`);
    btn.innerHTML = '<span>See it work</span>';
    btn.addEventListener('click', () => { if (cur === card) close(); else open(card, { viaTouch: true, btn }); });
    cell.append(btn);
  }
  $('.dm__x', win).addEventListener('click', () => close());
  document.addEventListener('pointerdown', (e) => { if (cur && touch && !win.contains(e.target) && !e.target.closest?.('.add__see')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur) close(); });
})();
