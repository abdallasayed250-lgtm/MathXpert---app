/* Play & Study with Mr. Abdallah: worlds, map, stages, scoring and the link to the sheet. */
{
  const $ = s => document.querySelector(s), app = $('#app'), API = (window.MXGAME || {}).api, KEY = 'playstudy1';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), wait = ms => new Promise(r => setTimeout(r, ms)), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const BLANK = { id: '', token: '', me: null, best: {}, pts: {}, queue: [], seen: {}, used: {} };
  let S = { ...BLANK, mute: false };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage blocked: play without it */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* same */ } };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- worlds and stages ---------- */
  const WORLDS = [
    { k: 'S', br: 'Statics', title: 'Sky Harbour', img: 'statics', c: '#2b3f8c', boss: 'Craneback' },
    { k: 'D', br: 'Dynamics', title: 'Turbo Canyon', img: 'dynamics', c: '#8c2430', boss: 'Rocket Rex' },
    { k: 'C', br: 'Calculus', title: 'Curve Peaks', img: 'calculus', c: '#4a2ea8', boss: 'Sine Serpent' },
    { k: 'A', br: 'Algebra', title: 'Omega Citadel', img: 'algebra', c: '#12605e', boss: 'Trihydra' },
    { k: 'G', br: 'Solid Geometry', title: 'Crystal Orbit', img: 'solid', c: '#123a7a', boss: 'Prisma' },
    { k: 'K', br: 'School Subjects', title: 'Knowledge City', img: 'subjects', c: '#7a4a12', more: 1, sub: 'Arabic, history, religion, chemistry, physics, English' },
    { k: 'Q', br: 'Brain Games', title: 'Mind Lab', img: 'brain', c: '#5a1a7a', more: 1, sub: 'IQ, stories, real life, Did you know?' }];
  const KIND = {
    bridge: ['Build the bridge', 'Each right answer lays one plank. The questions get harder as he goes.'], riddle: ['The thinker’s chest', 'Four questions, almost no calculation. They test what you really understand.'], match: ['Wire the lights', 'Connect each term to its meaning and light the four lamps.'], lab: ['Try it yourself', 'Put Mr. Abdallah in the right place and watch what happens.'],
    vault: ['Crack the vault', 'Work out three numbers. Each one opens a lock.'], repair: ['Fix the machine', 'Put the solution in order, then find the wrong line.'], boss: ['Boss fight', 'Every right answer hits the boss. Every wrong one hits you.'] };
  Object.assign(KIND, { subject: ['Cross with answers', 'Five questions, from easy to hard. A wrong one shows you the right answer, then comes back before the end.'], iq: ['IQ test', 'Five puzzles. No formulas, only thinking. A wrong one shows you the right answer, then comes back before the end.'],
    story: ['Story problems', 'Five situations from real life. Read, think, then choose.'], guess: ['Did you know?', 'Guess first! A wrong guess costs no lives. The right answer and its reason appear under it.'] });
  const nameOf = s => s.sec ? s.sec.t : s.lab ? GAMES.find(g => g.id === s.lab).name : KIND[s.kind][0];
  const ico = d => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const SYM = { riddle: ico('M10 12a6 6 0 1 1 8 6c-2 1-2 2-2 4M16 27v.1'), bridge: ico('M3 12h26M7 12v9M16 12v9M25 12v9M3 21Q16 9 29 21'), match: ico('M7 9h3c8 0 4 14 12 14h3M7 23h3c3 0 4-2 5-5M18 13c1-3 2-4 4-4h3'), lab: ico('M4 22h24M16 22l-5 7h10zM8 22v-8h7v8'), vault: ico('M8 15h16v12H8zM11 15v-4a5 5 0 0 1 10 0v4M16 20v3'), repair: ico('M6 8h20M6 16h14M6 24h9M22 24l3 3 5-7'), boss: ico('M6 11l7 4M26 11l-7 4M9 19v2M23 19v2M9 27q7-6 14 0') };
  Object.assign(SYM, { subject: ico('M16 9C12 6 8 6 5 7v17c3-1 7-1 11 2 4-3 8-3 11-2V7c-3-1-7-1-11 2zM16 9v17'), iq: ico('M12 27h8M12 22c0-3-4-5-4-10a8 8 0 0 1 16 0c0 5-4 7-4 10z'), story: ico('M5 7h22v14H15l-6 5v-5H5zM10 12h12M10 16h8'), guess: ico('M16 5l3 8 8 3-8 3-3 8-3-8-8-3 8-3z') });
  const stagesOf = (w, ci) => { const c = BANK[w.br][ci]; if (c.sec) return c.sec.map((sec, i) => ({ w, ci, i, kind: sec.how || c.how || 'subject', id: `${w.k}${ci + 1}-${i + 1}`, lab: null, sec })); const l = ['bridge', 'match', 'riddle', ...(c.lab || []).map(() => 'lab'), 'vault', 'repair', 'boss']; let n = 0; return l.map((kind, i) => ({ w, ci, i, kind, id: `${w.k}${ci + 1}-${i + 1}`, lab: kind === 'lab' ? c.lab[n++] : null })); };
  const line = w => BANK[w.br].flatMap((_, ci) => stagesOf(w, ci)), stars = id => S.best[id] || 0;
  const cfg = () => ({ round: '1', focus: '', mult: 1, open: [], closed: [], missions: [], mode: 'Free', boss: 20, ...(S.me?.cfg || {}) });
  const isOpen = (st, list) => { const c0 = cfg(); if (c0.all) return true; if (c0.closed.includes(st.id)) return false; if (stars(st.id) || c0.open.includes(st.id) || c0.missions.some(m => m.levels.includes(st.id))) return true; if (c0.mode === 'Teacher') return c0.focus === st.w.k + (st.ci + 1) || c0.open.includes(st.w.k + (st.ci + 1)); if (st.i === 0) { const ch = st.w.k + (st.ci + 1); if (st.ci === 0 || st.w.more || cfg().focus === ch || cfg().open.includes(ch)) return true; } const j = list.findIndex(x => x.id === st.id); return j > 0 && stars(list[j - 1].id) > 0; };
  const worldStars = w => line(w).reduce((a, s) => a + stars(s.id), 0), allStars = () => WORLDS.reduce((a, w) => a + worldStars(w), 0);
  const RANKS = [[0, 'Beginner'], [15, 'Apprentice'], [60, 'Solver'], [150, 'Expert'], [300, 'Master'], [500, 'Legend']], rankOf = n => RANKS.filter(r => n >= r[0]).pop()[1];
  const worlds = () => { const b = cfg().branches; return WORLDS.filter(w => !b || b.includes(w.br)); };

  /* ---------- sound ---------- */
  let ac; const tone = (f, t, d = .14, type = 'sine', v = .12) => { if (S.mute) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02); } catch { /* no sound */ } };
  const snd = { tap: () => tone(520, 0, .06, 'triangle', .06), ok: () => [660, 880, 1180].forEach((f, i) => tone(f, i * .07, .2, 'triangle')), no: () => [240, 180].forEach((f, i) => tone(f, i * .12, .24, 'sawtooth', .06)), hit: () => { tone(120, 0, .25, 'square', .1); tone(70, .05, .3, 'sawtooth', .1); }, win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .35, 'triangle')) };

  /* ---------- sheet link ---------- */
  const call = async (action, payload = {}) => { const r = await fetch(API, { method: 'POST', body: JSON.stringify({ action, id: S.id, token: S.token, payload }) }), d = await r.json(); if (!d.ok) throw Object.assign(new Error(d.error), { said: true, code: d.code }); return d.data; };
  let busy = false;
  /* finished stages wait here until the sheet has them, so nothing is lost without internet */
  const flush = async () => { if (!API || !S.me || busy) return; busy = true; try { while (S.queue.length) { const job = S.queue[0]; try { S.me.total = (await call('save', job)).total; } catch (e) { if (!e.said || ['busy', 'auth'].includes(e.code)) return; job.fail = (job.fail || 0) + 1; if (e.code !== 'bad' && job.fail < 5) { keep(); return; } } S.queue = S.queue.filter(j => j.uid !== job.uid); keep(); } } catch { /* later */ } finally { busy = false; } };
  addEventListener('online', flush); setInterval(() => { if (S.queue.length) flush(); }, 40000); let asked = Date.now();
  document.addEventListener('visibilitychange', () => { if (document.hidden || !API || !S.me || Date.now() - asked < 60000) return; asked = Date.now(); flush().then(() => call('login')).then(m => { take(m); if ($('.worlds')) hub(); }).catch(() => { /* offline: keep what is here */ }); });
  const total = () => Object.values(S.pts).reduce((a, b) => a + b, 0);
  /* every stage that ends is sent once: the score and each question with the student's own answer */
  const send = (s, st, o) => { if (!API) return; S.queue.push({ uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), game: s.id, chapter: s.kind === 'quiz' ? 'Class quiz' : BANK[s.w.br][s.ci].n, kind: s.kind === 'quiz' ? 'Class quiz' : nameOf(s), secs: Math.round((Date.now() - st.t0) / 1000), answers: st.ans, ...o }); st.sent = true; keep(); flush(); };
  const record = (id, score, n) => { S.best[id] = Math.max(stars(id), n); const c = cfg(), m = c.focus && id.startsWith(c.focus + '-') ? c.mult || 1 : 1, was = S.pts[id] || 0, w = WORLDS.find(x => x.k === id[0]), boss = w && line(w).find(x => x.id === id)?.kind === 'boss' ? c.boss : 0, day = new Date().toLocaleDateString('en-CA'), mis = c.missions.some(x => x.bonus && x.until >= day && x.levels.includes(id)) ? 10 : 0; S.pts[id] = Math.max(was, score * m + boss + mis); keep(); return S.pts[id] - was; };
  let cur = null;
  const note = (q, g, a, ok, lv) => { if (!cur) return; const now = Date.now(); cur.ans.push({ q: String(q).replace(/<[^>]*>/g, '').slice(0, 300), g: String(g ?? '').slice(0, 80), a: String(a ?? '').slice(0, 80), ok: !!ok, lv: lv || '', t: Math.round((now - cur.tq) / 1000) }); cur.tq = now; };

  /* ---------- screens ---------- */
  let raf = 0, gone = 0;
  const screen = (html, img, cls = '') => { cancelAnimationFrame(raf); gone++; document.body.className = cls; const bg = $('#bg'), src = img ? `url(img/w-${img}.webp)` : ''; if (bg.dataset.s !== src) { bg.dataset.s = src; bg.style.backgroundImage = src; } app.innerHTML = html; scrollTo(0, 0); };
  const on = (sel, f) => app.querySelectorAll(sel).forEach(b => { b.onclick = e => { snd.tap(); f(b, e); }; });
  const three = (s, run = false) => window.T3?.sync(s, run);
  const star3 = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<img src="img/${i < n ? 'star' : 'star0'}.webp" alt="">`).join('')}</span>`;
  const hero = (pose, s = 1) => guy(100, 192, { pose, s, flip: true });

  const GROUPS = (window.MXGAME || {}).groups || ['Haram', 'Hadaba', 'Maadi'], GRADES = ['3rd Secondary', '2nd Secondary', '1st Secondary'];
  const digits = v => String(v).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, ''), phoneOf = v => { let d = digits(v).replace(/^(00)?20(?=1)/, '0'); if (/^1[0125]\d{8}$/.test(d)) d = '0' + d; return /^01[0125]\d{8}$/.test(d) ? d : ''; };
  const cover = (inner, small) => { screen(`<div class="cover ${small ? 'small' : ''}"><svg class="toy" viewBox="0 0 200 200" role="img" aria-label="Mr. Abdallah">${hero('wave')}</svg><h1>Play &amp; Study</h1><p class="with">with Mr. Abdallah</p>${inner}</div>`, 'statics', 'dim'); const t = $('.toy'); window.T3?.toy(t); three(t); };
  const box = (id, label, more = '') => `<label for="${id}">${label}</label><input class="in" id="${id}" ${more}>`;
  const choose = (name, list, v) => `<div class="pick" role="radiogroup" aria-label="${name}">${list.map(x => `<button type="button" role="radio" aria-checked="${v === x}" class="${v === x ? 'sel' : ''}" data-n="${name}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  const enter = (d, fresh_) => { if (S.id !== d.id) S = { ...BLANK, mute: S.mute }; S.id = d.id; S.token = d.token; take(d.home); hub(); if (fresh_) toast(`Welcome, ${d.home.name.split(' ')[0]}!`); };
  const go = async (b, text, f, er) => { const was = b.textContent; b.disabled = true; b.textContent = text; try { await f(); } catch (x) { b.disabled = false; b.textContent = was; er(x.said ? x.message : 'No connection. Check the internet and try again.', x.code); } };

  const login = (err = '') => {
    cover(`<p>Seven worlds. ${WORLDS.reduce((a, w) => a + line(w).length, 0)} stages. Maths, your school subjects and brain games.</p><form id="f" class="panel"><button class="btn" id="new" type="button">Create my account</button><h2 class="or">I already have an account</h2>${box('ph', 'Mobile number', 'inputmode="tel" autocomplete="tel" maxlength="16"')}${box('pin', '4-digit PIN', 'type="password" inputmode="numeric" maxlength="4" autocomplete="current-password"')}<p class="err" role="alert">${esc(err)}</p><button class="btn line" type="submit">Sign in</button></form>`);
    on('#new', () => register()); const er = m => { app.querySelector('.err').textContent = m; };
    $('#f').onsubmit = e => {
      e.preventDefault(); const phone = phoneOf($('#ph').value), pin = digits($('#pin').value); if (!phone) return er('Write a correct mobile number, like 01012345678.'); if (pin.length !== 4) return er('Your PIN has 4 digits.');
      if (!API) return er('Create your account first.'); go(e.submitter || $('#f [type=submit]'), 'Signing in…', async () => enter(await call('signin', { phone, pin })), er);
    };
  };

  /* three short steps: who you are, your class, your PIN */
  const register = (d = { mine: '', group: '', grade: '' }, step = 1, err = '') => {
    const steps = `<p class="sub">Step ${step} of 3</p>`, body = step === 1
      ? `<h2>Who are you?</h2>${box('name', 'Full name (three names)', `dir="auto" autocomplete="name" maxlength="70" value="${esc(d.name)}"`)}${box('ph', 'Your mobile number', `inputmode="tel" autocomplete="tel" maxlength="16" placeholder="01012345678" value="${esc(d.phone)}"`)}`
      : step === 2 ? `<h2>Are you a student with Mr. Abdallah?</h2>${choose('mine', ['Yes', 'No'], d.mine)}${d.mine === 'Yes' ? `<p class="lab">Where is your group?</p>${choose('group', GROUPS, d.group)}` : ''}${d.mine ? `<p class="lab">Your grade</p>${choose('grade', GRADES, d.grade)}` : ''}${d.mine === 'No' ? box('school', 'Your school', `dir="auto" maxlength="60" value="${esc(d.school)}"`) + box('area', 'Your area', `dir="auto" maxlength="40" placeholder="Like: Dokki, Giza" value="${esc(d.area)}"`) : ''}`
      : `<h2>Choose a 4-digit PIN</h2><p>You need it to sign in on another phone. Do not share it.</p>${box('pin', 'PIN', 'type="password" inputmode="numeric" maxlength="4" autocomplete="new-password"')}${box('pin2', 'Type it again', 'type="password" inputmode="numeric" maxlength="4" autocomplete="new-password"')}<label class="chk"><input type="checkbox" id="agree"> <span>Mr. Abdallah may keep my name, number and game results to follow my level and contact me about my study. If I am under 18, my parent agrees.</span></label>`;
    cover(`<form id="f" class="panel">${steps}${body}<p class="err" role="alert">${esc(err)}</p><button class="btn" type="submit">${step === 3 ? 'Start playing' : 'Next'}</button><button class="btn line" id="prev" type="button">Back</button></form>`, true);
    const get = () => { ['name', 'school', 'area'].forEach(k => { const x = $('#' + k); if (x) d[k] = x.value.replace(/\s+/g, ' ').trim(); }); if ($('#ph')) d.phone = $('#ph').value; }, er = (m, code) => { if (code === 'exists') { login(m); $('#ph').value = d.phone; return; } app.querySelector('.err').textContent = m; };
    on('[data-n]', b => { get(); d[b.dataset.n] = b.dataset.v; register(d, step); }); on('#prev', () => { get(); step > 1 ? register(d, step - 1) : login(); });
    $('#f').onsubmit = e => {
      e.preventDefault(); get();
      if (step === 1) { if (d.name.split(' ').filter(w => w.length > 1).length < 3) return er('Write your full name: first, father and family name.'); if (!phoneOf(d.phone)) return er('Write a correct mobile number, like 01012345678.'); d.phone = phoneOf(d.phone); return register(d, 2); }
      if (step === 2) { if (!d.mine) return er('Choose Yes or No.'); if (d.mine === 'Yes' && !d.group) return er('Choose your group.'); if (!d.grade) return er('Choose your grade.'); if (d.mine === 'No' && (!d.school || !d.area)) return er('Write your school and your area.'); return register(d, 3); }
      const pin = digits($('#pin').value); if (pin.length !== 4) return er('Your PIN must have 4 digits.'); if (pin !== digits($('#pin2').value)) return er('The two PINs are different.'); if (!$('#agree').checked) return er('Tick the box to continue.');
      const p = { name: d.name, phone: d.phone, mine: d.mine === 'Yes', group: d.mine === 'Yes' ? d.group : '', grade: d.grade, school: d.mine === 'Yes' ? '' : d.school, area: d.mine === 'Yes' ? '' : d.area, pin, agree: true };
      if (!API) return enter({ id: 'local', token: '', home: { name: p.name, grade: p.grade, group: p.group } }, true);
      go($('#f .btn'), 'Creating your account…', async () => enter(await call('register', p), true), er);
    };
  };
  const take = m => { S.me = m; if (!S.queue.length && m.pts) S.pts = {}; for (const [k, v] of Object.entries(m.pts || {})) S.pts[k] = Math.max(S.pts[k] || 0, v); for (const [k, v] of Object.entries(m.stars || {})) S.best[k] = Math.max(S.best[k] || 0, v); keep(); };

  const find = id => { const w = WORLDS.find(x => x.k === id[0]); return w && line(w).find(s => s.id === id); };
  const hub = () => {
    const n = allStars(), nx = RANKS.find(r => r[0] > n), f = cfg().focus;
    screen(`<div class="bar"><span dir="auto">${esc(S.me.name)}</span><span class="acts"><button type="button" id="snd">${S.mute ? 'Sound on' : 'Sound off'}</button><button type="button" id="out">Sign out</button></span></div>
      <div class="me"><div><p class="rk">${rankOf(n)}</p><p class="big"><img src="img/star.webp" alt="Stars">${n}</p><p>${total()} points${nx ? `. ${nx[0] - n} stars to ${nx[1]}` : ''}</p><button class="btn line" id="ranks" type="button">Ranking and rewards</button><button class="btn line" id="meet" type="button">See him in 3D</button></div><svg class="toy" viewBox="0 0 200 200" role="img" aria-label="Mr. Abdallah">${hero('thumbs')}</svg></div>
      ${cfg().missions.map(m => { const l = m.levels.map(find).filter(Boolean), d = l.filter(s => stars(s.id)).length, on_ = m.bonus && m.until >= new Date().toLocaleDateString('en-CA'); return l.length ? `<div class="mission ${d === l.length ? 'full' : ''}"><h2>${d === l.length ? 'Mission done!' : 'Mission from Mr. Abdallah'}</h2>${m.note ? `<p dir="auto">${esc(m.note)}</p>` : ''}<p class="sub">${d} of ${l.length} done${on_ ? `. +10 points each until ${m.until.split('-').reverse().slice(0, 2).join('/')}` : ''}</p>${l.map(s => `<button type="button" data-m="${s.id}" class="${stars(s.id) ? 'ok' : ''}"><span><b dir="auto">${nameOf(s)}</b>${BANK[s.w.br][s.ci].n}</span>${stars(s.id) ? star3(stars(s.id)) : '<i>Play</i>'}</button>`).join('')}</div>` : ''; }).join('')}
      ${S.me.questions?.length ? '<button class="btn" id="quiz" type="button">Today’s class quiz</button>' : ''}
      ${[0, 1].map(more => { const W = worlds().filter(w => !!w.more === !!more); return W.length ? `<h2>${more ? 'Beyond maths' : 'Maths worlds'}</h2><div class="worlds">${W.map(w => { const l = line(w), d = l.filter(s => stars(s.id)).length; return `<button type="button" class="world" data-w="${w.k}" style="background-image:url(img/c-${w.img}.webp)"><span class="wt"><b>${w.title}</b><span>${w.sub || w.br}${f.startsWith(w.k) ? ', class of this week' : ''}</span></span><span class="wp"><i style="width:${d / l.length * 100}%"></i></span><span class="wn">${d} of ${l.length} stages</span></button>`; }).join('')}</div>` : ''; }).join('')}`, 'solid', 'dim');
    const t = $('.toy'); window.T3?.toy(t, () => { t.innerHTML = hero('cheer'); setTimeout(() => { if (t.isConnected) t.innerHTML = hero('thumbs'); }, 1500); }); three(t);
    on('[data-w]', b => map(WORLDS.find(w => w.k === b.dataset.w))); on('[data-m]', b => { const s = find(b.dataset.m); map(s.w, s.id); if (isOpen(s, line(s.w))) intro(s); }); on('#ranks', ranks); on('#meet', meet); on('#quiz', () => classQuiz()); on('#snd', () => { S.mute = !S.mute; keep(); hub(); });
    on('#out', async b => { if (S.queue.length) { await flush(); if (S.queue.length) { b.textContent = 'Scores not sent yet'; return; } } S = { ...BLANK, mute: S.mute }; keep(); login(); });
  };

  /* the 3D figure on its own: drag to turn him, tap a button to make him move */
  const meet = () => {
    const L = [['stand', 'Stand'], ['wave', 'Wave'], ['walk', 'Walk'], ['cheer', 'Jump'], ['dance', 'Dance'], ['think', 'Think'], ['push', 'Push'], ['fly', 'Balance']];
    screen(`<div class="bar"><button id="back" type="button">Back</button></div><div class="meet"><h1>Mr. Abdallah</h1><p class="note">${solid() ? 'Drag him with your finger to turn him around.' : 'This phone can not show 3D, so you see the pictures.'}</p><svg class="toy" viewBox="0 0 200 230" role="img" aria-label="Mr. Abdallah in 3D">${guy(100, 214, { s: 1, pose: 'wave' })}</svg><div class="moves">${L.map(([k, n]) => `<button type="button" data-p="${k}" class="${k === 'wave' ? 'sel' : ''}">${n}</button>`).join('')}</div></div>`, 'solid', 'dim');
    const t = $('.toy'); window.T3?.toy(t); three(t); on('#back', hub); on('[data-p]', b => { t.innerHTML = guy(100, 214, { s: 1, pose: b.dataset.p }); three(t); document.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('sel', x === b)); });
  };

  /* the map runs from the bottom up; nodes swing left and right along a rope */
  const map = (w, focusId) => {
    const l = line(w), cur = focusId ? l.find(s => s.id === focusId) : l.find(s => !stars(s.id) && isOpen(s, l)) || l[l.length - 1], gap = w.more ? 136 : 104, gate = 118; let y = 90; const pos = [], gates = [];
    BANK[w.br].forEach((c, ci) => { gates.push([ci, y]); y += gate; stagesOf(w, ci).forEach(s => { pos.push([s, 50 + 27 * Math.sin(pos.length * 1.05), y]); y += gap; }); }); const H = y + 40, Y = v => H - v;
    const pts = pos.map(([, x, v]) => [x * 4, Y(v)]), d = pts.map((p, i) => i ? `C${pts[i - 1][0]} ${pts[i - 1][1] - 46} ${p[0]} ${p[1] + 46} ${p[0]} ${p[1]}` : `M${p[0]} ${p[1]}`).join('');
    screen(`<div class="bar stick"><button type="button" id="back">Worlds</button><b>${w.title}</b><span class="cnt"><img src="img/star.webp" alt="Stars">${worldStars(w)}</span></div>
      ${w.more ? `<div class="jump">${gates.map(([ci]) => `<button type="button" data-g="${ci}">${BANK[w.br][ci].n}</button>`).join('')}</div>` : ''}<div class="map" style="height:${H}px"><svg class="rope" viewBox="0 0 400 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#0b1026" stroke-opacity=".55" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe3a8" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 15"/></svg>
      ${gates.map(([ci, v]) => `<div class="gate" style="top:${Y(v) - 34}px"><b>${BANK[w.br][ci].n}</b><span>Chapter ${ci + 1}${cfg().focus === w.k + (ci + 1) ? `, points × ${cfg().mult}` : ''}</span></div>`).join('')}
      ${pos.map(([s, x, v]) => { const o = isOpen(s, l), n = stars(s.id), img = !o ? 'nodeoff' : s.kind === 'boss' ? 'nodeboss' : n ? 'nodedone' : s.kind === 'lab' ? 'nodelab' : 'nodeon'; return `<button type="button" class="node${s.id === cur.id ? ' cur' : ''}" style="left:${x}%;top:${Y(v)}px" data-s="${s.id}" ${o ? '' : 'aria-disabled="true"'} aria-label="${nameOf(s)}, chapter ${s.ci + 1}${o ? `, ${n} of 3 stars` : ', locked'}"><img src="img/${img}.webp" alt="">${o ? `<i>${SYM[s.kind]}</i>` : '<img class="lk" src="img/lock.webp" alt="">'}${n ? star3(n) : ''}${s.sec ? `<em dir="auto">${s.sec.t}</em>` : ''}</button>`; }).join('')}
      <svg class="walker" viewBox="0 0 200 200" style="left:calc(${pos.find(p => p[0].id === cur.id)[1]}% + ${pos.find(p => p[0].id === cur.id)[1] > 50 ? -84 : 84}px);top:${Y(pos.find(p => p[0].id === cur.id)[2]) + 34}px" aria-hidden="true">${guy(100, 190, { pose: 'stand', flip: pos.find(p => p[0].id === cur.id)[1] <= 50 ? false : true })}</svg></div>`, w.img, 'mapbg');
    on('[data-g]', b => app.querySelectorAll('.gate')[+b.dataset.g].scrollIntoView({ block: 'end', behavior: calm ? 'auto' : 'smooth' })); on('#back', hub); three($('.walker')); $('.node.cur').scrollIntoView({ block: 'center' });
    on('[data-s]', b => { const s = l.find(x => x.id === b.dataset.s); if (b.getAttribute('aria-disabled')) { snd.no(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast(cfg().closed.includes(s.id) ? 'Mr. Abdallah has not opened this stage yet.' : cfg().mode === 'Teacher' ? 'Mr. Abdallah opens this stage when it is time.' : 'Finish the stage before it first.'); return; } intro(s); });
  };
  const toast = m => { $('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 1900); };
  const intro = s => {
    const [n, t] = KIND[s.kind], c = BANK[s.w.br][s.ci], lab = s.lab && GAMES.find(g => g.id === s.lab), d = document.createElement('dialog'); d.className = 'pop';
    d.innerHTML = `${s.kind === 'boss' ? `<img class="face" src="img/boss-${s.w.img}-idle.webp" alt="${s.w.boss}">` : ''}<h2>${s.kind === 'boss' ? `${n}: ${s.w.boss}` : lab ? lab.name : s.sec ? s.sec.t : n}</h2><p class="sub">${c.n}</p><p>${lab ? lab.blurb : t}</p>${star3(stars(s.id))}<button class="btn" type="button" autofocus>Play</button><button class="btn line" type="button">Not now</button>`;
    document.body.append(d); const [a, b] = d.querySelectorAll('button'), end = () => { d.close(); d.remove(); }; a.onclick = () => { snd.tap(); end(); run(s); }; b.onclick = end; d.oncancel = () => d.remove(); d.showModal();
  };
  const run = s => ({ bridge, match, riddle, lab, vault, repair, boss, subject: five, iq: five, story: five, guess: five }[s.kind])(s);

  /* ---------- shared stage shell ---------- */
  const shell = (s, steps, scene) => {
    const st = cur = { hearts: 3, hint: 1, done: 0, log: [], lost: 0, hinted: 0, ans: [], t0: Date.now(), tq: Date.now() };
    screen(`<div class="bar"><button type="button" id="back">Map</button><span class="prog" role="progressbar" aria-label="Progress"><i></i></span><span class="hp" aria-label="Lives"></span></div><div class="scene">${scene}</div><div id="panel" class="panel"></div>`, s.w.img, s.kind === 'lab' ? 'play labbg' : 'play');
    on('#back', () => { if (st.ans.length && !st.sent) send(s, st, { won: false, left: true, score: 0 }); map(s.w, s.id); });
    st.paint = () => { const h = $('.hp'); if (!h) return; h.innerHTML = [0, 1, 2].map(i => `<img src="img/heart.webp" class="${i < st.hearts ? '' : 'off'}" alt="">`).join(''); h.setAttribute('aria-label', `${st.hearts} lives`); $('.prog i').style.width = st.done / steps * 100 + '%'; };
    st.hurt = () => { st.hearts--; st.lost++; st.log.push('x'); st.paint(); snd.no(); $('.scene').classList.remove('shake'); void $('.scene').offsetWidth; $('.scene').classList.add('shake'); };
    st.good = () => { st.done++; st.log.push(1); st.paint(); snd.ok(); };
    st.finish = () => { const score = Math.max(6, 30 - 6 * st.lost - 3 * st.hinted); result(s, st.hearts > 0, score, score >= 27 ? 3 : score >= 20 ? 2 : 1, st); };
    st.paint(); return st;
  };
  const solution = q => `<ol class="sol">${q.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  /* ---- choosing questions: easy to hard, spread over all the ideas of the chapter, and never the same one twice ----
     S.used counts how often each idea came up, S.seen keeps a short mark of every question already asked. */
  const mark = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const LV = {}, probe = f => { for (let i = 0; i < 9; i++) { const q = fresh(f); if (q) return q; } };
  const ideas = (br, ci) => LV[br + ci] ||= (() => { const c = BANK[br][ci], n = c.t.length, key = br[0] + ci; const calc = c.t.map((f, i) => { const q = probe(f); return { key: key + 't' + i, i, f, num: q.num, bug: !!q.b, ord: c.o.includes(i + 1), lv: q.h ? 4 : i < 2 ? 1 : i < Math.ceil(n * .6) ? 2 : 3 }; }); const br_ = (BRAIN[c.n] || []).map((x, i) => ({ key: key + 'b' + i, i, brain: x, lv: x[0] })); return { calc, brain: br_ }; })();
  const make = d => { if (!d.brain) return fresh(d.f); const [, q, a, w1, w2, w3, why] = d.brain, o = mix([a, w1, w2, w3]); return { q, o, k: o.indexOf(a), ans: a, s: [why], think: true, num: false }; };
  const seen = q => S.seen[mark(q.q + (q.f || ''))];
  /* picks one idea: the least used first, then the nearest level. An idea with nothing new left gives way to the next one. */
  const draw1 = (pool, lv, taken) => {
    const u = d => (S.used[d.key] || 0) * 1.6 + Math.abs(d.lv - lv), list = mix(pool).sort((a, b) => taken.has(a.key) - taken.has(b.key) || u(a) - u(b)); let q, d;
    search: for (d of list) for (let i = 0; i < (d.brain ? 1 : 40); i++) { const x = make(d); if (!x) continue; q = x; if (!seen(q)) break search; }
    if (seen(q)) { d = list[0]; q = make(d) || q; }
    taken.add(d.key); S.used[d.key] = (S.used[d.key] || 0) + 1; S.seen[mark(q.q + (q.f || ''))] = 1; q.lv = d.lv; return q;
  };
  /* 'brain' gives a written understanding question while there is one he has not met, then a calculation with new numbers */
  const dealer = (s, filter = () => true) => { const { calc, brain } = ideas(s.w.br, s.ci), taken = new Set(); return (lv, kind = 'calc', extra = () => true) => { const b = kind === 'brain' ? brain.filter(d => !S.seen[mark(d.brain[1])]) : [], p = b.length ? b : calc.filter(d => filter(d) && extra(d)), q = draw1(p.length ? p : calc, lv, taken); keep(); return q; }; };
  /* a whole stage of questions, dealt first and then put in order from easy to hard; a wrong answer brings another one of the same level */
  const deck = (next, plan) => { const qs = plan.map(p => next(...p)).sort((a, b) => a.lv - b.lv); let last = -1; return st => { if (st.done > last) { last = st.done; return qs[last]; } const old = qs[last]; return next(old.lv, old.think ? 'brain' : 'calc'); }; };
  const level = q => q.lv ? `<span class="lv">${q.think && !q.fact ? 'Think' : ['', 'Easy', 'Medium', 'Strong', 'Challenge'][q.lv]}<b>${'●'.repeat(q.lv)}${'○'.repeat(4 - q.lv)}</b></span>` : '';
  const ask = (q, st, title) => new Promise(res => {
    const p = $('#panel'), me = gone; window.MXTEST = q; p.innerHTML = `${title ? `<p class="sub">${title}${level(q)}</p>` : ''}<p class="q" dir="auto">${esc(q.q)}</p>${q.f || ''}<div class="opts${q.o.some(o => o.length > 24) ? ' one' : ''}">${q.o.map((o, j) => `<button type="button" data-j="${j}" dir="auto">${esc(o)}</button>`).join('')}</div>${st.hint ? '<button class="hint" type="button"><img src="img/bulb.webp" alt="">Hint: remove two answers</button>' : ''}`;
    const h = p.querySelector('.hint'); if (h) h.onclick = () => { snd.tap(); st.hint--; st.hinted++; mix([0, 1, 2, 3].filter(j => j !== q.k)).slice(0, 2).forEach(j => { p.querySelector(`[data-j="${j}"]`).disabled = true; }); h.remove(); };
    p.querySelectorAll('.opts button').forEach(b => { b.onclick = () => { const j = +b.dataset.j, ok = j === q.k; q.given = q.o[j]; p.querySelectorAll('.opts button').forEach((x, i) => { x.disabled = true; if (i === q.k) x.classList.add('ok'); else if (i === j) x.classList.add('no'); }); h?.remove(); if (gone === me) res(ok); }; });
  });
  const pad = (q, st, title) => new Promise(res => {
    const p = $('#panel'), me = gone; let v = ''; window.MXTEST = q; p.innerHTML = `${title ? `<p class="sub">${title}${level(q)}</p>` : ''}<p class="q">${esc(q.q)}</p>${q.f || ''}<output class="lcd" aria-live="polite"></output><div class="keys">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '.'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="del" class="w">Delete</button><button type="button" data-k="ok" class="w go">Enter</button></div>`;
    const o = p.querySelector('.lcd'), show = () => { o.innerHTML = `<b>${v || '&nbsp;'}</b><span>${esc(q.u || '')}</span>`; }; show();
    const key = k => { if (k === 'del') v = v.slice(0, -1); else if (k === 'ok') { const x = parseFloat(v.replace('−', '-')); if (Number.isNaN(x)) return; q.given = v; removeEventListener('keydown', kb); p.querySelectorAll('button').forEach(b => { b.disabled = true; }); if (gone === me) res(Math.abs(x - q.val) <= Math.max(.011, Math.abs(q.val) * .001)); return; } else if (k === '−') v = v.startsWith('−') ? v.slice(1) : '−' + v; else if (k === '.' ? !v.includes('.') : v.length < 9) v += k; show(); };
    const kb = e => { if (gone !== me) return removeEventListener('keydown', kb); const k = e.key === '-' ? '−' : e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'ok' : e.key; if (/^([0-9.−]|del|ok)$/.test(k)) { e.preventDefault(); key(k); } }; addEventListener('keydown', kb);
    p.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { snd.tap(); key(b.dataset.k); }; });
  });
  const tell = (ok, q, last, extra = '') => new Promise(res => { note(q.q, q.given, q.want || q.ans, ok, q.lv); const p = $('#panel'), me = gone, r = document.createElement('div'); r.className = 'res ' + (ok ? 'yes' : 'nope'); r.setAttribute('role', 'status'); r.innerHTML = `<b>${ok ? pickWord() : 'Not this time'}</b>${extra}${ok ? '' : q.ar ? `<p dir="rtl">الإجابة الصحيحة: ${esc(q.ans)}</p>` : `<p>Right answer: ${esc(q.ans)}${/[.!?]$/.test(q.ans) ? '' : '.'}</p>`}${q.think ? `<p dir="auto">${esc(q.s[0])}</p>` : ok && !q.open ? `<details><summary>Show the solution</summary>${solution(q)}</details>`  : solution(q)}<button class="btn" type="button">${last ? 'Finish' : 'Next'}</button>`; p.append(r); r.querySelector('.btn').onclick = () => { snd.tap(); if (gone === me) res(); }; r.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); });
  const pickWord = () => pick(['Correct!', 'Right on!', 'Well solved!', 'Exactly!']);

  /* ---------- 1. bridge ---------- */
  const bridge = async s => {
    const n = 5, X = i => 62 + i * 55, draw = (k, x, pose, oops) => `${group(18, 176, 0, m3('cliff', { w: 96, h: 150, t: s.w.k, id: 'a' + s.w.k }))}${group(388, 176, 0, m3('cliff', { w: 96, h: 150, t: s.w.k, id: 'b' + s.w.k }))}${[0, 1, 2, 3, 4].map(i => group(X(i) + 31, 176, 0, m3('plank', { w: 53, on: i < k }))).join('')}${group(362, 176, 0, m3('flag'))}${guy(x, 176, { s: .72, pose, flip: true, oops })}`;
    const st = shell(s, n, `<svg id="sv" viewBox="0 0 400 250" role="img" aria-label="Mr. Abdallah crosses a bridge">${solid() ? draw(0, 34, 'think') : guy(34, 176, { s: .72 })}</svg>`), sv = $('#sv'), me = gone, next = deck(dealer(s), [[1], [2, 'brain'], [2], [3], [3]]); three(sv); let k = 0, x = 34;
    const paint = (pose, oops) => { sv.innerHTML = draw(k, x, pose, oops); three(sv); };
    while (st.done < n && st.hearts > 0) {
      paint('think'); const q = next(st), ok = await ask(q, st, `Plank ${st.done + 1} of ${n}`); if (gone !== me) return;
      if (ok) { st.good(); k++; paint('stand'); setTimeout(() => { if (gone !== me) return; x = k === n ? 384 - 60 + 12 : X(k - 1) + 31; paint('stand'); }, 420); if (k === n) setTimeout(() => { if (gone === me) paint('cheer'); }, 1500); } else { st.hurt(); paint('stand', true); }
      await tell(ok, q, st.done === n || !st.hearts); if (gone !== me) return;
    }
    st.finish();
  };

  /* ---------- five fixed questions: school subjects, IQ, stories, Did you know? ----------
     A wrong question returns once more at the end. In "guess" nothing is lost, so he can guess freely. */
  const five = async s => {
    const n = 5, X = i => 62 + i * 55, free = s.kind === 'guess', left = s.sec.q.map(x => { const [lv, q, a, w1, w2, w3, why] = x, o = mix([a, w1, w2, w3]); return { q, o, k: o.indexOf(a), ans: a, s: [why], think: true, fact: true, num: false, lv, ar: /[\u0600-\u06ff]/.test(q) }; }); let k = 0, x = 34;
    const draw = (pose, oops) => s.kind === 'iq' ? group(246, 118, 0, m3('gears', { n: Math.min(4, k) })) + guy(82, 188, { s: .92, pose, flip: true, oops })
      : s.kind === 'subject' ? `${group(18, 176, 0, m3('cliff', { w: 96, h: 150, t: 'S', id: 'aS' }))}${group(388, 176, 0, m3('cliff', { w: 96, h: 150, t: 'S', id: 'bS' }))}${[0, 1, 2, 3, 4].map(i => group(X(i) + 31, 176, 0, m3('plank', { w: 53, on: i < k }))).join('')}${group(362, 176, 0, m3('flag'))}${guy(x, 176, { s: .72, pose, flip: true, oops })}`
      : [0, 1, 2, 3, 4].map(i => group(142 + i * 52, 122, 0, m3('bulb', { on: i < k }))).join('') + guy(62, 186, { s: .84, pose, flip: true, oops });
    const st = shell(s, n, `<svg id="sv" viewBox="0 0 400 ${s.kind === 'subject' ? 230 : 204}" role="img" aria-label="Mr. Abdallah">${draw('think')}</svg>`), sv = $('#sv'), me = gone, paint = (p, o) => { sv.innerHTML = draw(p, o); three(sv); }; three(sv); if (free) { st.hint = 0; $('.hp').style.visibility = 'hidden'; } let i = 0;
    while (left.length && st.hearts > 0) {
      const q = left.shift(), ok = await ask(q, st, free ? `Guess ${++i} of ${n}` : q.back ? 'Once more' : `Question ${++i} of ${n}`); if (gone !== me) return;
      if (ok) { st.good(); k++; if (s.kind === 'subject') x = k === n ? 336 : X(k - 1) + 31; paint(k === n ? 'cheer' : 'thumbs'); }
      else if (free) { st.lost++; st.done++; st.log.push('x'); st.paint(); snd.no(); paint('stand', true); }
      else { st.hurt(); paint('stand', true); q.back = true; const o = mix(q.o); q.k = o.indexOf(q.ans); q.o = o; left.push(q); }
      await tell(ok, q, !left.length || !st.hearts); if (gone !== me) return; paint('think');
    }
    st.finish();
  };

  /* ---------- 2. matching ---------- */
  const match = async s => {
    const pk = i => `${s.id}p${i}`, pairs = mix(BANK[s.w.br][s.ci].p.map((x, i) => [x[0], x[1], i])).sort((a, b) => (S.used[pk(a[2])] || 0) - (S.used[pk(b[2])] || 0)).slice(0, 4).sort(() => Math.random() - .5), L = mix([0, 1, 2, 3]), R = mix([0, 1, 2, 3]), made = {}, bad = {}; let sel = null;
    pairs.forEach(x => { S.used[pk(x[2])] = (S.used[pk(x[2])] || 0) + 1; }); keep();
    const draw = (pose, oops) => [0, 1, 2, 3].map(i => group(150 + i * 62, 122, 0, m3('bulb', { on: i < Object.keys(made).length }))).join('') + guy(62, 178, { s: .8, pose, flip: true, oops });
    const st = shell(s, 4, `<svg id="sv" viewBox="0 0 400 196" role="img" aria-label="Mr. Abdallah and four lamps">${draw('think')}</svg>`), sv = $('#sv'), me = gone, p = $('#panel'); three(sv);
    p.innerHTML = `<p class="sub">Tap one on the left, then its partner on the right.</p><div class="pairs"><svg aria-hidden="true"></svg><div>${L.map(i => `<button type="button" data-l="${i}">${esc(pairs[i][0])}</button>`).join('')}</div><div>${R.map(i => `<button type="button" data-r="${i}">${esc(pairs[i][1])}</button>`).join('')}</div></div>`;
    const box = p.querySelector('.pairs'), wires = () => { const b = box.getBoundingClientRect(), g = box.querySelector('svg'); g.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); g.innerHTML = Object.keys(made).map((i, n) => { const a = box.querySelector(`[data-l="${i}"]`).getBoundingClientRect(), c = box.querySelector(`[data-r="${i}"]`).getBoundingClientRect(), y1 = a.top + a.height / 2 - b.top, y2 = c.top + c.height / 2 - b.top, x1 = a.right - b.left, x2 = c.left - b.left; return `<path d="M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}" fill="none" stroke="${['#ffd23a', '#4fe0a0', '#5ac8ff', '#ff8f6a'][n]}" stroke-width="5" stroke-linecap="round"/>`; }).join(''); };
    p.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { snd.tap(); sel = b.dataset.l; p.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('sel', x === b)); }; });
    p.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { if (sel === null) return toast('Start from the left side.'); if (b.dataset.r === sel) { made[sel] = 1; if (!bad[sel]) note(`Match: ${pairs[sel][0]}`, pairs[sel][1], pairs[sel][1], true, 1); const a = p.querySelector(`[data-l="${sel}"]`); [a, b].forEach(x => { x.disabled = true; x.classList.remove('sel'); x.classList.add('ok'); }); sel = null; st.good(); wires(); sv.innerHTML = draw(st.done === 4 ? 'cheer' : 'thumbs'); three(sv); if (st.done === 4) end('All four are right.'); }
      else { bad[sel] = 1; note(`Match: ${pairs[sel][0]}`, pairs[b.dataset.r][1], pairs[sel][1], false, 1); st.hurt(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); sv.innerHTML = draw('stand', true); three(sv); if (!st.hearts) end('The right pairs are:'); } }; });
    const end = t => { if (gone !== me) return; const r = document.createElement('div'); r.className = 'res ' + (st.hearts ? 'yes' : 'nope'); r.innerHTML = `<b>${st.hearts ? pickWord() : 'Out of lives'}</b><p>${t}</p>${st.hearts ? '' : `<ul class="sol">${pairs.map(q => `<li>${esc(q[0])}: ${esc(q[1])}</li>`).join('')}</ul>`}<button class="btn" type="button">Finish</button>`; p.querySelectorAll('.pairs button').forEach(x => { x.disabled = true; }); p.append(r); r.querySelector('button').onclick = () => st.finish(); r.scrollIntoView({ block: 'nearest' }); };
    addEventListener('resize', () => { if (gone === me) wires(); });
  };

  /* ---------- riddles: four keys open the chest ---------- */
  const riddle = async s => {
    const draw = (n, pose, oops) => group(262, 178, 0, m3('chest', { n })) + guy(88, 186, { s: .95, pose, flip: true, oops });
    const st = shell(s, 4, `<svg id="sv" viewBox="0 0 400 200" role="img" aria-label="Mr. Abdallah and a treasure chest">${draw(0, 'think')}</svg>`), sv = $('#sv'), me = gone, next = deck(dealer(s, d => d.bug), [[1, 'brain'], [2, 'brain'], [3, 'brain'], [4, 'brain']]); three(sv); const paint = (p, o) => { sv.innerHTML = draw(st.done, p, o); three(sv); };
    while (st.done < 4 && st.hearts > 0) { const q = next(st); q.open = !q.think; const ok = await (q.think ? ask(q, st, `Key ${st.done + 1} of 4`) : bug(q, st, `Key ${st.done + 1} of 4. One line is wrong. Tap it.`)); if (gone !== me) return; ok ? st.good() : st.hurt(); paint(ok ? st.done === 4 ? 'cheer' : 'thumbs' : 'stand', !ok); await tell(ok, q, st.done === 4 || !st.hearts); if (gone !== me) return; paint('think'); }
    st.finish();
  };

  /* ---------- 3. vault ---------- */
  const vault = async s => {
    const draw = (n, pose, oops) => group(258, 104, 0, `<g transform="scale(.98)">${m3('vault', { n })}</g>`) + guy(92, 190, { s: .95, pose, flip: true, oops });
    const st = shell(s, 3, `<svg id="sv" viewBox="0 0 400 204" role="img" aria-label="Mr. Abdallah in front of a vault">${draw(0, 'think')}</svg>`), sv = $('#sv'), me = gone, next = deck(dealer(s, d => d.num), [[2], [3], [4]]); three(sv); const paint = (p, o) => { sv.innerHTML = draw(st.done, p, o); three(sv); };
    while (st.done < 3 && st.hearts > 0) { const q = next(st), ok = await pad(q, st, `Lock ${st.done + 1} of 3`); if (gone !== me) return; ok ? st.good() : st.hurt(); paint(ok ? st.done === 3 ? 'cheer' : 'thumbs' : 'stand', !ok); await tell(ok, q, st.done === 3 || !st.hearts); if (gone !== me) return; paint('think'); }
    st.finish();
  };

  /* ---------- 4. repair: order the lines, then find the wrong one ---------- */
  const repair = async s => {
    const draw = (n, pose, oops) => group(246, 118, 0, m3('gears', { n })) + guy(82, 188, { s: .92, pose, flip: true, oops });
    const st = shell(s, 4, `<svg id="sv" viewBox="0 0 400 204" role="img" aria-label="Mr. Abdallah and a machine">${draw(0, 'think')}</svg>`), sv = $('#sv'), me = gone, next = dealer(s); three(sv); const paint = (p, o) => { sv.innerHTML = draw(st.done, p, o); three(sv); };
    while (st.done < 4 && st.hearts > 0) { const ord = st.done < 2, q = next(st.done + 1, 'calc', ord ? d => d.ord : d => d.bug); q.open = true; const ok = await (ord ? order : bug)(q, st); if (gone !== me) return; ok ? st.good() : st.hurt(); paint(ok ? st.done === 4 ? 'cheer' : 'thumbs' : 'stand', !ok); await tell(ok, q, st.done === 4 || !st.hearts, ok || ord ? '' : `<p>The wrong line was: ${esc(q.b[1])}</p>`); if (gone !== me) return; paint('think'); }
    st.finish();
  };
  const order = (q, st) => new Promise(res => {
    const p = $('#panel'), me = gone, idx = mix([0, 1, 2, 3]); let got = []; window.MXTEST = q; if (idx.join() === '0,1,2,3') idx.reverse();
    p.innerHTML = `<p class="sub">Part ${st.done + 1} of 4. Tap the lines in the right order.</p><p class="q">${esc(q.q)}</p>${q.f || ''}<div class="opts lines">${idx.map(i => `<button type="button" data-i="${i}"><i></i><span>${esc(q.s[i])}</span></button>`).join('')}</div><button class="btn" id="chk" type="button" disabled>Check the order</button>`;
    const sync = () => { p.querySelectorAll('[data-i]').forEach(b => { const n = got.indexOf(b.dataset.i); b.querySelector('i').textContent = n < 0 ? '' : n + 1; b.classList.toggle('sel', n >= 0); }); $('#chk').disabled = got.length < 4; };
    p.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { snd.tap(); got = got.includes(b.dataset.i) ? got.slice(0, got.indexOf(b.dataset.i)) : [...got, b.dataset.i]; sync(); }; });
    $('#chk').onclick = () => { q.given = 'Order ' + got.map(i => +i + 1).join(', '); q.want = 'Order 1, 2, 3, 4'; p.querySelectorAll('button').forEach(b => { b.disabled = true; }); $('#chk').remove(); if (gone === me) res(got.join() === '0,1,2,3'); };
  });
  const bug = (q, st, title = `Part ${st.done + 1} of 4. One line is wrong. Tap it.`) => new Promise(res => {
    const p = $('#panel'), me = gone, L = (window.MXTEST = q).s.map((x, i) => i === q.b[0] ? q.b[1] : x);
    p.innerHTML = `<p class="sub">${title}</p><p class="q">${esc(q.q)}</p>${q.f || ''}<div class="opts lines">${L.map((x, i) => `<button type="button" data-i="${i}"><i>${i + 1}</i><span>${esc(x)}</span></button>`).join('')}</div>`;
    p.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { const ok = +b.dataset.i === q.b[0]; q.given = 'Wrong line: ' + L[b.dataset.i]; q.want = 'Wrong line: ' + q.b[1]; p.querySelectorAll('[data-i]').forEach(x => { x.disabled = true; if (+x.dataset.i === q.b[0]) x.classList.add('ok'); else if (x === b) x.classList.add('no'); }); if (gone === me) res(ok); }; });
  });

  /* ---------- 5. boss ---------- */
  const boss = async s => {
    const n = 5, img = k => `img/boss-${s.w.img}-${k}.webp`, st = shell(s, n, `<div class="arena"><svg id="sv" viewBox="0 0 200 210" role="img" aria-label="Mr. Abdallah">${guy(100, 196, { s: 1, pose: 'think', flip: true })}</svg><div class="foe"><span class="foehp" role="img" aria-label="Boss health"><i></i></span><img src="${img('idle')}" alt="${s.w.boss}"></div><img class="bolt" src="img/bolt.webp" alt=""></div>`), sv = $('#sv'), foe = $('.foe'), me = gone;
    new Image().src = img('dead'); three(sv); const paint = (p, o) => { sv.innerHTML = guy(100, 196, { s: 1, pose: p, flip: true, oops: o }); three(sv); }, kick = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
    const next = deck(dealer(s), [[2], [3, 'brain'], [3], [4], [4]]);
    while (st.done < n && st.hearts > 0) {
      const last = st.done === n - 1, q = next(st), num = q.num && (st.done === 2 || last), ok = await (num ? pad : ask)(q, st, last ? 'Final blow. This one is hard.' : `Hit ${st.done + 1} of ${n}`); if (gone !== me) return;
      if (ok) { st.good(); paint('push'); kick($('.arena'), 'fire'); setTimeout(() => { if (gone !== me) return; snd.hit(); $('.foehp i').style.width = (1 - st.done / n) * 100 + '%'; if (st.done === n) { foe.querySelector('img').src = img('dead'); foe.classList.add('down'); paint('cheer'); } else kick(foe, 'ouch'); }, calm ? 0 : 430); }
      else { st.hurt(); kick(foe, 'attack'); paint('stand', true); }
      await tell(ok, q, st.done === n || !st.hearts); if (gone !== me) return; if (st.done < n) paint('think');
    }
    st.finish();
  };

  /* ---------- 6. hands-on scene with a slider ---------- */
  const lab = (s, l = 0, st = null) => {
    const g = GAMES.find(x => x.id === s.lab), p = (() => { let q = g.make(l); for (let i = 0; i < 25 && S.seen[mark(g.q(q))]; i++) q = g.make(l); S.seen[mark(g.q(q))] = 1; keep(); return q; })(), multi = Array.isArray(g.start(p)), lo = g.min(p), hi = g.max(p); let v = g.start(p), rn = null, tries = 0;
    if (!l) st = shell(s, 3, ''); const scn = $('.scene'), panel = $('#panel'), me = gone; scn.innerHTML = `<p class="q card">${g.q(p)}</p><svg id="scene" viewBox="0 0 400 420" role="img" aria-label="${g.name}"></svg>`; const svg = $('#scene');
    const snap = x => { const k = Math.round((clamp(x, lo, hi) - lo) / g.step) * g.step + lo; return Math.round(clamp(k, lo, hi) * 1000) / 1000; }, names = multi ? g.label : [g.label], right = () => { const a = [].concat(g.ans(p)); return [].concat(v).every((x, i) => near(x, a[i], g.tol)); };
    const paint = () => { svg.innerHTML = g.draw(v, p, rn) + (rn !== null && rn > .55 && right() ? cheers((rn - .55) / .45) : ''); three(svg, rn !== null); }, unit = typeof g.unit === 'function' ? g.unit(p) : g.unit, shown = x => `${N(x)}${unit ? ' ' + unit : ''}`;
    const controls = () => {
      rn = null; panel.innerHTML = names.map((n, i) => `<div class="ctl${multi ? ' tight' : ''}"><button type="button" data-i="${i}" data-d="-1" aria-label="Decrease ${n}">−</button><div><output id="o${i}"></output><input type="range" id="r${i}" min="${lo}" max="${hi}" step="${g.step}" aria-label="${n}"></div><button type="button" data-i="${i}" data-d="1" aria-label="Increase ${n}">+</button></div>`).join('') + '<button class="btn" id="go" type="button">Try it</button>';
      const sync = () => { [].concat(v).forEach((x, i) => { $('#o' + i).textContent = `${names[i]} = ${shown(x)}`; $('#r' + i).value = x; }); paint(); }, set = (i, x) => { if (multi) v = v.map((c, j) => j === i ? snap(x) : c); else v = snap(x); sync(); };
      names.forEach((_, i) => { $('#r' + i).oninput = e => set(i, +e.target.value); }); panel.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => set(+b.dataset.i, (multi ? v[b.dataset.i] : v) + b.dataset.d * g.step); }); on('#go', confirm); svg.setter = set; sync();
    };
    const move = e => { const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); svg.setter(0, g.drag(m.x, m.y, p)); };
    svg.onpointerdown = e => { if (rn === null && g.drag) { svg.setPointerCapture(e.pointerId); move(e); } }; svg.onpointermove = e => { if (rn === null && g.drag && svg.hasPointerCapture(e.pointerId)) move(e); };
    const confirm = () => { panel.innerHTML = '<button class="btn" type="button" disabled>Trying…</button>'; const t0 = performance.now(), ms = calm ? 1 : 1900, frame = now => { if (gone !== me) return; rn = clamp((now - t0) / ms); paint(); if (rn < 1) raf = requestAnimationFrame(frame); else verdict(); }; raf = requestAnimationFrame(frame); };
    const verdict = () => {
      const ok = right(); tries++; note(g.q(p), names.map((n, i) => `${n} = ${shown([].concat(v)[i])}`).join(', '), names.map((n, i) => `${n} = ${shown([].concat(g.ans(p))[i])}`).join(', '), ok, l + 2); ok ? st.good() : st.hurt(); const dead = !st.hearts, a = [].concat(g.ans(p)), sol = `<ol class="sol">${g.sol(p).map(x => `<li>${x}</li>`).join('')}<li>${names.map((n, i) => `${n} = ${shown(a[i])}`).join(', ')}</li></ol>`;
      panel.innerHTML = `<div class="res ${ok ? 'yes' : 'nope'}" role="status"><b>${ok ? pickWord() : dead ? 'Out of lives. The solution:' : 'Not yet'}</b>${ok || dead ? sol : `<p>${g.hint(v, p)}</p>`}<button class="btn" id="next" type="button">${ok ? l < 2 ? 'Next problem' : 'Finish' : dead ? 'Finish' : 'Try again'}</button></div>`;
      on('#next', () => ok ? l < 2 ? lab(s, l + 1, st) : st.finish() : dead ? st.finish() : controls()); $('#next').scrollIntoView({ block: 'nearest' });
    };
    controls();
  };

  /* ---------- result ---------- */
  const result = (s, won, score, n, st) => {
    const l = line(s.w), j = l.findIndex(x => x.id === s.id), nx = l[j + 1], first = won && !stars(s.id), chapter = won && s.kind === 'boss'; let gain = 0; if (won) { gain = record(s.id, score, n); snd.win(); } send(s, st, { won, score: won ? score : 0 });
    screen(`<div class="cover end">${chapter ? `<img class="chest" src="img/chestopen.webp" alt="Open treasure chest">` : ''}<svg class="toy" viewBox="0 0 400 ${chapter ? 210 : 250}" role="img" aria-label="Mr. Abdallah">${won ? cheers(.5) : ''}${guy(200, chapter ? 200 : 236, { s: chapter ? .8 : 1.12, pose: won ? chapter ? 'trophy' : 'cheer' : 'dizzy' })}</svg><h1>${won ? chapter ? `${s.w.boss} is down!` : 'Stage clear!' : 'Out of lives'}</h1>
      ${won ? `<div class="bigstars">${star3(n)}</div><p>${gain ? `+${gain} points${chapter ? ', with the boss bonus' : ''}` : 'Your best score for this stage still counts.'}${chapter && first ? `. ${nx && isOpen(nx, l) ? 'The next chapter is open' : nx ? 'Chapter finished' : 'You finished this world'}` : ''}</p>` : `<p>Read the ${s.sec ? 'reasons, then come back.' : 'solutions, then come back. The numbers will be new.'}</p>`}
      ${won && nx && isOpen(nx, l) ? '<button class="btn" id="next" type="button">Next stage</button>' : ''}<button class="btn ${won && nx ? 'line' : ''}" id="again" type="button">${s.sec ? 'Play again' : 'Play again with new numbers'}</button><button class="btn line" id="map" type="button">Back to the map</button></div>`, s.w.img, 'dim');
    three($('.toy')); on('#next', () => map(s.w, nx.id)); on('#again', () => run(s)); on('#map', () => map(s.w, won && nx ? nx.id : s.id));
  };

  /* ---------- the class quiz that Mr. Abdallah writes in the sheet ---------- */
  const classQuiz = async () => {
    const qs = mix(S.me.questions).slice(0, 10), w = WORLDS[0], s = { w, id: 'quiz' + cfg().round, ci: 0, i: 0, kind: 'quiz' }, st = shell(s, qs.length, `<svg id="sv" viewBox="0 0 400 200" role="img" aria-label="Mr. Abdallah">${guy(200, 190, { pose: 'think' })}</svg>`), me = gone, sv = $('#sv'); st.hint = 0; three(sv); on('#back', hub); let good = 0;
    for (const [i, r] of qs.entries()) { const q = { q: r.q, o: r.o, k: r.a, ans: r.o[r.a], s: [r.w || r.o[r.a]] }, ok = await ask(q, st, `Question ${i + 1} of ${qs.length}`); if (gone !== me) return; if (ok) good++; ok ? snd.ok() : snd.no(); st.done++; st.log.push(ok ? 1 : 'x'); st.paint(); sv.innerHTML = guy(200, 190, { pose: ok ? 'cheer' : 'stand', oops: !ok }); three(sv); await tell(ok, q, i === qs.length - 1); if (gone !== me) return; }
    const score = Math.round(good / qs.length * 30), gain = record(s.id, score, 0); send(s, st, { won: true, score }); toast(`${good} of ${qs.length}. +${gain} points`); hub();
  };

  const ranks = async () => {
    const sh = b => { screen(`<div class="bar"><button id="back" type="button">Back</button></div><h1>Ranking and rewards</h1>${b}`, 'solid', 'dim'); on('#back', hub); };
    if (!API) return sh('<p class="card">The ranking needs the online version of the game.</p>'); sh('<p>Loading…</p>'); const me = gone;
    const table = t => `${t.top.map(r => `<div class="rank ${r.me ? 'me' : ''}"><b>${r.rank}</b><span dir="auto">${esc(r.name)}</span><b>${r.total}</b></div>`).join('')}${t.top.some(r => r.me) ? '' : `<div class="rank me"><b>${t.rank}</b><span dir="auto">${esc(S.me.name)}</span><b>${t.total}</b></div>`}`;
    try { await flush(); const d = await call('board'), pts = d.all.total; if (gone !== me) return; const draw = k => { sh(`${d.group ? `<div class="pick two"><button type="button" data-k="group" class="${k === 'group' ? 'sel' : ''}">My group</button><button type="button" data-k="all" class="${k === 'all' ? 'sel' : ''}">Everyone</button></div>` : ''}<p>You are number ${d[k].rank} of ${d[k].of}${k === 'group' ? ` in ${esc(d.groupName)}` : ''}.</p>${table(d[k])}<h2>How to get points</h2><p>Up to 30 points for each stage, 20 more when you beat a boss, and 10 more for every mission stage you finish in time. Play a stage again to improve your best score.</p><h2>Rewards</h2>${d.rewards.length ? d.rewards.map(r => `<div class="rank ${pts >= r.points ? 'me' : ''}"><b>${r.points}</b><span dir="auto">${esc(r.reward)}</span><span>${(d.got || []).includes(r.reward) ? 'Received' : pts >= r.points ? 'Reached' : `${r.points - pts} to go`}</span></div>`).join('') : '<p>Mr. Abdallah has not set the rewards yet.</p>'}`); on('[data-k]', b => draw(b.dataset.k)); }; draw(d.group ? 'group' : 'all'); }
    catch (e) { if (gone === me) sh(`<p class="card">${e.said ? esc(e.message) : 'No connection. The ranking needs internet. The stages work without it.'}</p>`); }
  };

  addEventListener('no3d', () => { if (S.me) hub(); else login(); });
  window.MXQ = { run, map, WORLDS, stagesOf, line, get S() { return S; } };
  /* opened from the link: install first, then register inside the installed game */
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, UA = navigator.userAgent;
  const install = () => {
    const ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), inside = /FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|TikTok|Snapchat/i.test(UA) || (ios && !/Safari/.test(UA)), li = a => `<ol class="sol how">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
    const how = inside ? li(ios ? ['Tap the three dots at the top.', 'Choose <b>Open in browser</b> or <b>Open in Safari</b>.', 'Then follow the steps there.'] : ['Tap the three dots at the top.', 'Choose <b>Open in browser</b> or <b>Open in Chrome</b>.', 'Then press Install.'])
      : ios ? li(['Tap the <b>Share</b> button of Safari.', 'Choose <b>Add to Home Screen</b>.', 'Tap <b>Add</b>, then open the game from your home screen.']) : li(['Open the menu of the browser (three dots).', 'Choose <b>Install app</b> or <b>Add to Home screen</b>.', 'Open the game from your home screen.']);
    const draw = open => { cover(`<p>Install the game on your phone. It is free, small, and works without internet after the first time.</p><div class="panel">${window.PWA ? '<button class="btn" id="ins" type="button">Install the game</button>' : `<h2>How to install it</h2>${how}`}${open || ''}<button class="btn line" id="web" type="button">Play here in the browser</button></div>`);
      on('#web', () => { sessionStorage.web = 1; login(); }); on('#ins', async () => { const p = window.PWA; window.PWA = null; p.prompt(); const c = await p.userChoice; draw(c.outcome === 'accepted' ? '<p class="note">Done. In a few seconds you will find the game on your home screen. Open it from there.</p>' : ''); }); };
    draw(); addEventListener('pwa', () => { if ($('.cover .how')) draw(); }); addEventListener('appinstalled', () => { if ($('#web')) draw('<p class="note">Installed. Open the game from your home screen.</p>'); });
  };
  let web = false; try { web = !!sessionStorage.web; } catch { /* blocked */ }
  if (S.me) { hub(); if (API) flush().then(() => call('login')).then(m => { take(m); if ($('.worlds')) hub(); }).catch(e => { if (e.code === 'auth') { S.me = null; keep(); login('Please sign in again.'); } }); } else if ((window.MXGAME || {}).install && !installed && !web) install(); else login();
}
