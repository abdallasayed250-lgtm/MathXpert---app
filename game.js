/* Page "Game": the students of Play & Study with Mr. Abdallah. Owner only.
   It talks to the game's own sheet with the teacher key; the classroom data is not touched. */
const GAME_BR = {S: 'Statics', D: 'Dynamics', C: 'Calculus', A: 'Algebra', G: 'Solid Geometry'};
const G = {data: null, err: '', id: '', ans: null, who: 'mine', group: '', grade: '', q: '', tab: 'rank', sort: 'points'};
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
    ${seg('gWho', G.who, [['mine', 'My students'], ['new', 'Others'], ['all', 'All']])}
    <div class="row" style="margin-bottom:8px">${sel('gGroup', G.group, uniq('group'), 'All groups')}${sel('gGrade', G.grade, uniq('grade'), 'All grades')}</div>
    <input class="in" placeholder="Search name or number" value="${esc(G.q)}" data-in="gQ" style="margin-bottom:8px">
    ${seg('gTab', G.tab, [['rank', 'Ranking'], ['weak', 'Chapters']])}
    ${G.tab === 'rank' ? `${seg('gSort', G.sort, [['points', 'Points'], ['acc', 'Right %'], ['last', 'Last played']])}<div class="list">${rows || '<div class="empty">No players here yet</div>'}</div>`
      : `<div class="muted" style="margin:0 4px 8px">The hardest chapter for these students comes first.</div><div class="list">${ch.map(c => gBar(c.name, c.p, `${c.right} right, ${c.wrong} wrong, ${c.n} student${c.n === 1 ? '' : 's'}`)).join('') || '<div class="empty">No answers yet</div>'}</div>`}
    <div class="row"><button class="btn ghost grow" data-a="gCsv">Download for Excel</button><a class="btn ghost grow" target="_blank" rel="noopener" href="${esc(G.data.sheet)}">Open the sheet</a></div>`;
};
VIEWS.game.after = function(){ if(isAdmin() && window.MX_GAME && LS.get('gkey', '') && !G.data && !G.err && !G.busy){ G.busy = true; gameLoad().finally(() => { G.busy = false; }); } };
VIEWS.gameStudent = function(){
  const back = '<button class="btn ghost small" data-a="go" data-v="game">‹ Back</button>', p = G.data && G.data.players.find(x => x.id === G.id);
  if(!isAdmin() || !p) return back + '<div class="empty" style="margin-top:12px">Loading…</div>';
  const br = Object.keys(GAME_BR).map(b => { const n = Object.entries(p.s).filter(([k, v]) => k[0] === b && /^[SDCAG]\d-\d$/.test(k) && v[1] > 0).length, t = G.data.stages[b][1]; return gBar(GAME_BR[b], Math.round(100 * n / t), `${n} of ${t} stages finished`); }).join('');
  const ch = gameChapters([p]), st = {}; Object.entries(p.s).forEach(([k, v]) => { const m = /^([SDCAG]\d)-(\d)$/.exec(k); if(m) (st[m[1]] = st[m[1]] || []).push([m[2], v]); });
  const opened = Object.entries(st).sort().map(([k, l]) => `<div style="padding:10px 14px;border-bottom:1px solid var(--line)"><div>${esc(gChapter(k, p.c[k]))}</div><div class="meta" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${l.sort().map(([n, v]) => chip(`Stage ${n}: ${v[1] ? '★'.repeat(v[1]) : 'not finished'}${v[2] > 1 ? `, ${v[2]} tries` : ''}`, v[1] === 3 ? 'g' : v[1] ? 'y' : 'r')).join('')}</div></div>`).join('');
  const A = G.ans, show = A && !A.error ? A.filter(a => G.only !== 'wrong' || !a.ok) : [];
  return `${back}<div class="card" style="margin-top:10px"><h2 class="ar" style="margin:0">${esc(p.name)}</h2><div class="muted">${esc([p.grade, p.mine ? p.group : 'Not my student', p.school, p.area].filter(Boolean).join(', '))}</div>
      <div class="muted">${esc(p.phone)}. Joined ${esc((p.reg || '').slice(0, 10))}, played ${gAgo(p.last)}.</div>${p.mine ? `<div class="banner ${p.code ? 'g' : 'y'}" style="margin:10px 0 0">${p.code ? 'Found in your class list: ' + esc(p.code) : 'Says he is your student, but his number and name are not in your class list.'}</div>` : ''}
      <div class="row wrap" style="margin-top:10px">${waBtn(p.phone, 'Student')}<button class="btn ghost small" data-a="gPin" data-id="${esc(p.id)}">Reset PIN</button><button class="btn ${p.status === 'Blocked' ? 'ghost' : 'danger'} small" data-a="gBlock" data-id="${esc(p.id)}">${p.status === 'Blocked' ? 'Unblock' : 'Block'}</button></div></div>
    <div class="kpis"><div class="kpi"><b>${p.points}</b><span>Points</span></div><div class="kpi"><b>${p.stars}</b><span>Stars, ${esc(p.level)}</span></div><div class="kpi"><b>${pct(gPct(p.right, p.wrong))}</b><span>${p.right} right, ${p.wrong} wrong</span></div><div class="kpi"><b>${Math.round(p.min)}</b><span>Minutes played</span></div></div>
    <h3>Branches</h3><div class="list">${br}</div>
    <h3>Chapters, weakest first</h3><div class="list">${ch.map(c => gBar(c.name, c.p, `${c.right} right, ${c.wrong} wrong`)).join('') || '<div class="empty">No answers yet</div>'}</div>
    <h3>Stages he opened</h3><div class="list">${opened || '<div class="empty">None yet</div>'}</div>
    <h3>His last answers</h3><div class="seg" style="margin-bottom:8px"><button class="${G.only !== 'wrong' ? 'on' : ''}" data-a="gOnly" data-v="">All</button><button class="${G.only === 'wrong' ? 'on' : ''}" data-a="gOnly" data-v="wrong">Wrong only</button></div>
    ${!A ? '<div class="empty">Loading…</div>' : A.error ? `<div class="banner r">${esc(A.error)}</div>` : `<div class="list">${show.map(a => `<div style="padding:12px 14px;border-bottom:1px solid var(--line)"><div class="muted">${esc(a.ch)}, ${esc(a.st)}, ${esc((a.t || '').slice(0, 10))}</div><div>${esc(a.q)}</div><div class="meta" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${chip('He answered: ' + a.g, a.ok ? 'g' : 'r').replace('white-space', 'x')}${a.ok ? '' : chip('Right: ' + a.a, 'g')}</div></div>`).join('') || '<div class="empty">Nothing here</div>'}</div>`}`;
};
Object.assign(ACT, {
  gKey: () => { const v = document.getElementById('gkey').value.trim(); if(!v) return; LS.set('gkey', v); G.err = ''; G.data = null; render(); },
  gLoad: () => gameLoad(), gWho: d => { G.who = d.v; G.group = ''; render(); }, gTab: d => { G.tab = d.v; render(); }, gSort: d => { G.sort = d.v; render(); }, gOnly: d => { G.only = d.v; render(); },
  gOpen: async d => { G.id = d.id; G.ans = null; G.only = ''; go('gameStudent'); let a; try{ a = (await gameCall('student', {id: d.id})).answers; }catch(e){ a = {error: e.message}; } if(G.id === d.id){ G.ans = a; if(S.view === 'gameStudent') render(); } },
  gPin: async d => { if(!(await ask('Reset his PIN? The next PIN he types becomes the new one.', 'Reset'))) return; try{ await gameCall('manage', {id: d.id, what: 'pin'}); toast('Done. Ask him to sign in with a new PIN.'); }catch(e){ toast(e.message); } },
  gBlock: async d => { const p = G.data.players.find(x => x.id === d.id), to = p.status === 'Blocked' ? 'Active' : 'Blocked'; if(to === 'Blocked' && !(await ask('Block this player? He can not play or see the ranking.', 'Block'))) return; try{ await gameCall('manage', {id: d.id, what: 'status', value: to}); p.status = to; toast('Saved'); render(); }catch(e){ toast(e.message); } },
  gCsv: () => {
    const c = v => { v = String(v === null || v === undefined ? '' : v); if(/^[=+@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const h = ['Rank', 'Name', 'Phone', 'My student', 'Group', 'Grade', 'School', 'Area', 'Student code', 'Points', 'Stars', 'Level', 'Stages done', 'Right', 'Wrong', 'Right %', 'Minutes', 'Weakest chapter', 'Last played', 'Joined'];
    const rows = gameList().map((p, i) => { const w = gameChapters([p]).filter(x => x.right + x.wrong >= 5)[0]; return [i + 1, p.name, p.phone, p.mine ? 'Yes' : 'No', p.group, p.grade, p.school, p.area, p.code, p.points, p.stars, p.level, p.done, p.right, p.wrong, gPct(p.right, p.wrong), Math.round(p.min), w && w.wrong ? w.name : '', (p.last || '').slice(0, 10), (p.reg || '').slice(0, 10)].map((v, j) => j === 2 ? '="' + String(v).replace(/\D/g, '') + '"' : c(v)).join(','); });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [h.map(c).join(','), ...rows].join('\r\n')], {type: 'text/csv'})); a.download = 'play-and-study-' + today() + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
  }
});
Object.assign(INPUT, { gGroup: v => { G.group = v; render(); }, gGrade: v => { G.grade = v; render(); }, gQ: v => { G.q = v; render(); } });
if(S.view === 'game') render();
