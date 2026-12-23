/* GYMX demo: class booking with spot picker, goal finder, exercise library with rest timer, shop cart. Nothing is sent anywhere; data stays in the browser. */
{
const D = window.GX;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = (id, w = 800) => { const m = innerWidth <= 640; return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${m ? Math.min(w, 800) : Math.min(w, 1600)}&q=${m ? 60 : 75}`; };
const usd = n => '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('gx_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('gx_' + k, JSON.stringify(v)); } catch (e) {} }};
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const coach = id => D.coaches.find(c => c.id === id);
const cls = id => D.classes.find(c => c.id === id);
const t12 = hm => { let [h, m] = hm.split(':').map(Number); const ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rng = seed => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e4) / 1e4; }; };
let cart = store.get('cart', {}), bookings = store.get('bookings', []), bill = 'm';
const P = D.products.map(([id, n, cat, price, old, img, rate]) => ({id, n, cat, price, old, img, rate}));

$$('[data-bg]').forEach(el => el.style.setProperty('--img', `url(${IMG(el.dataset.bg, 1800)})`));
let tt; const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('is-on'), 2400); };

/* ---------- counters ---------- */
const cio = new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.unobserve(e.target); const to = +e.target.dataset.count, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1200), v = Math.round(to * (1 - Math.pow(1 - k, 3))); e.target.textContent = (to >= 1000 ? Math.round(v / 1000) + 'K' : v) + '+'; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }));
$$('[data-count]').forEach(el => cio.observe(el));

/* ---------- programs ---------- */
$('#programs').innerHTML = D.programs.map(p => `<button class="prog" data-prog="${p.id}" style="--img:url(${IMG(p.img, 700)})"><span><b>${p.t}</b><small>${p.s}</small></span><i><svg class="ic"><use href="#i-arrow"/></svg></i></button>`).join('');

/* ---------- timetable ---------- */
const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
let dayIdx = 0;
const slotsFor = d => { const wd = (d.getDay() + 6) % 7; const now = new Date();
  return D.slots.filter(s => s[0] === wd).map(([, tm, cid, cap]) => { const [h, m] = tm.split(':').map(Number); const at = new Date(d); at.setHours(h, m);
    const r = rng(iso(d) + tm + cid); let taken = Math.floor(cap * (.3 + r() * .65)); const mine = bookings.filter(b => b.key === `${iso(d)}|${tm}|${cid}`).length; taken = Math.min(cap, taken + mine);
    return {tm, cid, cap, taken, at, key: `${iso(d)}|${tm}|${cid}`, past: at < now, booked: !!mine}; }); };
const renderDays = () => {
  $('#days').innerHTML = week.map((d, i) => `<button role="tab" aria-selected="${i === dayIdx}" class="${i === dayIdx ? 'is-on' : ''}" data-day="${i}"><small>${i === 0 ? 'Today' : DAYS[(d.getDay() + 6) % 7]}</small><b>${d.getDate()}</b></button>`).join('');
  const list = slotsFor(week[dayIdx]);
  $('#slots').innerHTML = list.map(s => { const c = cls(s.cid), co = coach(c.c), left = s.cap - s.taken; return `
    <article class="slot ${s.past ? 'past' : ''}"><div class="sl-t"><b>${t12(s.tm)}</b><small>${c.m} min</small></div>
      <img src="${IMG(c.img, 200)}" alt="" loading="lazy"><div class="sl-m"><h3>${c.n}</h3><small>with ${co.n} · ${c.lvl}</small>
      <div class="bar"><i style="width:${s.taken / s.cap * 100}%"></i></div><small class="${left <= 3 ? 'warn' : 'dim'}">${s.past ? 'Finished' : left ? `${left} of ${s.cap} spots left` : 'Full · join waitlist'}</small></div>
      <button class="btn ${s.booked ? 'btn-line' : 'btn-y'} btn-sm" data-slot="${s.key}" ${s.past ? 'disabled' : ''}>${s.booked ? 'Booked ✓' : left ? 'Book' : 'Waitlist'}</button></article>`; }).join('') || '<p class="dim empty">No classes this day. Open gym all day.</p>';
};

/* ---------- workouts ---------- */
let muscle = 'all';
const X = D.exercises.map(([id, n, m, eq, lvl, sr, img, steps]) => ({id, n, m, eq, lvl, sr, img, steps}));
const renderX = () => {
  $('#muscles').innerHTML = D.muscles.map(([v, n]) => `<button class="chip ${muscle === v ? 'is-on' : ''}" data-muscle="${v}">${n} <small>${v === 'all' ? X.length : X.filter(x => x.m === v).length}</small></button>`).join('');
  $('#xgrid').innerHTML = X.filter(x => muscle === 'all' || x.m === muscle).map(x => `
    <button class="xc" data-ex="${x.id}"><span class="xc-img"><img src="${IMG(x.img, 600)}" alt="" loading="lazy"><span class="tag">${x.m}</span></span>
      <span class="xc-b"><b>${x.n}</b><small>${x.eq} · ${x.lvl}</small><span class="sr">${x.sr}</span></span></button>`).join('');
};

/* ---------- coaches, plans, shop, reviews ---------- */
$('#cgrid').innerHTML = D.coaches.map(c => `<article class="coach"><div class="co-img"><img src="${IMG(c.img, 600)}" alt="${c.n}" loading="lazy"></div><h3>${c.n}</h3><p>${c.r}</p><small class="dim">${c.y} yrs · ${c.cert}</small>
  <div class="soc"><a href="#" aria-label="Instagram"><svg class="ic"><use href="#i-ig"/></svg></a><a href="#" aria-label="Facebook"><svg class="ic"><use href="#i-fb"/></svg></a></div><button class="btn btn-line btn-sm" data-pt="${c.id}">Book 1:1 session</button></article>`).join('');
const renderPlans = () => { $('#plans').innerHTML = D.plans.map(p => { const pr = bill === 'y' ? Math.round(p.m * .8) : p.m; return `
  <article class="plan ${p.pop ? 'pop' : ''}">${p.pop ? '<span class="ptag">Most popular</span>' : ''}<h3>${p.n}</h3><small>${p.s}</small>
    <div class="pp"><b>${usd(pr)}</b><span>/month${bill === 'y' ? `<br><em>billed ${usd(pr * 12)} yearly</em>` : ''}</span></div>
    <ul>${p.f.map(f => `<li><svg class="ic"><use href="#i-check"/></svg>${f}</li>`).join('')}</ul>
    <button class="btn ${p.pop ? 'btn-y' : 'btn-line'} btn-full" data-join="${p.id}">Get started</button></article>`; }).join(''); };
let shopCat = 'All';
const renderShop = () => {
  const cats = ['All', ...new Set(P.map(p => p.cat))];
  $('#shopCats').innerHTML = cats.map(c => `<button class="chip ${shopCat === c ? 'is-on' : ''}" data-scat="${c}">${c}</button>`).join('');
  $('#pgrid').innerHTML = P.filter(p => shopCat === 'All' || p.cat === shopCat).map(p => `
    <article class="pc"><div class="pc-img"><img src="${IMG(p.img, 500)}" alt="" loading="lazy">${p.old ? `<span class="sale">-${Math.round((1 - p.price / p.old) * 100)}%</span>` : ''}</div>
      <div class="pc-b"><small>${p.cat}</small><h3>${p.n}</h3><div class="pr"><b>${usd(p.price)}</b>${p.old ? `<s>${usd(p.old)}</s>` : ''}<span class="st"><svg class="ic"><use href="#i-star"/></svg>${p.rate}</span></div>
      <button class="btn btn-line btn-sm btn-full" data-add="${p.id}"><svg class="ic"><use href="#i-cart"/></svg>Add to cart</button></div></article>`).join('');
};
let rvAt = 0;
const renderRv = () => { $('#rv').innerHTML = [0, 1, 2].map(k => { const [q, n, s] = D.reviews[(rvAt + k) % D.reviews.length]; return `<blockquote class="rv-c"><div class="stars">${'<svg class="ic"><use href="#i-star"/></svg>'.repeat(5)}</div><p>“${q}”</p><footer><span class="av">${n[0]}</span><span><b>${n}</b><small>${s}</small></span></footer></blockquote>`; }).join(''); };
$('#rvPrev').onclick = () => { rvAt = (rvAt + D.reviews.length - 1) % D.reviews.length; renderRv(); };
$('#rvNext').onclick = () => { rvAt = (rvAt + 1) % D.reviews.length; renderRv(); };

/* ---------- sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim'); let lastFocus, timer;
const open = (html, wide) => { lastFocus = lastFocus || document.activeElement; sheet.innerHTML = html; sheet.classList.toggle('wide', !!wide); sheet.classList.add('is-open'); scrim.classList.add('is-open'); document.body.classList.add('lock'); sheet.scrollTop = 0; setTimeout(() => sheet.querySelector('button,input')?.focus(), 50); };
const close = () => { clearInterval(timer); sheet.classList.remove('is-open'); scrim.classList.remove('is-open'); document.body.classList.remove('lock'); lastFocus?.focus?.(); lastFocus = null; };
scrim.onclick = close; document.addEventListener('keydown', e => e.key === 'Escape' && close());
const head = (t, s = '', back) => `<div class="sh-h">${back ? `<button class="ibtn" data-back="${back}" aria-label="Back"><svg class="ic"><use href="#i-left"/></svg></button>` : ''}<div><h3>${t}</h3>${s ? `<small>${s}</small>` : ''}</div><button class="ibtn" data-close aria-label="Close"><svg class="ic"><use href="#i-x"/></svg></button></div>`;
const steps = n => `<ol class="steps">${['Class', 'Spot', 'You', 'Done'].map((s, i) => `<li class="${i < n ? 'ok' : i === n ? 'on' : ''}">${s}</li>`).join('')}</ol>`;

/* ---------- booking: class picker → spot map → details → ticket ---------- */
let bk = null;
const pickClass = (filterCid, filterCoach) => {
  const opts = []; week.forEach(d => slotsFor(d).forEach(s => { if (!s.past && s.taken < s.cap && (!filterCid || s.cid === filterCid) && (!filterCoach || cls(s.cid).c === filterCoach)) opts.push({...s, d}); }));
  open(head('Book a class', 'Pick a class. Your first one is free.') + steps(0) + `<div class="sh-body">
    <div class="ctype">${D.classes.map(c => `<button class="${filterCid === c.id ? 'is-on' : ''}" data-ctype="${c.id}"><img src="${IMG(c.img, 160)}" alt=""><span>${c.n}</span></button>`).join('')}</div>
    ${opts.slice(0, 14).map(s => { const c = cls(s.cid); return `<button class="opt" data-slot="${s.key}"><span class="od"><small>${DAYS[(s.d.getDay() + 6) % 7]}</small><b>${s.d.getDate()}</b></span><span class="om"><b>${c.n}</b><small>${t12(s.tm)} · ${c.m} min · ${coach(c.c).n}</small></span><span class="ol">${s.cap - s.taken} left</span></button>`; }).join('') || '<p class="dim">No open spots this week for that filter.</p>'}
  </div>`, true);
};
const startSlot = key => {
  const [date, tm, cid] = key.split('|'); const d = new Date(date + 'T00:00'); const s = slotsFor(d).find(x => x.key === key); if (!s) return;
  if (s.booked) { const b = bookings.find(x => x.key === key); return ticket(b.code); }
  bk = {key, date, tm, cid, d, s, spot: null}; spotMap();
};
const spotMap = () => {
  const {s, cid} = bk, c = cls(cid), r = rng(bk.key + 'map'); const taken = new Set(); while (taken.size < s.taken) taken.add(1 + Math.floor(r() * s.cap));
  const cols = s.cap > 16 ? 5 : 4; const label = {hiit: 'Station', power: 'Rack', wod: 'Rig', flow: 'Mat', box: 'Bag', core: 'Mat'}[cid];
  const full = s.taken >= s.cap;
  open(head(c.n, `${DAYS[(bk.d.getDay() + 6) % 7]} ${bk.d.getDate()} ${MON[bk.d.getMonth()]} · ${t12(bk.tm)} · ${coach(c.c).n}`, 'pick') + steps(1) + `<div class="sh-body">
    <div class="cinfo"><span><svg class="ic"><use href="#i-clock"/></svg>${c.m} min</span><span><svg class="ic"><use href="#i-fire"/></svg>~${c.kcal} kcal</span><span><svg class="ic"><use href="#i-user"/></svg>${c.lvl}</span></div>
    ${full ? '<p class="note">This class is full. Join the waitlist and we’ll text you if a spot opens.</p>' : `<p class="dim">Choose your ${label.toLowerCase()}. The coach is at the front.</p>
    <div class="studio"><div class="front-c">Coach · ${coach(c.c).n.split(' ')[0]}</div><div class="spots" style="--cols:${cols}">
      ${[...Array(s.cap)].map((_, i) => { const n = i + 1, t = taken.has(n); return `<button class="spot ${t ? 'taken' : ''} ${bk.spot === n ? 'sel' : ''}" data-spot="${n}" ${t ? 'disabled' : ''} aria-label="${label} ${n}${t ? ' taken' : ''}">${n}</button>`; }).join('')}
    </div><div class="legend"><span><i class="spot"></i>Free</span><span><i class="spot sel"></i>Yours</span><span><i class="spot taken"></i>Taken</span></div></div>`}
  </div><div class="sh-foot"><button class="btn btn-y btn-full" id="toYou" ${!full && !bk.spot ? 'disabled' : ''}>${full ? 'Join waitlist' : bk.spot ? `Continue with ${label} ${bk.spot}` : `Pick a ${label.toLowerCase()}`}</button></div>`, true);
  bk.label = label; bk.full = full;
  $('#toYou').onclick = you;
};
const you = () => {
  const prof = store.get('profile', {}), member = !!prof.plan, c = cls(bk.cid);
  open(head('Almost there', `${c.n} · ${t12(bk.tm)}${bk.spot ? ` · ${bk.label} ${bk.spot}` : ''}`, 'spot') + steps(2) + `<form class="sh-body" id="youF" novalidate>
    <div class="seg"><label><input type="radio" name="who" value="trial" ${member ? '' : 'checked'}><span><b>First class free</b><small>New to GYMX</small></span></label><label><input type="radio" name="who" value="member" ${member ? 'checked' : ''}><span><b>I'm a member</b><small>Included in your plan</small></span></label></div>
    <div class="row2"><label class="fl"><span>Full name</span><input id="yName" value="${esc(prof.name || '')}" autocomplete="name"></label><label class="fl"><span>Phone</span><input id="yPhone" type="tel" value="${esc(prof.phone || '')}" placeholder="(212) 555-0123" autocomplete="tel"></label></div>
    <label class="fl"><span>Email</span><input id="yEmail" type="email" value="${esc(prof.email || '')}" placeholder="you@email.com" autocomplete="email"></label>
    <p class="fl"><span>Anything the coach should know?</span></p>
    <div class="tags">${['First time', 'Knee injury', 'Back pain', 'Pregnant', 'Need gloves'].map(t => `<label><input type="checkbox" name="tag" value="${t}"><span>${t}</span></label>`).join('')}</div>
    <label class="chk"><input type="checkbox" id="yWaiver"> I agree to the GYMX liability waiver and house rules.</label>
    <p class="msg" id="yOut" role="alert"></p></form>
    <div class="sh-foot"><button class="btn btn-y btn-full" form="youF">${bk.full ? 'Join waitlist' : 'Confirm booking'}</button></div>`, true);
  $('#youF').onsubmit = e => {
    e.preventDefault(); const o = $('#yOut'), n = $('#yName').value.trim(), ph = $('#yPhone').value.replace(/\D/g, ''), em = $('#yEmail').value.trim();
    const err = n.length < 3 ? 'Please enter your full name.' : ph.length < 10 ? 'Please enter a valid phone number.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'Please enter a valid email.' : !$('#yWaiver').checked ? 'Please accept the waiver to continue.' : '';
    if (err) { o.className = 'msg is-err'; o.textContent = err; return; }
    store.set('profile', {...prof, name: n, phone: ph, email: em});
    const b = {code: 'GX-' + String(Date.now()).slice(-6), key: bk.key, cid: bk.cid, date: bk.date, tm: bk.tm, spot: bk.spot, label: bk.label, wait: bk.full, notes: $$('[name=tag]:checked').map(i => i.value), name: n};
    if (!b.wait) bookings.unshift(b); else bookings.unshift({...b, key: 'wait|' + b.key});
    store.set('bookings', bookings); renderDays(); ticket(b.code, true);
  };
};
const ics = b => { const c = cls(b.cid), [h, m] = b.tm.split(':').map(Number), d = b.date.replace(/-/g, ''); const st = `${d}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`; const endM = h * 60 + m + c.m; const en = `${d}T${String(Math.floor(endM / 60)).padStart(2, '0')}${String(endM % 60).padStart(2, '0')}00`;
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nUID:${b.code}@gymx\nDTSTART:${st}\nDTEND:${en}\nSUMMARY:${c.n} at GYMX\nLOCATION:123 Fitness St, New York, NY\nDESCRIPTION:${b.label ? b.label + ' ' + b.spot : ''}\nEND:VEVENT\nEND:VCALENDAR`); };
const ticket = (code, fresh) => {
  const b = bookings.find(x => x.code === code); if (!b) return; const c = cls(b.cid), d = new Date(b.date + 'T00:00');
  open(head(fresh ? (b.wait ? "You're on the waitlist" : "You're booked! 💪") : 'Your booking', b.code) + (fresh ? steps(3) : '') + `<div class="sh-body">
    <div class="pass" style="--img:url(${IMG(c.img, 800)})"><div class="ps-top"><span class="logo sm">GYM<b>X</b></span><span class="pill">${b.wait ? 'Waitlist' : 'Confirmed'}</span></div>
      <h3>${c.n}</h3><div class="ps-g"><div><small>Date</small><b>${DAYS[(d.getDay() + 6) % 7]}, ${MON[d.getMonth()]} ${d.getDate()}</b></div><div><small>Time</small><b>${t12(b.tm)}</b></div><div><small>${b.label || 'Spot'}</small><b>${b.spot || '—'}</b></div><div><small>Coach</small><b>${coach(c.c).n}</b></div></div>
      <div class="qr" aria-hidden="true">${[...Array(64)].map((_, i) => `<i class="${rng(b.code + i)() > .5 ? 'on' : ''}"></i>`).join('')}</div><small class="ps-code">${b.code}</small></div>
    <p class="dim sm">Show this pass at the front desk. Arrive 10 minutes early. Free cancellation until 2 hours before class.</p>
    ${b.notes?.length ? `<p class="sm">Noted for your coach: ${b.notes.join(', ')}</p>` : ''}
    <p class="dim sm">Demo site: this booking is stored on your device only.</p></div>
    <div class="sh-foot two"><a class="btn btn-line" href="${ics(b)}" download="gymx-${b.code}.ics"><svg class="ic"><use href="#i-cal"/></svg>Add to calendar</a><button class="btn btn-y" data-cancel="${b.code}">${fresh ? 'Done' : 'Cancel booking'}</button></div>`, true);
};
const myBookings = () => open(head('My bookings') + `<div class="sh-body">${bookings.length ? bookings.map(b => { const c = cls(b.cid), d = new Date(b.date + 'T00:00'); return `<button class="opt" data-ticket="${b.code}"><span class="od"><small>${DAYS[(d.getDay() + 6) % 7]}</small><b>${d.getDate()}</b></span><span class="om"><b>${c.n}</b><small>${t12(b.tm)}${b.spot ? ` · ${b.label} ${b.spot}` : ''}${b.wait ? ' · Waitlist' : ''}</small></span><span class="ol">View</span></button>`; }).join('') : '<div class="blank"><b>No bookings yet</b><p class="dim">Your booked classes will show up here.</p><button class="btn btn-y" data-book>Book a class</button></div>'}</div>`, true);

/* ---------- goal finder ---------- */
const goal = (st = 0, ans = {}) => {
  const Q = [['goal', 'What’s your main goal?', [['muscle', 'Build muscle', 'i-dumb'], ['lose', 'Lose fat', 'i-fire'], ['flex', 'Flexibility & calm', 'i-user'], ['fit', 'General fitness', 'i-team']]],
    ['lvl', 'Your experience?', [['new', 'Just starting', ''], ['some', '6–12 months', ''], ['pro', '1 year +', '']]],
    ['days', 'Days per week you can train?', [['2', '2 days', ''], ['3', '3–4 days', ''], ['5', '5+ days', '']]]];
  if (st < Q.length) { const [k, q, os] = Q[st];
    return open(head('Find my program', `Question ${st + 1} of ${Q.length}`, st ? 'goal' : '') + `<div class="sh-body"><div class="prog-bar"><i style="width:${(st / Q.length) * 100}%"></i></div><h3 class="q">${q}</h3><div class="answers">${os.map(([v, n, ic]) => `<button data-ans="${k}:${v}">${ic ? `<svg class="ic"><use href="#${ic}"/></svg>` : ''}<b>${n}</b></button>`).join('')}</div></div>`);
  }
  const map = {muscle: ['power', 'alex', 'Body Building'], lose: ['hiit', 'emily', 'Fat Burn'], flex: ['flow', 'sophia', 'Yoga & Mobility'], fit: ['wod', 'jason', 'Cross Training']}[ans.goal];
  const plan = ans.days === '5' || ans.lvl === 'pro' ? D.plans[2] : ans.days === '2' && ans.lvl === 'new' ? D.plans[0] : D.plans[1]; const c = cls(map[0]), co = coach(map[1]);
  open(head('Your program', 'Based on your answers') + `<div class="sh-body"><div class="result" style="--img:url(${IMG(c.img, 800)})"><small>Recommended</small><h3>${map[2]}</h3><p>${ans.days === '2' ? '2' : ans.days === '3' ? '3–4' : '5'} sessions / week · ${ans.lvl === 'new' ? 'Beginner' : ans.lvl === 'some' ? 'Intermediate' : 'Advanced'}</p></div>
    <div class="rec"><img src="${IMG(co.img, 200)}" alt=""><div><b>Your coach: ${co.n}</b><small>${co.r}</small></div></div>
    <div class="rec"><span class="rec-ic"><svg class="ic"><use href="#i-cal"/></svg></span><div><b>Start with: ${c.n}</b><small>${c.m} min · ~${c.kcal} kcal</small></div></div>
    <div class="rec"><span class="rec-ic"><svg class="ic"><use href="#i-check"/></svg></span><div><b>Best plan: ${plan.n} · ${usd(plan.m)}/mo</b><small>${plan.f[1]}</small></div></div></div>
    <div class="sh-foot two"><button class="btn btn-line" data-join="${plan.id}">See plan</button><button class="btn btn-y" data-bookc="${c.id}">Book ${c.n}</button></div>`);
};

/* ---------- exercise detail with rest timer ---------- */
const exDetail = id => {
  const x = X.find(e => e.id === id); if (!x) return;
  open(head(x.n, `${x.m[0].toUpperCase() + x.m.slice(1)} · ${x.eq}`) + `<div class="sh-body"><img class="ex-img" src="${IMG(x.img, 900)}" alt="">
    <div class="cinfo"><span><b>${x.sr}</b> sets × reps</span><span>${x.lvl}</span><span>Rest 60–90s</span></div>
    <h4>How to do it</h4><ol class="how">${x.steps.map(s => `<li>${s}</li>`).join('')}</ol>
    <div class="timer"><div><small>Rest timer</small><b id="tmv">1:30</b></div><div class="tm-b"><button class="chip" data-tset="60">60s</button><button class="chip is-on" data-tset="90">90s</button><button class="chip" data-tset="120">2m</button></div><button class="btn btn-y btn-sm" id="tmGo">Start</button></div></div>`);
  let left = 90, run = false; const show = () => $('#tmv').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $$('[data-tset]', sheet).forEach(b => b.onclick = () => { clearInterval(timer); run = false; $('#tmGo').textContent = 'Start'; left = +b.dataset.tset; $$('[data-tset]', sheet).forEach(x => x.classList.toggle('is-on', x === b)); show(); });
  $('#tmGo').onclick = () => { if (run) { clearInterval(timer); run = false; $('#tmGo').textContent = 'Resume'; return; } run = true; $('#tmGo').textContent = 'Pause';
    timer = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(timer); run = false; $('#tmGo').textContent = 'Start'; left = 90; toast('Rest over. Next set! 💪'); show(); } }, 1000); };
};

/* ---------- cart + join ---------- */
const lines = () => Object.entries(cart).map(([id, q]) => ({p: P.find(x => x.id === id), q})).filter(l => l.p);
const totals = () => { const sub = lines().reduce((s, l) => s + l.p.price * l.q, 0); const ship = !sub || sub >= 50 ? 0 : 6.99; const tax = sub * .08875; return {sub, ship, tax, total: sub + ship + tax}; };
const syncCart = () => { store.set('cart', cart); const n = Object.values(cart).reduce((a, b) => a + b, 0); $('#cartBadge').textContent = n; $('#cartBadge').classList.toggle('is-on', n > 0); };
const openCart = () => { const L = lines(), t = totals();
  if (!L.length) return open(head('Your cart') + '<div class="sh-body blank"><b>Your cart is empty</b><p class="dim">Gear up for your next session.</p><button class="btn btn-y" data-close data-go="shop">Shop now</button></div>');
  open(head('Your cart', `${L.reduce((a, l) => a + l.q, 0)} items`) + `<div class="sh-body">${L.map(({p, q}) => `<div class="line"><img src="${IMG(p.img, 200)}" alt=""><div><b>${p.n}</b><small>${usd(p.price)}</small><div class="qty"><button data-q="${p.id}" data-d="-1" aria-label="Less">−</button><b>${q}</b><button data-q="${p.id}" data-d="1" aria-label="More">+</button></div></div><b>${usd(p.price * q)}</b></div>`).join('')}
    <div class="sum"><div><span>Subtotal</span><b>${usd(t.sub)}</b></div><div><span>Shipping</span><b>${t.ship ? usd(t.ship) : 'Free'}</b></div><div><span>Sales tax (NY)</span><b>${usd(t.tax)}</b></div><div class="grand"><span>Total</span><b>${usd(t.total)}</b></div></div></div>
    <div class="sh-foot"><button class="btn btn-y btn-full" data-co="shop">Checkout · ${usd(t.total)}</button></div>`); };
const checkout = (what, planId) => {
  const prof = store.get('profile', {}); const plan = D.plans.find(p => p.id === planId); const pr = plan ? (bill === 'y' ? Math.round(plan.m * .8) * 12 : plan.m) : totals().total;
  open(head(plan ? `Join ${plan.n}` : 'Checkout', 'Demo only: no payment is taken') + `<form class="sh-body" id="coF" novalidate>
    ${plan ? `<div class="sum"><div><span>${plan.n} · ${bill === 'y' ? 'yearly' : 'monthly'}</span><b>${usd(pr)}</b></div><div><span>Joining fee</span><b><s class="dim">$49</s> Free</b></div><div class="grand"><span>Due today</span><b>${usd(pr)}</b></div></div>` : ''}
    <div class="row2"><label class="fl"><span>Full name</span><input id="cN" value="${esc(prof.name || '')}"></label><label class="fl"><span>Email</span><input id="cE" type="email" value="${esc(prof.email || '')}"></label></div>
    ${plan ? '' : '<label class="fl"><span>Shipping address</span><input id="cA" placeholder="Street, City, ZIP"></label>'}
    <h4>Payment</h4><div class="pays"><label class="pay"><input type="radio" name="pay" checked><span><b>${plan ? 'Pay at the front desk' : 'Pick up at GYMX & pay'}</b><small>Cash or card in person</small></span></label>
      <label class="pay dis"><input type="radio" name="pay" disabled><span><b>Credit card · Apple Pay · Google Pay</b><small>Not available in the demo</small></span></label></div>
    <p class="msg" id="coOut" role="alert"></p></form><div class="sh-foot"><button class="btn btn-y btn-full" form="coF">${plan ? 'Start membership' : 'Place order'}</button></div>`);
  $('#coF').onsubmit = e => { e.preventDefault(); const n = $('#cN').value.trim(), em = $('#cE').value.trim(), o = $('#coOut');
    const err = n.length < 3 ? 'Please enter your full name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'Please enter a valid email.' : !plan && $('#cA').value.trim().length < 6 ? 'Please enter your address.' : '';
    if (err) { o.className = 'msg is-err'; o.textContent = err; return; }
    store.set('profile', {...prof, name: n, email: em, ...(plan ? {plan: plan.id} : {})}); if (!plan) { cart = {}; syncCart(); }
    open(head(plan ? 'Welcome to GYMX! 🎉' : 'Order placed ✓') + `<div class="sh-body blank"><span class="big-ok"><svg class="ic"><use href="#i-check"/></svg></span><b>${plan ? `${plan.n} membership reserved` : 'Thanks for your order!'}</b><p class="dim">${plan ? 'Visit the front desk to activate your key card. Your first class is on us.' : 'We’ll email you when it’s ready for pickup.'}</p><p class="dim sm">Demo site: nothing was charged or sent.</p>${plan ? '<button class="btn btn-y" data-book>Book your first class</button>' : ''}</div>`); };
};

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const g = s => e.target.closest(s);
  if (g('[data-close]')) { const go = g('[data-close]').dataset.go; close(); if (go) $('#' + go).scrollIntoView({behavior: 'smooth'}); return; }
  if (g('[data-book]')) { setMenu(false); pickClass(); return; }
  if (g('[data-ctype]')) { const v = g('[data-ctype]').dataset.ctype; pickClass(g('[data-ctype]').classList.contains('is-on') ? null : v); return; }
  if (g('[data-bookc]')) { pickClass(g('[data-bookc]').dataset.bookc); return; }
  if (g('[data-pt]')) { pickClass(null, g('[data-pt]').dataset.pt); return; }
  if (g('[data-prog]')) { const id = g('[data-prog]').dataset.prog; pickClass({bb: 'power', yoga: 'flow', cross: 'wod'}[id]); return; }
  if (g('[data-slot]')) { startSlot(g('[data-slot]').dataset.slot); return; }
  if (g('[data-spot]')) { bk.spot = +g('[data-spot]').dataset.spot; spotMap(); return; }
  const back = g('[data-back]'); if (back) { const b = back.dataset.back; b === 'pick' ? pickClass() : b === 'spot' ? spotMap() : goal(); return; }
  if (g('[data-ticket]')) { ticket(g('[data-ticket]').dataset.ticket); return; }
  if (g('[data-cancel]')) { const c = g('[data-cancel]').dataset.cancel, b = bookings.find(x => x.code === c); if (sheet.querySelector('.steps')) { close(); return; } bookings = bookings.filter(x => x.code !== c); store.set('bookings', bookings); renderDays(); toast('Booking cancelled'); myBookings(); return; }
  if (g('[data-open]')) { setMenu(false); g('[data-open]').dataset.open === 'cart' ? openCart() : myBookings(); return; }
  if (g('[data-day]')) { dayIdx = +g('[data-day]').dataset.day; renderDays(); return; }
  if (g('[data-muscle]')) { muscle = g('[data-muscle]').dataset.muscle; renderX(); return; }
  if (g('[data-ex]')) { exDetail(g('[data-ex]').dataset.ex); return; }
  if (g('[data-bill]')) { bill = g('[data-bill]').dataset.bill; $$('[data-bill]').forEach(b => b.classList.toggle('is-on', b.dataset.bill === bill)); renderPlans(); return; }
  if (g('[data-join]')) { checkout('plan', g('[data-join]').dataset.join); return; }
  if (g('[data-scat]')) { shopCat = g('[data-scat]').dataset.scat; renderShop(); return; }
  if (g('[data-add]')) { const id = g('[data-add]').dataset.add; cart[id] = (cart[id] || 0) + 1; syncCart(); toast('Added to cart'); return; }
  if (g('[data-q]')) { const b = g('[data-q]'); cart[b.dataset.q] += +b.dataset.d; if (cart[b.dataset.q] <= 0) delete cart[b.dataset.q]; syncCart(); openCart(); return; }
  if (g('[data-co]')) { checkout('shop'); return; }
  if (g('[data-goal]')) { goal(); return; }
  if (g('[data-ans]')) { const [k, v] = g('[data-ans]').dataset.ans.split(':'); const a = {...(sheet._ans || {}), [k]: v}; sheet._ans = a; goal(Object.keys(a).length, a); return; }
  if (g('[data-video]')) { open(head('Inside GYMX', 'Studio tour') + `<div class="sh-body"><div class="vid" style="--img:url(${IMG('1540497077202-7c8a3999166f', 1000)})"><span class="pl big"><svg class="ic"><use href="#i-play"/></svg></span></div><p class="dim">The full tour video goes here. 3 floors, 200+ machines, 4 studios, recovery zone and sauna.</p><button class="btn btn-y" data-book>Book a free class</button></div>`); return; }
});
document.addEventListener('click', e => { if (e.target.closest('[data-goal]')) sheet._ans = {}; }, true);

/* ---------- menu, header ---------- */
$('#mnav').innerHTML = $('#nav').innerHTML + '<button data-open="bookings">My bookings</button><button class="btn btn-y" data-book>Book a class</button>';
const drawer = $('#drawer'), ovl = $('#ovl');
function setMenu(on) { drawer.classList.toggle('is-open', on); ovl.classList.toggle('is-open', on); drawer.setAttribute('aria-hidden', !on); }
$('#burger').onclick = () => setMenu(true); ovl.onclick = () => setMenu(false);
drawer.addEventListener('click', e => { if (e.target.closest('a,[data-close-menu]')) setMenu(false); });
addEventListener('scroll', () => $('#hd').classList.toggle('is-stuck', scrollY > 30), {passive: true});
$('#yr').textContent = new Date().getFullYear();

renderDays(); renderX(); renderPlans(); renderShop(); renderRv(); syncCart();
}
