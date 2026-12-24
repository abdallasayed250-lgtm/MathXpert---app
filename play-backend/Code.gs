/**
 * Play & Study with Mr. Abdallah – backend. It lives in its own Google Sheet, apart from the classroom system.
 * From the classroom sheet it only reads (StudentID, Name, Group, StudentPhone, ParentPhone) to recognise real students.
 *
 * FIRST TIME: choose "setup" in the list above, press Run, press Allow.
 * Then Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone > Deploy, and copy the link.
 */
var CLASSROOM = 'CLASSROOM_SHEET_ID';
var P = ['ID', 'Name', 'Phone', 'My student', 'Group', 'Grade', 'School', 'Area', 'Student code', 'Status', 'Registered', 'Last played', 'Points', 'Stars', 'Level', 'Stages done', 'Statics %', 'Dynamics %', 'Calculus %', 'Algebra %', 'Solid %', 'Right', 'Wrong', 'Accuracy %', 'Weakest chapter', 'Minutes', 'PIN', 'Data'];
var TABS = {
  Players: P,
  Attempts: ['Time', 'ID', 'Name', 'Group', 'Branch', 'Chapter', 'Stage', 'Game', 'Finished', 'Score', 'Stars', 'Points', 'Right', 'Wrong', 'Seconds', 'UID'],
  Answers: ['Time', 'ID', 'Name', 'Group', 'Branch', 'Chapter', 'Stage', 'Question', 'His answer', 'Right answer', 'Result', 'Difficulty', 'Seconds'],
  Questions: ['Round', 'Grade', 'Question', 'A', 'B', 'C', 'D', 'Correct', 'Explanation'],
  Rewards: ['Points', 'Reward'],
  Config: ['Key', 'Value', 'Meaning']
};
var DEFAULTS = [
  ['Focus Chapter', '', 'Chapter of the week: S1 to S7, D1 to D8, C1 to C9, A1 to A5 or G1 to G7. It opens for everyone'],
  ['Focus Multiplier', '2', 'Points of the focus chapter are multiplied by this'],
  ['Open Chapters', '', 'More chapters to open for everyone, like: S1, S2, D1'],
  ['Round', '1', 'Number of the class quiz in the Questions tab that is on now'],
  ['Branches 2nd Secondary', '', 'Leave empty for all, or list: Statics, Dynamics, Calculus, Algebra, Solid Geometry'],
  ['Branches 3rd Secondary', '', 'Same'],
  ['Teacher Key', '', 'Secret. Type it once in the classroom app, page Game. Never send it to a student']
];
var BR = { S: ['Statics', 46], D: ['Dynamics', 51], C: ['Calculus', 58], A: ['Algebra', 33], G: ['Solid Geometry', 44] };
var CH = { S: 7, D: 8, C: 9, A: 5, G: 7 }, STAGE = /^([SDCAG])([1-9])-([1-8])$/;
var LEVELS = [[0, 'Beginner'], [15, 'Apprentice'], [60, 'Solver'], [150, 'Expert'], [300, 'Master'], [500, 'Legend']];

function onOpen() { SpreadsheetApp.getUi().createMenu('Play & Study').addItem('Match with my students', 'matchAll').addItem('Reset a PIN (select the player first)', 'resetSelected').addToUi(); }

function setup() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(TABS).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) { sh.appendRow(TABS[n]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, TABS[n].length).setFontWeight('bold').setBackground('#16203a').setFontColor('#ffffff'); }
  });
  ss.getSheetByName('Players').getRange('C:C').setNumberFormat('@'); ss.getSheetByName('Players').getRange('AA:AB').setNumberFormat('@'); ss.getSheetByName('Players').hideColumns(27, 2);
  ss.getSheetByName('Answers').getRange('H:J').setNumberFormat('@');
  var have = rows_('Config').map(function (r) { return r.Key; });
  DEFAULTS.forEach(function (d) { if (have.indexOf(d[0]) < 0) ss.getSheetByName('Config').appendRow(d[0] === 'Teacher Key' ? [d[0], random_(10), d[2]] : d); });
  if (!props_().getProperty('salt')) props_().setProperty('salt', random_(32));
  if (!ss.getSheetByName('Ranking')) {
    var r = ss.insertSheet('Ranking', 0); r.getRange('A1').setValue('Rank'); r.setFrozenRows(1);
    r.getRange('B1').setFormula('=QUERY(Players!A:Z,"select B,D,E,F,M,N,O,P,X,Y,L where A is not null order by M desc, N desc",1)');
    r.getRange('A2').setFormula('=ARRAYFORMULA(IF(LEN(B2:B),RANK(F2:F,F2:F),""))');
  }
  classroom_();
}

function doPost(e) {
  var res;
  try { res = { ok: true, data: route_(JSON.parse(e.postData.contents)) }; }
  catch (x) { res = { ok: false, error: x.friendly ? x.message : 'Something went wrong. Try again.', code: x.friendly || '' }; if (!x.friendly) console.error(x); }
  return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Play & Study is running.'); }

function route_(q) {
  var p = q.payload || {};
  if (q.action === 'register') return register_(p);
  if (q.action === 'signin') return signin_(p);
  if (q.action === 'admin' || q.action === 'student' || q.action === 'manage') { teacher_(q.key); return q.action === 'admin' ? admin_() : q.action === 'student' ? student_(p) : manage_(p); }
  var me = auth_(q.id, q.token);
  if (q.action === 'login') return home_(me);
  if (q.action === 'save') return save_(me, p);
  if (q.action === 'board') return board_(me);
  throw say_('Unknown request.');
}

/* ---------- registration ---------- */
function register_(p) {
  var name = text_(p.name, 70), phone = phone_(p.phone), pin = String(p.pin || ''), mine = p.mine === true;
  if (name.split(' ').filter(function (w) { return w.length > 1; }).length < 3) throw say_('Write your full name: first, father and family name.');
  if (!phone) throw say_('Write a correct mobile number, like 01012345678.');
  if (!/^\d{4}$/.test(pin)) throw say_('Choose a PIN of 4 digits.');
  if (p.agree !== true) throw say_('Please read and accept the note about your data.');
  var group = text_(p.group, 30), grade = text_(p.grade, 30), school = text_(p.school, 60), area = text_(p.area, 40);
  if (!grade || (mine ? !group : !school || !area)) throw say_('Please fill in every box.');
  slow_('reg_all', 600, 3600, 'Too many people are joining right now. Try again in a few minutes.');
  return locked_(function () {
    if (find_('Phone', phone)) throw say_('This number is already registered. Sign in with your PIN.', 'exists');
    var sh = tab_('Players'), id = 'P' + String(sh.getLastRow() + 1000), code = mine ? match_(phone, name, classroom_()) : '';
    while (find_('ID', id)) id = 'P' + (Number(id.slice(1)) + 1);
    sh.appendRow(row_({ ID: id, Name: name, Phone: phone, 'My student': mine ? 'Yes' : 'No', Group: mine ? group : '', Grade: grade, School: school, Area: area, 'Student code': code, Status: 'Active', Registered: new Date(), Points: 0, Stars: 0, Level: 'Beginner', 'Stages done': 0, Right: 0, Wrong: 0, Minutes: 0, PIN: hash_(id + pin), Data: '{}' }));
    var me = find_('ID', id); return { id: id, token: token_(me), home: home_(me) };
  });
}
function signin_(p) {
  var phone = phone_(p.phone), pin = String(p.pin || ''), me = phone && find_('Phone', phone), k = 'fail_' + phone;
  if (!phone) throw say_('Write a correct mobile number, like 01012345678.');
  if (Number(cache_().get(k) || 0) >= 8) throw say_('Too many wrong tries. Wait 15 minutes, then try again.');
  /* after the teacher resets a PIN, the next PIN typed becomes the new one */
  if (me && me.PIN === 'reset' && /^\d{4}$/.test(pin)) { set_(me, { PIN: hash_(me.ID + pin) }); me.PIN = hash_(me.ID + pin); }
  if (!me || me.PIN !== hash_(me.ID + pin)) { cache_().put(k, String(Number(cache_().get(k) || 0) + 1), 900); throw say_('Wrong number or PIN. If you are new, register first.'); }
  if (me.Status === 'Blocked') throw say_('This account is closed. Ask Mr. Abdallah.');
  return { id: me.ID, token: token_(me), home: home_(me) };
}
function auth_(id, token) {
  var me = find_('ID', String(id || '').slice(0, 12));
  if (!me || !token || token !== token_(me) || me.Status === 'Blocked') throw say_('Please sign in again.', 'auth');
  return me;
}

/* ---------- playing ---------- */
function home_(me) {
  var c = cfg_(), d = data_(me), round = String(c.Round || '1'), stars = {}, pts = {};
  Object.keys(d.s || {}).forEach(function (k) { stars[k] = d.s[k][1]; pts[k] = d.s[k][2]; });
  return {
    name: me.Name, grade: me.Grade, group: me.Group, total: Number(me.Points) || 0, stars: stars, pts: pts,
    cfg: { round: round, focus: String(c['Focus Chapter'] || '').trim().toUpperCase(), open: String(c['Open Chapters'] || '').toUpperCase().split(/[^A-Z0-9]+/).filter(String), mult: Number(c['Focus Multiplier']) || 1, branches: String(c['Branches ' + me.Grade] || ''), all: me.Status === 'Teacher' },
    questions: rows_('Questions').filter(function (r) { return r.Question && String(r.Round) === round && (!r.Grade || r.Grade === me.Grade); }).map(function (r) {
      return { q: String(r.Question), o: ['A', 'B', 'C', 'D'].map(function (k) { return String(r[k]); }).filter(String), a: 'ABCD'.indexOf(String(r.Correct).trim().toUpperCase()), w: String(r.Explanation || '') };
    }).filter(function (r) { return r.a >= 0 && r.a < r.o.length; })
  };
}
/** One finished (or lost) stage: the score, and every question with what the student answered. */
function save_(me, p) {
  var uid = String(p.uid || '').replace(/[^a-z0-9]/gi, '').slice(0, 30), game = String(p.game || ''), m = STAGE.exec(game), quiz = /^quiz\d{0,4}$/.test(game), won = p.won !== false, score = won ? Number(p.score) : 0;
  if (!uid || (!m && !quiz) || (m && Number(m[2]) > CH[m[1]]) || !(score >= 0 && score <= 30) || Math.floor(score) !== score) throw say_('This score was not accepted.', 'bad');
  return locked_(function () {
    me = find_('ID', me.ID); var d = data_(me); d.s = d.s || {}; d.c = d.c || {}; d.u = d.u || [];
    if (d.u.indexOf(uid) >= 0) return { total: Number(me.Points) || 0 };
    d.u.push(uid); d.u = d.u.slice(-40);
    var c = cfg_(), ch = m ? m[1] + m[2] : 'quiz', focus = String(c['Focus Chapter'] || '').trim().toUpperCase(), stars = !won ? 0 : score >= 27 ? 3 : score >= 20 ? 2 : 1;
    var pts = score * (m && ch === focus ? Number(c['Focus Multiplier']) || 1 : 1), old = d.s[game] || [0, 0, 0, 0], now = new Date(), secs = Math.max(0, Math.min(3600, Math.round(Number(p.secs) || 0)));
    d.s[game] = [Math.max(old[0], score), Math.max(old[1], stars), Math.max(old[2], pts), old[3] + 1];
    var list = (Array.isArray(p.answers) ? p.answers : []).slice(0, 25), right = 0, wrong = 0, bn = m ? BR[m[1]][0] : 'Class quiz', cn = text_(p.chapter, 60) || ch;
    var out = list.map(function (a) {
      if (a.ok) right++; else wrong++;
      return [now, me.ID, me.Name, me.Group, bn, cn, game, text_(a.q, 300), text_(a.g, 80), text_(a.a, 80), a.ok ? 'Right' : 'Wrong', Number(a.lv) || '', Math.max(0, Math.min(3600, Math.round(Number(a.t) || 0)))];
    });
    if (m) { var k = d.c[ch] || [0, 0]; d.c[ch] = [k[0] + right, k[1] + wrong, cn]; }
    var A = tab_('Attempts'); A.appendRow([now, me.ID, me.Name, me.Group, bn, cn, game, text_(p.kind, 40), won ? 'Yes' : p.left === true ? 'Left' : 'Lost', score, stars, pts, right, wrong, secs, uid]);
    if (out.length) { var L = tab_('Answers'); L.getRange(L.getLastRow() + 1, 1, out.length, out[0].length).setValues(out); }
    var S = Object.keys(d.s), total = 0, st = 0, done = { S: 0, D: 0, C: 0, A: 0, G: 0 };
    S.forEach(function (g) { total += d.s[g][2]; if (STAGE.test(g)) { st += d.s[g][1]; if (d.s[g][1]) done[g.charAt(0)]++; } });
    var R = Number(me.Right || 0) + right, W = Number(me.Wrong || 0) + wrong, weak = Object.keys(d.c).filter(function (x) { return d.c[x][0] + d.c[x][1] >= 5; }).sort(function (a, b) { return d.c[a][0] / (d.c[a][0] + d.c[a][1]) - d.c[b][0] / (d.c[b][0] + d.c[b][1]); })[0];
    var pc = function (b) { return Math.round(100 * done[b] / BR[b][1]); };
    set_(me, { 'Last played': now, Points: total, Stars: st, Level: LEVELS.filter(function (x) { return st >= x[0]; }).pop()[1], 'Stages done': done.S + done.D + done.C + done.A + done.G, 'Statics %': pc('S'), 'Dynamics %': pc('D'), 'Calculus %': pc('C'), 'Algebra %': pc('A'), 'Solid %': pc('G'),
      Right: R, Wrong: W, 'Accuracy %': R + W ? Math.round(100 * R / (R + W)) : '', 'Weakest chapter': weak && d.c[weak][1] ? d.c[weak][2] : '', Minutes: Math.round((Number(me.Minutes || 0) + secs / 60) * 10) / 10, Data: JSON.stringify(d) });
    return { total: total };
  });
}
/** Students see their own group table as first name and one letter, never numbers or full names. */
function board_(me) {
  var all = rows_('Players').filter(function (r) { return r.Status === 'Active' || r.ID === me.ID; });
  var make = function (f) {
    var rank = 0, last = null, list = all.filter(f).sort(function (a, b) { return b.Points - a.Points || b.Stars - a.Stars; }).map(function (r, i) { if (r.Points !== last) { rank = i + 1; last = r.Points; } return { rank: rank, name: short_(r.Name), total: Number(r.Points) || 0, level: r.Level, me: r.ID === me.ID }; });
    var mine = list.filter(function (r) { return r.me; })[0]; return { top: list.slice(0, 10), rank: mine.rank, total: mine.total, of: list.length };
  };
  return { all: make(function () { return true; }), group: me.Group ? make(function (r) { return r.Group === me.Group && r.Grade === me.Grade; }) : null, groupName: me.Group || '',
    rewards: rows_('Rewards').filter(function (r) { return r.Points && r.Reward; }).map(function (r) { return { points: Number(r.Points), reward: String(r.Reward) }; }).sort(function (a, b) { return a.points - b.points; }) };
}
function short_(n) { var w = String(n).trim().split(/\s+/); return w[0] + (w[1] ? ' ' + w[1].charAt(0) + '.' : ''); }

/* ---------- the teacher's page in the classroom app ---------- */
function teacher_(key) {
  if (Number(cache_().get('fail_key') || 0) >= 12) throw say_('Too many wrong tries. Wait 15 minutes.');
  var k = String(cfg_()['Teacher Key'] || ''); if (k.length < 8 || String(key || '').trim() !== k) { cache_().put('fail_key', String(Number(cache_().get('fail_key') || 0) + 1), 900); throw say_('Wrong teacher key.', 'key'); }
}
function admin_() {
  return { stages: BR, now: new Date().toISOString(), sheet: SpreadsheetApp.getActive().getUrl(), players: rows_('Players').map(function (r) {
    var d = data_(r), s = {}; Object.keys(d.s || {}).forEach(function (k) { s[k] = [d.s[k][0], d.s[k][1], d.s[k][3]]; });
    return { id: r.ID, name: r.Name, phone: phone_(r.Phone) || String(r.Phone), mine: r['My student'] === 'Yes', group: r.Group, grade: r.Grade, school: r.School, area: r.Area, code: r['Student code'], status: r.Status, reg: iso_(r.Registered), last: iso_(r['Last played']), points: Number(r.Points) || 0, stars: Number(r.Stars) || 0, level: r.Level, done: Number(r['Stages done']) || 0, right: Number(r.Right) || 0, wrong: Number(r.Wrong) || 0, min: Number(r.Minutes) || 0, s: s, c: d.c || {} };
  }) };
}
function student_(p) {
  var sh = tab_('Answers'), n = sh.getLastRow(), hits = n > 1 ? sh.getRange(2, 2, n - 1, 1).createTextFinder(String(p.id)).matchEntireCell(true).findAll().slice(-150) : [];
  if (!hits.length) return { answers: [] };
  var lo = hits[0].getRow(), v = sh.getRange(lo, 1, hits[hits.length - 1].getRow() - lo + 1, 13).getValues();
  return { answers: v.filter(function (r) { return r[1] === p.id; }).slice(-150).reverse().map(function (r) { return { t: iso_(r[0]), ch: r[5], st: r[6], q: String(r[7]), g: String(r[8]), a: String(r[9]), ok: r[10] === 'Right', lv: r[11], s: r[12] }; }) };
}
function manage_(p) {
  return locked_(function () {
    var r = find_('ID', String(p.id)); if (!r) throw say_('Player not found.');
    if (p.what === 'pin') set_(r, { PIN: 'reset' });
    else if (p.what === 'status' && ['Active', 'Blocked', 'Teacher'].indexOf(p.value) >= 0) set_(r, { Status: p.value });
    else throw say_('Unknown request.');
    return { done: true };
  });
}
function resetSelected() {
  var sh = SpreadsheetApp.getActiveSheet(), i = sh.getActiveCell().getRow(); if (sh.getName() !== 'Players' || i < 2) return SpreadsheetApp.getUi().alert('Select a row in the Players tab first.');
  sh.getRange(i, P.indexOf('PIN') + 1).setValue('reset'); SpreadsheetApp.getUi().alert('Done. The next PIN this student types becomes the new one.');
}

/* ---------- recognising real students: same phone (his or a parent's), or the same full name ---------- */
function classroom_() {
  try {
    var v = SpreadsheetApp.openById(CLASSROOM).getSheetByName('Students').getDataRange().getValues(), h = v[0], at = function (n) { return h.indexOf(n); };
    return v.slice(1).filter(function (r) { return r[at('StudentID')]; }).map(function (r) { return { id: String(r[at('StudentID')]), name: plain_(r[at('Name')]), a: phone_(r[at('StudentPhone')]), b: phone_(r[at('ParentPhone')]) }; });
  } catch (x) { console.error(x); return []; }
}
function match_(phone, name, list) {
  var hit = function (f) { var l = list.filter(f); return l.length === 1 ? l[0].id : ''; }, n = plain_(name), w = n.split(' ').slice(0, 3).join(' ');
  return hit(function (s) { return s.a === phone; }) || hit(function (s) { return s.name === n || s.name.split(' ').slice(0, 3).join(' ') === w; }) || hit(function (s) { return s.b === phone; });
}
function matchAll() {
  var list = classroom_(), sh = tab_('Players'), n = 0; rows_('Players').forEach(function (r) { if (r['My student'] !== 'Yes' || r['Student code']) return; var c = match_(phone_(r.Phone), r.Name, list); if (c) { sh.getRange(r.row, P.indexOf('Student code') + 1).setValue(c); n++; } });
  SpreadsheetApp.getUi().alert(n + ' students were matched.');
}
function plain_(s) { return String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/عبد\s+/g, 'عبد').replace(/\s+/g, ' ').trim().toLowerCase(); }

/* ---------- small tools ---------- */
function tab_(n) { return SpreadsheetApp.getActive().getSheetByName(n); }
function rows_(name) {
  var v = tab_(name).getDataRange().getValues(), h = v[0], out = [];
  for (var j = 1; j < v.length; j++) { if (v[j].join('') === '') continue; var o = { row: j + 1 }; for (var i = 0; i < h.length; i++) o[h[i]] = v[j][i]; out.push(o); }
  return out;
}
/** Finds one player by ID or phone without reading the whole tab. */
function find_(col, val) {
  if (!val) return null; var sh = tab_('Players'), n = sh.getLastRow(); if (n < 2) return null;
  var c = sh.getRange(2, P.indexOf(col) + 1, n - 1, 1).createTextFinder(String(val)).matchEntireCell(true).findNext(); if (!c) return null;
  var v = sh.getRange(c.getRow(), 1, 1, P.length).getValues()[0], o = { row: c.getRow() }; P.forEach(function (k, i) { o[k] = v[i]; }); return o;
}
function row_(o) { return P.map(function (k) { return o[k] === undefined ? '' : o[k]; }); }
function set_(r, o) { for (var k in o) r[k] = o[k]; tab_('Players').getRange(r.row, 1, 1, P.length).setValues([row_(r)]); }
function data_(r) { try { return JSON.parse(r.Data || '{}'); } catch (x) { return {}; } }
function cfg_() { var o = {}; rows_('Config').forEach(function (r) { o[r.Key] = r.Value; }); return o; }
/** Plain text only: never lets a typed value turn into a formula. */
function text_(s, n) { return String(s === undefined || s === null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[=+@]+/, '').replace(/^-(?=[A-Za-z(])/, '−').slice(0, n); }
function phone_(s) { var d = String(s || '').replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '').replace(/^(00)?20(?=1)/, '0'); if (/^1[0125]\d{8}$/.test(d)) d = '0' + d; return /^01[0125]\d{8}$/.test(d) ? d : ''; }
function hash_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, props_().getProperty('salt') + '|' + s, Utilities.Charset.UTF_8)); }
function token_(me) { return hash_('token|' + me.ID + '|' + me.PIN); }
function props_() { return PropertiesService.getScriptProperties(); }
function cache_() { return CacheService.getScriptCache(); }
function slow_(k, max, secs, msg) { var n = Number(cache_().get(k) || 0); if (n >= max) throw say_(msg); cache_().put(k, String(n + 1), secs); }
function random_(n) { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = ''; while (s.length < n) s += Utilities.getUuid().replace(/-/g, '').match(/../g).map(function (x) { return a.charAt(parseInt(x, 16) % a.length); }).join(''); return s.slice(0, n); }
function iso_(d) { return d instanceof Date ? d.toISOString() : ''; }
function locked_(f) { var l = LockService.getScriptLock(); if (!l.tryLock(25000)) throw say_('Busy. Try again in a moment.', 'busy'); try { return f(); } finally { l.releaseLock(); } }
function say_(m, code) { var e = new Error(m); e.friendly = code || 'said'; return e; }
