/* Page "Game": the students of Play & Study with Mr. Abdallah. Owner only.
   It talks to the game's own sheet with the teacher key; the classroom data is not touched. */
const GAME_BR = {S: 'Statics', D: 'Dynamics', C: 'Calculus', A: 'Algebra', G: 'Solid Geometry', K: 'School Subjects', Q: 'Brain Games'};
const G = {data: null, err: '', id: '', ans: null, who: 'mine', group: '', grade: '', q: '', tab: 'rank', sort: 'points', br: 'S', open: '', pick: {}, mGroup: '', mGrade: '3rd Secondary', mNote: '', mUntil: ''};
async function gameCall(action, payload){
  let r;
  try{ r = await fetch(window.MX_GAME, {method: 'POST', body: JSON.stringify({action, key: LS.get('gkey', ''), payload: payload || {}})}).then(x => x.json()); }
  catch(e){ throw new Error('Could not reach the game. Check the internet.'); }
  if(r.ok) return r.data;
  if(r.code === 'key') LS.del('gkey');
  throw new Error(r.error);
}
async function gameLoad(){
  G.err = ''; G.data = null; if(S.view === 'game') render();
  try{ G.data = await gameCall('admin'); }catch(e){ G.err = e.message; }
  if(S.view === 'game' || S.view === 'gameStudent') render();
}
const gPct = (r, w) => r + w ? Math.round(100 * r / (r + w)) : null;
const gTone = p => p === null ? '' : p >= 70 ? 'g' : p >= 50 ? 'y' : 'r';
const gAgo = t => { if(!t) return 'not played yet'; const d = Math.floor((Date.now() - new Date(t)) / 864e5); return d < 1 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };
const gChapter = (k, c) => (GAME_BR[k[0]] || '') + ' ' + k.slice(1) + (c && c[2] ? ': ' + c[2] : '');
function gameList(){
  const q = G.q.trim().toLowerCase();
  return G.data.players.filter(p => p.status !== 'Teacher' && (G.who === 'all' || (G.who === 'mine') === p.mine) && (!G.group || p.group === G.group) && (!G.grade || p.grade === G.grade) && (!q || p.name.toLowerCase().includes(q) || p.phone.includes(q)))
    .sort((a, b) => G.sort === 'last' ? String(b.last).localeCompare(a.last) : G.sort === 'acc' ? (gPct(b.right, b.wrong) || 0) - (gPct(a.right, a.wrong) || 0) : b.points - a.points || b.stars - a.stars);
}
function gameChapters(list){
  const m = {}; list.forEach(p => Object.entries(p.c).forEach(([k, c]) => { const x = m[k] = m[k] || [0, 0, c[2], 0]; x[0] += c[0]; x[1] += c[1]; x[3]++; }));
  return Object.entries(m).map(([k, c]) => ({k, name: gChapter(k, c), right: c[0], wrong: c[1], n: c[3], p: gPct(c[0], c[1])})).sort((a, b) => a.p - b.p);
}
const gBar = (name, p, note) => `<div style="padding:10px 14px;border-bottom:1px solid var(--line)"><div class="row"><span class="grow">${esc(name)}</span><b class="num">${pct(p)}</b></div><div style="height:7px;border-radius:9px;background:var(--soft);margin:6px 0 4px;overflow:hidden"><i style="display:block;height:100%;width:${p || 0}%;background:var(--${p === null ? 'mute' : p >= 70 ? 'ok' : p >= 50 ? 'warn' : 'bad'})"></i></div><div class="muted">${note}</div></div>`;
const gLevel = id => { const [c, n] = id.split('-'), x = G.data.levels.find(l => l[0] === c); return x && x[3][n - 1] ? {id, ch: x[1], code: c, game: x[3][n - 1][0]} : null; };
const gGroups = () => ['Everyone', ...new Set(['Haram', 'Hadaba', 'Maadi', ...G.data.players.map(p => p.group).filter(Boolean)]), 'Others'];
const gFor = m => G.data.players.filter(p => p.status !== 'Teacher' && (m.group === 'Everyone' || (m.group === 'Others' ? !p.mine : p.group === m.group)) && (m.grade === 'All' || p.grade === m.grade));
const gDone = (p, m) => m.levels.filter(l => p.s[l] && p.s[l][1] > 0).length;
const gNice = d => d ? d.split('-').reverse().slice(0, 2).join('/') : '';
function gText(m){
  const by = {}; m.levels.map(gLevel).filter(Boolean).forEach(l => (by[l.code] = by[l.code] || {n: l.ch, b: GAME_BR[l.code[0]], l: []}).l.push(l.game));
  return `مهمة Play & Study 🎯\n${m.note ? m.note + '\n' : ''}\n` + Object.values(by).map(x => `${x.b}: ${x.n}\n${x.l.map(g => '• ' + g).join('\n')}`).join('\n\n') + `\n\nافتح اللعبة هتلاقي المهمة أول حاجة قدامك.${m.until ? `\nكل level تخلصه لحد ${gNice(m.until)} عليه 10 نقط زيادة.` : ''}\n${location.origin + location.pathname.replace(/[^/]*$/, '')}play/`;
}
function gameLevels(){
  const D = G.data, ids = Object.keys(G.pick).filter(k => G.pick[k]).sort(), sel = (k, v, o) => `<select class="in grow" data-in="${k}">${o.map(x => `<option ${v === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  if(!G.mUntil) G.mUntil = today(); if(!G.mGroup) G.mGroup = 'Everyone';
  const act = D.missions.filter(m => m.active);
  const list = D.levels.filter(c => c[0][0] === G.br).map(c => {
    const st = c[3].map((g, i) => c[0] + '-' + (i + 1)), a = [...new Set(st.map(x => D.access[x] || 'Auto'))], acc = a.length === 1 ? a[0] : 'Mixed', on = G.open === c[0], n = st.filter(x => G.pick[x]).length;
    return `<div style="border-bottom:1px solid var(--line)"><div class="it" style="border:0" data-a="gCh" data-v="${c[0]}"><span class="av ${n ? 'y' : ''}">${esc(c[0])}</span><div class="grow"><div class="nm">${esc(c[1])}</div><div class="meta">${chip(c[3].length + ' levels')}${acc === 'Auto' ? '' : chip(acc, acc === 'Open' ? 'g' : acc === 'Closed' ? 'r' : 'y')}${D.focus === c[0] ? chip('Chapter of the week', 'a') : ''}${n ? chip(n + ' chosen', 'b') : ''}</div></div><span class="go">${on ? '⌄' : '›'}</span></div>
      ${on ? `<div style="padding:0 14px 14px"><div class="muted" style="margin-bottom:10px">${esc(c[2])}</div>
        <div class="seg" style="margin-bottom:8px">${[['Auto', 'Auto'], ['Open', 'Open to all'], ['Closed', 'Closed']].map(x => `<button class="${acc === x[0] ? 'on ' + (x[0] === 'Open' ? 'g' : x[0] === 'Closed' ? 'r' : '') : ''}" data-a="gAccess" data-c="${c[0]}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
        <div class="row" style="margin-bottom:8px"><button class="btn ghost small grow" data-a="gAll" data-v="${c[0]}">${n === st.length ? 'Choose none' : 'Choose the whole chapter'}</button><button class="btn ghost small grow" data-a="gFocus" data-v="${D.focus === c[0] ? '' : c[0]}">${D.focus === c[0] ? 'Not this week' : 'Chapter of the week'}</button></div>
        ${c[3].map((g, i) => { const id = st[i], y = !!G.pick[id]; return `<div class="row" data-a="gPick" data-v="${id}" style="align-items:flex-start;padding:10px 0;border-top:1px solid var(--line);cursor:pointer"><span class="av ${y ? 'done' : ''}" style="width:34px;height:34px">${y ? '✓' : i + 1}</span><div class="grow"><b>${esc(g[0])}</b> <span class="muted">${g[2]} questions</span><div class="ar" style="font-size:14px">${esc(g[1])}</div><div class="muted" style="font-size:13px">Example: ${esc(g[3])}</div></div></div>`; }).join('')}</div>` : ''}</div>`; }).join('');
  return `<div class="card"><b>How levels open</b><div class="seg" style="margin:10px 0 6px"><button class="${D.mode === 'Free' ? 'on' : ''}" data-a="gMode" data-v="Free">One by one</button><button class="${D.mode === 'Teacher' ? 'on' : ''}" data-a="gMode" data-v="Teacher">Only what I open</button></div><div class="muted">${D.mode === 'Free' ? 'Each level a student finishes opens the next one. The first chapter of every branch is open.' : 'Students see all the levels, but they play only what you open or send in a mission.'}</div></div>
    ${act.length ? `<h3>Missions now</h3>${act.map(m => { const P = gFor(m), full = P.filter(p => gDone(p, m) === m.levels.length), late = P.filter(p => gDone(p, m) < m.levels.length); return `<div class="card"><div class="row"><b class="grow">${esc(m.group)}, ${esc(m.grade === 'All' ? 'all grades' : m.grade)}</b><span class="muted">until ${gNice(m.until)}</span></div>${m.note ? `<div class="ar">${esc(m.note)}</div>` : ''}<div class="meta" style="display:flex;flex-wrap:wrap;gap:4px;margin:8px 0">${m.levels.map(gLevel).filter(Boolean).map(l => chip(l.id + ' ' + l.game)).join('')}</div><div>${full.length} of ${P.length} finished it</div>${late.length && G.late === m.id ? `<div class="muted ar" style="margin-top:6px">${late.map(p => `${esc(p.name)} (${gDone(p, m)}/${m.levels.length})`).join('<br>')}</div>` : ''}<div class="row wrap" style="margin-top:10px"><a class="btn wa small" target="_blank" rel="noopener" href="${esc(waShare(gText(m)))}">WhatsApp</a>${late.length ? `<button class="btn ghost small" data-a="gLate" data-v="${m.id}">${G.late === m.id ? 'Hide names' : 'Who has not?'}</button>` : ''}<button class="btn danger small" data-a="gStop" data-v="${m.id}">Stop</button></div></div>`; }).join('')}` : ''}
    <h3>Choose levels</h3><div class="seg" style="margin-bottom:8px">${Object.keys(GAME_BR).map(k => `<button class="${G.br === k ? 'on' : ''}" data-a="gBr" data-v="${k}" style="font-size:12px">${({G: 'Solid', K: 'Subjects', Q: 'Brain'})[k] || GAME_BR[k]}</button>`).join('')}</div><div class="list">${list}</div>
    <h3>Send a mission</h3><div class="card"><div class="muted" style="margin-bottom:8px">${ids.length ? `${ids.length} level${ids.length === 1 ? '' : 's'} chosen: ${ids.join(', ')}` : 'Open a chapter above and tap the levels you want.'}</div>
      <div class="row" style="margin-bottom:8px">${sel('gmGroup', G.mGroup, gGroups())}${sel('gmGrade', G.mGrade, ['All', '3rd Secondary', '2nd Secondary', '1st Secondary'])}</div>
      <label class="muted">10 extra points for each level until<input class="in" type="date" min="${today()}" value="${esc(G.mUntil)}" data-in="gmUntil" style="margin:4px 0 8px"></label><input class="in ar" maxlength="140" placeholder="Note to the students (optional)" value="${esc(G.mNote)}" data-in="gmNote" style="margin-bottom:10px"><button class="btn accent block" data-a="gSend" ${ids.length ? '' : 'disabled'}>Send the mission</button></div>`;
}
VIEWS.game = function(){
  const back = '<button class="btn ghost small" data-a="go" data-v="more">‹ Back</button>';
  if(!isAdmin()) return '<div class="empty">Only the owner can open this page.</div>';
  if(!window.MX_GAME) return back + '<h2 style="margin-top:12px">Game</h2><div class="empty">The game is not linked yet.</div>';
  if(!LS.get('gkey', '')) return back + `<h2 style="margin-top:12px">Game</h2><div class="card"><b>Teacher key</b><div class="muted">You find it in the game sheet, tab Config, line "Teacher Key". You type it once on this phone.</div><input class="in" id="gkey" autocomplete="off" style="margin-top:12px"><button class="btn accent block" style="margin-top:12px" data-a="gKey">Open</button>${G.err ? `<div class="banner r" style="margin:12px 0 0">${esc(G.err)}</div>` : ''}</div>`;
  if(G.err) return back + `<div class="banner r" style="margin-top:12px">${esc(G.err)}</div><button class="btn block" data-a="gLoad">Try again</button>`;
  if(!G.data) return back + '<div class="empty" style="margin-top:12px">Loading…</div>';
  const list = gameList(), all = G.data.players.filter(p => p.status !== 'Teacher'), uniq = k => [...new Set(all.map(p => p[k]).filter(Boolean))].sort(), week = list.filter(p => p.last && Date.now() - new Date(p.last) < 6048e5).length, R = list.reduce((a, p) => a + p.right, 0), W = list.reduce((a, p) => a + p.wrong, 0);
  const seg = (a, v, o) => `<div class="seg" style="margin-bottom:8px">${o.map(x => `<button class="${v === x[0] ? 'on' : ''}" data-a="${a}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  const sel = (k, v, o, t) => `<select class="in grow" data-in="${k}"><option value="">${t}</option>${o.map(x => `<option ${v === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  let rank = 0, last = null;
  const rows = list.map((p, i) => { if(p.points !== last){ rank = i + 1; last = p.points; } const a = gPct(p.right, p.wrong);
    return `<div class="it" data-a="gOpen" data-id="${esc(p.id)}"><span class="av ${G.sort === 'points' && rank < 4 && p.points ? 'y' : ''}">${G.sort === 'points' ? rank : esc(initials(p.name))}</span><div class="grow"><div class="nm ar">${esc(p.name)}</div><div class="meta">${chip(p.mine ? p.group : 'Not my student', p.mine ? 'b' : '')}${chip(p.points + ' pts', 'a')}${chip(p.done + ' stages')}${a === null ? '' : chip(a + '% right', gTone(a))}${p.status === 'Blocked' ? chip('Blocked', 'r') : ''}</div></div><span class="muted">${gAgo(p.last)}</span></div>`; }).join('');
  const ch = gameChapters(list);
  return `<div class="row">${back}<div class="grow"></div><button class="btn ghost small" data-a="gLoad">↻ Update</button></div><h2 style="margin-top:12px">Play &amp; Study</h2>
    <div class="kpis"><div class="kpi"><b>${list.length}</b><span>Players</span></div><div class="kpi"><b>${week}</b><span>Played this week</span></div><div class="kpi"><b>${pct(gPct(R, W))}</b><span>Right answers</span></div><div class="kpi"><b>${fmt(R + W)}</b><span>Questions answered</span></div></div>
    ${seg('gTab', G.tab, [['rank', 'Ranking'], ['weak', 'Chapters'], ['levels', 'Levels']])}
    ${G.tab === 'levels' ? gameLevels() : `${seg('gWho', G.who, [['mine', 'My students'], ['new', 'Others'], ['all', 'All']])}
    <div class="row" style="margin-bottom:8px">${sel('gGroup', G.group, uniq('group'), 'All groups')}${sel('gGrade', G.grade, uniq('grade'), 'All grades')}</div>
    <input class="in" placeholder="Search name or number" value="${esc(G.q)}" data-in="gQ" style="margin-bottom:8px">
    ${G.tab === 'rank' ? `${seg('gSort', G.sort, [['points', 'Points'], ['acc', 'Right %'], ['last', 'Last played']])}<div class="list">${rows || '<div class="empty">No players here yet</div>'}</div>`
      : `<div class="muted" style="margin:0 4px 8px">The hardest chapter for these students comes first.</div><div class="list">${ch.map(c => gBar(c.name, c.p, `${c.right} right, ${c.wrong} wrong, ${c.n} student${c.n === 1 ? '' : 's'}`)).join('') || '<div class="empty">No answers yet</div>'}</div>`}
    <div class="row"><button class="btn ghost grow" data-a="gCsv">Download for Excel</button><a class="btn ghost grow" target="_blank" rel="noopener" href="${esc(G.data.sheet)}">Open the sheet</a></div>`}`;
};
VIEWS.game.after = function(){ if(isAdmin() && window.MX_GAME && LS.get('gkey', '') && !G.data && !G.err && !G.busy){ G.busy = true; gameLoad().finally(() => { G.busy = false; }); } };
VIEWS.gameStudent = function(){
  const back = '<button class="btn ghost small" data-a="go" data-v="game">‹ Back</button>', p = G.data && G.data.players.find(x => x.id === G.id);
  if(!isAdmin() || !p) return back + '<div class="empty" style="margin-top:12px">Loading…</div>';
  const br = Object.keys(GAME_BR).map(b => { const n = Object.entries(p.s).filter(([k, v]) => k[0] === b && /^[SDCAGKQ]\d-\d$/.test(k) && v[1] > 0).length, t = G.data.stages[b][1]; return gBar(GAME_BR[b], Math.round(100 * n / t), `${n} of ${t} stages finished`); }).join('');
  const ch = gameChapters([p]), st = {}; Object.entries(p.s).forEach(([k, v]) => { const m = /^([SDCAGKQ]\d)-(\d)$/.exec(k); if(m) (st[m[1]] = st[m[1]] || []).push([m[2], v]); });
  const opened = Object.entries(st).sort().map(([k, l]) => `<div style="padding:10px 14px;border-bottom:1px solid var(--line)"><div>${esc(gChapter(k, p.c[k]))}</div><div class="meta" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${l.sort().map(([n, v]) => chip(`Stage ${n}: ${v[1] ? '★'.repeat(v[1]) : 'not finished'}${v[2] > 1 ? `, ${v[2]} tries` : ''}`, v[1] === 3 ? 'g' : v[1] ? 'y' : 'r')).join('')}</div></div>`).join('');
  const A = G.ans, show = A && !A.error ? A.filter(a => G.only !== 'wrong' || !a.ok) : [];
  return `${back}<div class="card" style="margin-top:10px"><h2 class="ar" style="margin:0">${esc(p.name)}</h2><div class="muted">${esc([p.grade, p.mine ? p.group : 'Not my student', p.school, p.area].filter(Boolean).join(', '))}</div>
      <div class="muted">${esc(p.phone)}. Joined ${esc((p.reg || '').slice(0, 10))}, ${p.last ? 'played ' : ''}${gAgo(p.last)}.</div>${p.mine ? `<div class="banner ${p.code ? 'g' : 'y'}" style="margin:10px 0 0">${p.code ? 'Found in your class list: ' + esc(p.code) : 'Says he is your student, but his number and name are not in your class list.'}</div>` : ''}
      <div class="row wrap" style="margin-top:10px">${waBtn(p.phone, 'Student')}</div></div>
    ${G.pin && G.pin.id === p.id ? `<div class="banner g"><div>His new PIN is <b class="num" style="font-size:22px">${esc(G.pin.pin)}</b></div><div>Send it to him. You always find it below, in Manage this player.</div><a class="btn wa small" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/2${esc(p.phone.replace(/\D/g, ''))}?text=${encodeURIComponent('Play & Study: your new PIN is ' + G.pin.pin + '. Open the game and sign in with your mobile number.')}">Send on WhatsApp</a></div>` : ''}
    <div class="kpis"><div class="kpi"><b>${p.points}</b><span>Points</span></div><div class="kpi"><b>${p.stars}</b><span>Stars, ${esc(p.level)}</span></div><div class="kpi"><b>${pct(gPct(p.right, p.wrong))}</b><span>${p.right} right, ${p.wrong} wrong</span></div><div class="kpi"><b>${Math.round(p.min)}</b><span>Minutes played</span></div></div>
    ${G.data.rewards.length ? `<h3>Rewards</h3><div class="list">${G.data.rewards.map(w => { const ok = p.points >= w.points, got = p.got.includes(w.reward); return `<div class="row" style="padding:10px 14px;border-bottom:1px solid var(--line)"><b class="num" style="width:56px">${w.points}</b><span class="grow ar">${esc(w.reward)}</span>${got ? chip('Given', 'g') : ok ? `<button class="btn accent small" data-a="gGift" data-id="${esc(p.id)}" data-v="${esc(w.reward)}">Mark as given</button>` : chip((w.points - p.points) + ' to go')}</div>`; }).join('')}</div>` : ''}
    <h3>Manage this player</h3><div class="list">${[['gPin', p.pin ? `His PIN: <span class="num">${esc(p.pin)}</span>` : 'PIN chosen by him', p.pin ? 'You made this PIN. Only you can see it here.' : 'It is stored scrambled, so nobody can read it. Make a new one and it stays here for you.', 'New PIN', 'ghost'], ['gBlock', p.status === 'Blocked' ? 'Blocked now' : 'Block', p.status === 'Blocked' ? 'He can not sign in. His results are still here.' : 'He can not sign in or play. His results stay.', p.status === 'Blocked' ? 'Unblock' : 'Block', 'ghost'], ['gClear', 'Clear his results', 'Points, stars, stages and answers go back to zero. The account stays.', 'Clear', 'danger'], ['gDelete', 'Delete the account', 'Removes him and everything he did. He can register again.', 'Delete', 'danger']].map(x => `<div class="row" style="padding:12px 14px;border-bottom:1px solid var(--line)"><div class="grow"><b>${x[1]}</b><div class="muted">${x[2]}</div></div><button class="btn ${x[4]} small" data-a="${x[0]}" data-id="${esc(p.id)}">${x[3]}</button></div>`).join('')}</div>
    <h3>Branches</h3><div class="list">${br}</div>
    <h3>Chapters, weakest first</h3><div class="list">${ch.map(c => gBar(c.name, c.p, `${c.right} right, ${c.wrong} wrong`)).join('') || '<div class="empty">No answers yet</div>'}</div>
    <h3>Stages he opened</h3><div class="list">${opened || '<div class="empty">None yet</div>'}</div>
    <h3>His last answers</h3><div class="seg" style="margin-bottom:8px"><button class="${G.only !== 'wrong' ? 'on' : ''}" data-a="gOnly" data-v="">All</button><button class="${G.only === 'wrong' ? 'on' : ''}" data-a="gOnly" data-v="wrong">Wrong only</button></div>
    ${!A ? '<div class="empty">Loading…</div>' : A.error ? `<div class="banner r">${esc(A.error)}</div>` : `<div class="list">${show.map(a => `<div style="padding:12px 14px;border-bottom:1px solid var(--line)"><div class="muted">${esc(a.ch)}, ${esc(a.st)}, ${esc((a.t || '').slice(0, 10))}</div><div>${esc(a.q)}</div><div class="meta" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${chip('He answered: ' + a.g, a.ok ? 'g' : 'r').replace('white-space', 'x')}${a.ok ? '' : chip('Right: ' + a.a, 'g')}</div></div>`).join('') || '<div class="empty">Nothing here</div>'}</div>`}`;
};
const gDo = async (payload, ok) => { try{ const d = await gameCall('manage', payload); if(ok) toast(ok); return d; }catch(e){ toast(e.message, 4000); return null; } };
Object.assign(ACT, {
  gBr: d => { G.br = d.v; G.open = ''; render(); }, gCh: d => { G.open = G.open === d.v ? '' : d.v; render(); }, gPick: d => { G.pick[d.v] = !G.pick[d.v]; render(); }, gLate: d => { G.late = G.late === d.v ? '' : d.v; render(); },
  gAll: d => { const c = G.data.levels.find(x => x[0] === d.v), st = c[3].map((g, i) => c[0] + '-' + (i + 1)), all = st.every(x => G.pick[x]); st.forEach(x => { G.pick[x] = !all; }); render(); },
  gMode: async d => { if(d.v === G.data.mode) return; if(d.v === 'Teacher' && !(await ask('Students will play only what you open or send. What they already finished stays open. Continue?', 'Yes'))) return; if(await gDo({what: 'mode', value: d.v}, 'Saved')){ G.data.mode = d.v; render(); } },
  gAccess: async d => { if(await gDo({what: 'access', chapter: d.c, value: d.v}, 'Saved')){ G.data.levels.find(x => x[0] === d.c)[3].forEach((g, i) => { G.data.access[d.c + '-' + (i + 1)] = d.v; }); render(); } },
  gFocus: async d => { if(await gDo({what: 'focus', value: d.v}, 'Saved')){ G.data.focus = d.v; render(); } },
  gSend: async (d, el) => { const levels = Object.keys(G.pick).filter(k => G.pick[k]).sort(); el.disabled = true; const m = {what: 'mission', levels, group: G.mGroup, grade: G.mGrade, note: G.mNote, until: G.mUntil}, x = await gDo(m, 'Mission sent'); if(!x){ el.disabled = false; return; } G.data.missions.unshift({id: x.id, group: m.group, grade: m.grade, levels, note: m.note, until: m.until, active: true}); G.pick = {}; G.mNote = ''; G.open = ''; render(); window.scrollTo(0, 0); },
  gStop: async d => { if(!(await ask('Stop this mission? It disappears from the students’ screens.', 'Stop'))) return; if(await gDo({what: 'stop', mission: d.v}, 'Stopped')){ G.data.missions.find(m => m.id === d.v).active = false; render(); } },
  gGift: async d => { if(!(await ask(`Mark "${d.v}" as given?`, 'Given'))) return; if(await gDo({what: 'gift', id: d.id, value: d.v}, 'Saved')){ G.data.players.find(p => p.id === d.id).got.push(d.v); render(); } },
  gKey: () => { const v = document.getElementById('gkey').value.trim(); if(!v) return; LS.set('gkey', v); G.err = ''; G.data = null; render(); },
  gLoad: () => gameLoad(), gWho: d => { G.who = d.v; G.group = ''; render(); }, gTab: d => { G.tab = d.v; render(); }, gSort: d => { G.sort = d.v; render(); }, gOnly: d => { G.only = d.v; render(); },
  gOpen: async d => { G.id = d.id; G.pin = null; G.ans = null; G.only = ''; go('gameStudent'); let a; try{ a = (await gameCall('student', {id: d.id})).answers; }catch(e){ a = {error: e.message}; } if(G.id === d.id){ G.ans = a; if(S.view === 'gameStudent') render(); } },
  gPin: async d => { if(!(await ask('Make a new PIN for him? The old one stops working.', 'New PIN'))) return; const x = await gDo({id: d.id, what: 'pin'}); if(x){ G.pin = {id: d.id, pin: x.pin}; G.data.players.find(p => p.id === d.id).pin = x.pin; render(); window.scrollTo(0, 0); } },
  gClear: async d => { const p = G.data.players.find(x => x.id === d.id); if(!(await ask(`Clear all the results of ${p.name}? His ${p.points} points, stars, stages and answers go back to zero.`, 'Clear'))) return; if(await gDo({id: d.id, what: 'clear'}, 'His results were cleared')){ G.ans = []; await gameLoad(); } },
  gDelete: async d => { const p = G.data.players.find(x => x.id === d.id); if(!(await ask(`Delete the account of ${p.name}? His name, number, points and answers are removed. This can not be undone from here.`, 'Delete'))) return; if(await gDo({id: d.id, what: 'delete'}, 'Account deleted')){ G.data.players = G.data.players.filter(x => x.id !== d.id); go('game'); } },
  gBlock: async d => { const p = G.data.players.find(x => x.id === d.id), to = p.status === 'Blocked' ? 'Active' : 'Blocked'; if(to === 'Blocked' && !(await ask('Block this player? He can not sign in or play.', 'Block'))) return; try{ await gameCall('manage', {id: d.id, what: 'status', value: to}); p.status = to; toast('Saved'); render(); }catch(e){ toast(e.message); } },
  gCsv: () => {
    const c = v => { v = String(v === null || v === undefined ? '' : v); if(/^[=+@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const h = ['Rank', 'Name', 'Phone', 'My student', 'Group', 'Grade', 'School', 'Area', 'Student code', 'Points', 'Stars', 'Level', 'Stages done', 'Right', 'Wrong', 'Right %', 'Minutes', 'Weakest chapter', 'Last played', 'Joined'];
    const rows = gameList().map((p, i) => { const w = gameChapters([p]).filter(x => x.right + x.wrong >= 5)[0]; return [i + 1, p.name, p.phone, p.mine ? 'Yes' : 'No', p.group, p.grade, p.school, p.area, p.code, p.points, p.stars, p.level, p.done, p.right, p.wrong, gPct(p.right, p.wrong), Math.round(p.min), w && w.wrong ? w.name : '', (p.last || '').slice(0, 10), (p.reg || '').slice(0, 10)].map((v, j) => j === 2 ? '="' + String(v).replace(/\D/g, '') + '"' : c(v)).join(','); });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [h.map(c).join(','), ...rows].join('\r\n')], {type: 'text/csv'})); a.download = 'play-and-study-' + today() + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
  }
});
Object.assign(INPUT, { gmGroup: v => { G.mGroup = v; }, gmGrade: v => { G.mGrade = v; }, gmUntil: v => { G.mUntil = v; }, gmNote: v => { G.mNote = v; }, gGroup: v => { G.group = v; render(); }, gGrade: v => { G.grade = v; render(); }, gQ: v => { G.q = v; render(); } });
if(S.view === 'game') render();
