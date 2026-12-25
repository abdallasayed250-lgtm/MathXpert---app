/**
 * Play & Study with Mr. Abdallah – backend. It lives in its own Google Sheet, apart from the classroom system.
 * From the classroom sheet it only reads (StudentID, Name, Group, StudentPhone, ParentPhone) to recognise real students.
 *
 * FIRST TIME: choose "setup" in the list above, press Run, press Allow.
 * Then Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone > Deploy, and copy the link.
 */
var CLASSROOM = 'CLASSROOM_SHEET_ID';
var P = ['ID', 'Name', 'Phone', 'My student', 'Group', 'Grade', 'School', 'Area', 'Student code', 'Status', 'Registered', 'Last played', 'Points', 'Stars', 'Level', 'Stages done', 'Statics %', 'Dynamics %', 'Calculus %', 'Algebra %', 'Solid %', 'Right', 'Wrong', 'Accuracy %', 'Weakest chapter', 'Minutes', 'PIN', 'Data', 'Subjects %', 'Brain %'];
var TABS = {
  Players: P,
  Attempts: ['Time', 'ID', 'Name', 'Group', 'Branch', 'Chapter', 'Stage', 'Game', 'Finished', 'Score', 'Stars', 'Points', 'Right', 'Wrong', 'Seconds', 'UID'],
  Answers: ['Time', 'ID', 'Name', 'Group', 'Branch', 'Chapter', 'Stage', 'Question', 'His answer', 'Right answer', 'Result', 'Difficulty', 'Seconds'],
  Questions: ['Round', 'Grade', 'Question', 'A', 'B', 'C', 'D', 'Correct', 'Explanation'],
  Levels: ['Level', 'Branch', 'Chapter', 'Chapter name', 'Lessons', 'Game', 'What the student does', 'Questions', 'Example', 'Full points', 'Access'],
  Missions: ['ID', 'Sent', 'Group', 'Grade', 'Levels', 'Note', 'Bonus until', 'Active'],
  Gifts: ['Time', 'ID', 'Name', 'Group', 'Reward', 'Points then'],
  Rewards: ['Points', 'Reward'],
  Config: ['Key', 'Value', 'Meaning']
};
/* 30 points for a perfect stage, plus the two bonuses. A stage counts once, with its best result. */
/* fair play: the server checks every score against the answers and the real time, whatever the phone says */
var STRICT = true, MIN_SECS = 5;
var BONUS_BOSS = 20, BONUS_MISSION = 10;
var BADGES = [[200, 'Bronze badge'], [600, 'Silver badge'], [1200, 'Gold badge'], [2500, 'Platinum badge'], [4500, 'Diamond badge'], [7000, 'Legend badge']];
var DEFAULTS = [
  ['Levels Mode', 'Free', 'Free: each stage opens the next one. Teacher: only what you open or send as a mission'],
  ['Focus Chapter', '', 'Chapter of the week: S1 to S7, D1 to D8, C1 to C9, A1 to A5, G1 to G7, K1 to K7 or Q1 to Q4. It opens for everyone'],
  ['Focus Multiplier', '2', 'Points of the focus chapter are multiplied by this'],
  ['Open Chapters', '', 'More chapters to open for everyone, like: S1, S2, D1'],
  ['Round', '1', 'Number of the class quiz in the Questions tab that is on now'],
  ['Branches 2nd Secondary', '', 'Leave empty for all, or list: Statics, Dynamics, Calculus, Algebra, Solid Geometry, School Subjects, Brain Games'],
  ['Branches 3rd Secondary', '', 'Same'],
  ['Teacher Key', '', 'Secret. Type it once in the classroom app, page Game. Never send it to a student']
];
var BR = { S: ['Statics', 46], D: ['Dynamics', 51], C: ['Calculus', 58], A: ['Algebra', 33], G: ['Solid Geometry', 44], K: ['School Subjects', 35], Q: ['Brain Games', 20] };
var CH = { S: 7, D: 8, C: 9, A: 5, G: 7, K: 7, Q: 4 }, STAGE = /^([SDCAGKQ])([1-9])-([1-8])$/;
var LEVELS = [[0, 'Beginner'], [15, 'Apprentice'], [60, 'Solver'], [150, 'Expert'], [300, 'Master'], [500, 'Legend']];

function onOpen() { SpreadsheetApp.getUi().createMenu('Play & Study').addItem('Match with my students', 'matchAll').addItem('Reset a PIN (select the player first)', 'resetSelected').addToUi(); }

function setup() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(TABS).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) { sh.appendRow(TABS[n]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, TABS[n].length).setFontWeight('bold').setBackground('#16203a').setFontColor('#ffffff'); }
  });
  /* columns added in later versions */
  var pl = ss.getSheetByName('Players'); if (pl.getMaxColumns() < P.length) pl.insertColumnsAfter(pl.getMaxColumns(), P.length - pl.getMaxColumns()); pl.getRange(1, 1, 1, P.length).setValues([P]).setFontWeight('bold').setBackground('#16203a').setFontColor('#ffffff');
  ss.getSheetByName('Players').getRange('C:C').setNumberFormat('@'); ss.getSheetByName('Players').getRange('AA:AB').setNumberFormat('@'); ss.getSheetByName('Players').hideColumns(27, 2);
  ss.getSheetByName('Answers').getRange('H:J').setNumberFormat('@'); ss.getSheetByName('Missions').getRange('G:G').setNumberFormat('@');
  var have = rows_('Config').map(function (r) { return r.Key; });
  DEFAULTS.forEach(function (d) { if (have.indexOf(d[0]) < 0) ss.getSheetByName('Config').appendRow(d[0] === 'Teacher Key' ? [d[0], random_(10), d[2]] : d); });
  if (rows_('Rewards').length === 0) BADGES.forEach(function (b) { ss.getSheetByName('Rewards').appendRow(b); });
  levels_();
  if (!props_().getProperty('salt')) props_().setProperty('salt', random_(32));
  if (!ss.getSheetByName('Ranking')) {
    var r = ss.insertSheet('Ranking', 0); r.getRange('A1').setValue('Rank'); r.setFrozenRows(1);
    r.getRange('B1').setFormula('=QUERY(Players!A:Z,"select B,D,E,F,M,N,O,P,X,Y,L where A is not null order by M desc, N desc",1)');
    r.getRange('A2').setFormula('=ARRAYFORMULA(IF(LEN(B2:B),RANK(F2:F,F2:F),""))');
  }
  classroom_();
}

/** Writes the content of every level, and keeps the Access that the teacher already chose. */
function levels_() {
  var sh = tab_('Levels'), old = {}; rows_('Levels').forEach(function (r) { old[r.Level] = r.Access; });
  var out = []; LV.forEach(function (c) { c[3].forEach(function (g, i) { var id = c[0] + '-' + (i + 1); out.push([id, BR[c[0].charAt(0)][0], Number(c[0].slice(1)), c[1], c[2], g[0], g[1], g[2], g[3], 30 + (g[0] === 'Boss fight' ? BONUS_BOSS : 0), old[id] || 'Auto']); }); });
  sh.getRange(2, 1, out.length, 11).setValues(out);
  sh.getRange(2, 11, out.length, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Auto', 'Open', 'Closed'], true).build()).setBackground('#fff3c4');
  sh.getRange(1, 1, out.length + 1, 11).setVerticalAlignment('top').setWrap(true); [70, 110, 65, 170, 300, 140, 320, 75, 360, 70, 80].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
}
function boss_(id) { var c = LV.filter(function (x) { return x[0] === id.split('-')[0]; })[0]; return !!c && c[3].length === Number(id.split('-')[1]) && c[3][c[3].length - 1][0] === 'Boss fight'; }
/** Missions of one student: his group and grade. The bonus runs until the end of its last day. */
function missions_(me) {
  var day = day_(new Date());
  return rows_('Missions').filter(function (m) { return m.Active === 'Yes' && (m.Group === 'Everyone' || (m.Group === 'Others' ? me['My student'] !== 'Yes' : m.Group === me.Group)) && (m.Grade === 'All' || m.Grade === me.Grade); }).map(function (m) {
    var u = day_(m['Bonus until']); return { id: String(m.ID), levels: String(m.Levels).split(/[^A-Z0-9-]+/).filter(String), note: String(m.Note || ''), until: u, bonus: u >= day ? BONUS_MISSION : 0 };
  }).slice(-6).reverse();
}
function day_(d) { return d instanceof Date ? Utilities.formatDate(d, 'Africa/Cairo', 'yyyy-MM-dd') : String(d || '').slice(0, 10); }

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
  if (STRICT && /^(\d)\1{3}$|^1234$|^0123$/.test(pin)) throw say_('This PIN is too easy to guess. Choose another one.');
  if (p.agree !== true) throw say_('Please read and accept the note about your data.');
  var group = text_(p.group, 30), grade = text_(p.grade, 30), school = text_(p.school, 60), area = text_(p.area, 40);
  if (!grade || (mine ? !group : !school || !area)) throw say_('Please fill in every box.');
  slow_('reg_all', 600, 3600, 'Too many people are joining right now. Try again in a few minutes.');
  return locked_(function () {
    if (find_('Phone', phone)) throw say_('This number is already registered. Sign in with your PIN.', 'exists');
    var sh = tab_('Players'), id = 'P' + String(Math.max(sh.getLastRow() + 1000, (Number(props_().getProperty('lastId')) || 0) + 1)), code = mine ? match_(phone, name, classroom_()) : '';
    while (find_('ID', id)) id = 'P' + (Number(id.slice(1)) + 1);
    sh.appendRow(row_({ ID: id, Name: name, Phone: phone, 'My student': mine ? 'Yes' : 'No', Group: mine ? group : '', Grade: grade, School: school, Area: area, 'Student code': code, Status: 'Active', Registered: new Date(), Points: 0, Stars: 0, Level: 'Beginner', 'Stages done': 0, Right: 0, Wrong: 0, Minutes: 0, PIN: hash_(id + pin), Data: '{}' }));
    var me = find_('ID', id); return { id: id, token: token_(me), home: home_(me) };
  });
}
function signin_(p) {
  var phone = phone_(p.phone), pin = String(p.pin || ''), me = phone && find_('Phone', phone), k = 'fail_' + phone, k6 = 'fail6_' + phone;
  if (!phone) throw say_('Write a correct mobile number, like 01012345678.');
  if (Number(cache_().get(k) || 0) >= 8) throw say_('Too many wrong tries. Wait 15 minutes, then try again.');
  if (Number(cache_().get(k6) || 0) >= 24) throw say_('Too many wrong tries. Try again in a few hours, or ask Mr. Abdallah to reset your PIN.');
  /* after the teacher resets a PIN, the next PIN typed becomes the new one */
  if (me && me.PIN === 'reset' && /^\d{4}$/.test(pin)) { var dt = data_(me); delete dt.pn; set_(me, { PIN: hash_(me.ID + pin), Data: JSON.stringify(dt) }); }
  if (!me || me.PIN !== hash_(me.ID + pin)) { cache_().put(k, String(Number(cache_().get(k) || 0) + 1), 900); cache_().put(k6, String(Number(cache_().get(k6) || 0) + 1), 21600); throw say_('Wrong number or PIN. If you are new, register first.'); }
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
  var c = cfg_(), d = data_(me), round = String(c.Round || '1'), stars = {}, pts = {}, acc = rows_('Levels');
  Object.keys(d.s || {}).forEach(function (k) { stars[k] = d.s[k][1]; pts[k] = d.s[k][2]; });
  return {
    name: me.Name, grade: me.Grade, group: me.Group, total: Number(me.Points) || 0, stars: stars, pts: pts, rs: d.r || '',
    cfg: { round: round, focus: String(c['Focus Chapter'] || '').trim().toUpperCase(), open: String(c['Open Chapters'] || '').toUpperCase().split(/[^A-Z0-9]+/).filter(String).concat(acc.filter(function (r) { return r.Access === 'Open'; }).map(function (r) { return r.Level; })), mult: Number(c['Focus Multiplier']) || 1, branches: String(c['Branches ' + me.Grade] || ''), all: me.Status === 'Teacher', mode: String(c['Levels Mode']) === 'Teacher' ? 'Teacher' : 'Free', closed: acc.filter(function (r) { return r.Access === 'Closed'; }).map(function (r) { return r.Level; }), missions: missions_(me), boss: BONUS_BOSS },
    questions: rows_('Questions').filter(function (r) { return r.Question && String(r.Round) === round && (!r.Grade || r.Grade === me.Grade); }).map(function (r) {
      return { q: String(r.Question), o: ['A', 'B', 'C', 'D'].map(function (k) { return String(r[k]); }).filter(String), a: 'ABCD'.indexOf(String(r.Correct).trim().toUpperCase()), w: String(r.Explanation || '') };
    }).filter(function (r) { return r.a >= 0 && r.a < r.o.length; })
  };
}
/** One finished (or lost) stage: the score, and every question with what the student answered. */
function save_(me, p) {
  var uid = String(p.uid || '').replace(/[^a-z0-9]/gi, '').slice(0, 30), game = String(p.game || ''), m = STAGE.exec(game), quiz = /^quiz\d{0,4}$/.test(game), won = p.won !== false, score = won ? Number(p.score) : 0;
  if (!uid || (!m && !quiz) || (m && Number(m[2]) > CH[m[1]]) || !(score >= 0 && score <= 30) || Math.floor(score) !== score) throw say_('This score was not accepted.', 'bad');
  if (STRICT) fair_(p, m, won, score);
  return locked_(function () {
    me = find_('ID', me.ID); var d = data_(me); d.s = d.s || {}; d.c = d.c || {}; d.u = d.u || [];
    if (d.r && String(p.rs || '') !== d.r) throw say_('Mr. Abdallah reset your results. You start again from zero.', 'reset');
    if (d.u.indexOf(uid) >= 0) return { total: Number(me.Points) || 0 };
    /* the time he says he played can not be longer than the time since he joined */
    var since = me.Registered instanceof Date ? (Date.now() - me.Registered.getTime()) / 60000 : 1e9;
    if (STRICT && Number(me.Minutes || 0) + (Number(p.secs) || 0) / 60 > since + 3) throw say_('This score was not accepted.', 'bad');
    d.u.push(uid); d.u = d.u.slice(-40);
    var c = cfg_(), ch = m ? m[1] + m[2] : 'quiz', focus = String(c['Focus Chapter'] || '').trim().toUpperCase(), stars = !won ? 0 : score >= 27 ? 3 : score >= 20 ? 2 : 1;
    var mis = won && m ? missions_(me).filter(function (x) { return x.bonus && x.levels.indexOf(game) >= 0; }).length : 0;
    var pts = score * (m && ch === focus ? Number(c['Focus Multiplier']) || 1 : 1) + (won && m && boss_(game) ? BONUS_BOSS : 0) + (mis ? BONUS_MISSION : 0), old = d.s[game] || [0, 0, 0, 0], now = new Date(), secs = Math.max(0, Math.min(3600, Math.round(Number(p.secs) || 0)));
    d.s[game] = [Math.max(old[0], score), Math.max(old[1], stars), Math.max(old[2], pts), old[3] + 1];
    var list = (Array.isArray(p.answers) ? p.answers : []).slice(0, 25), right = 0, wrong = 0, bn = m ? BR[m[1]][0] : 'Class quiz', cn = text_(p.chapter, 60) || ch;
    var out = list.map(function (a) {
      if (a.ok) right++; else wrong++;
      return [now, me.ID, me.Name, me.Group, bn, cn, game, text_(a.q, 300), text_(a.g, 80), text_(a.a, 80), a.ok ? 'Right' : 'Wrong', Number(a.lv) || '', Math.max(0, Math.min(3600, Math.round(Number(a.t) || 0)))];
    });
    if (m) { var k = d.c[ch] || [0, 0]; d.c[ch] = [k[0] + right, k[1] + wrong, cn]; }
    var A = tab_('Attempts'); A.appendRow([now, me.ID, me.Name, me.Group, bn, cn, game, text_(p.kind, 40), won ? 'Yes' : p.left === true ? 'Left' : 'Lost', score, stars, pts, right, wrong, secs, uid]);
    if (out.length) { var L = tab_('Answers'); L.getRange(L.getLastRow() + 1, 1, out.length, out[0].length).setValues(out); }
    var S = Object.keys(d.s), total = 0, st = 0, done = { S: 0, D: 0, C: 0, A: 0, G: 0, K: 0, Q: 0 };
    S.forEach(function (g) { total += d.s[g][2]; if (STAGE.test(g)) { st += d.s[g][1]; if (d.s[g][1]) done[g.charAt(0)]++; } });
    var R = Number(me.Right || 0) + right, W = Number(me.Wrong || 0) + wrong, weak = Object.keys(d.c).filter(function (x) { return d.c[x][0] + d.c[x][1] >= 5; }).sort(function (a, b) { return d.c[a][0] / (d.c[a][0] + d.c[a][1]) - d.c[b][0] / (d.c[b][0] + d.c[b][1]); })[0];
    var pc = function (b) { return Math.round(100 * done[b] / BR[b][1]); };
    set_(me, { 'Last played': now, Points: total, Stars: st, Level: LEVELS.filter(function (x) { return st >= x[0]; }).pop()[1], 'Stages done': done.S + done.D + done.C + done.A + done.G + done.K + done.Q, 'Subjects %': pc('K'), 'Brain %': pc('Q'), 'Statics %': pc('S'), 'Dynamics %': pc('D'), 'Calculus %': pc('C'), 'Algebra %': pc('A'), 'Solid %': pc('G'),
      Right: R, Wrong: W, 'Accuracy %': R + W ? Math.round(100 * R / (R + W)) : '', 'Weakest chapter': weak && d.c[weak][1] ? d.c[weak][2] : '', Minutes: Math.round((Number(me.Minutes || 0) + secs / 60) * 10) / 10, Data: JSON.stringify(d) });
    return { total: total };
  });
}
/** A won stage needs its answers, a possible time, and a score that fits the mistakes in it. */
function fair_(p, m, won, score) {
  if (!won) return; var l = Array.isArray(p.answers) ? p.answers : [], bad = l.filter(function (a) { return !a || !a.ok; }).length, good = l.length - bad;
  var max = m ? Math.max(6, 30 - 6 * bad) : l.length ? Math.round(30 * good / l.length) : 0;
  if (l.length < (m ? 3 : 1) || score > max || !(Number(p.secs) >= MIN_SECS)) throw say_('This score was not accepted.', 'bad');
}
/** What a student sees: his own points and the rewards. Never another player, and never a place in a ranking: that is for the teacher only. */
function board_(me) {
  return { total: Number(me.Points) || 0, got: data_(me).g || [],
    rewards: rows_('Rewards').filter(function (r) { return r.Points && r.Reward; }).map(function (r) { return { points: Number(r.Points), reward: String(r.Reward) }; }).sort(function (a, b) { return a.points - b.points; }) };
}

/* ---------- the teacher's page in the classroom app ---------- */
function teacher_(key) {
  if (Number(cache_().get('fail_key') || 0) >= 12) throw say_('Too many wrong tries. Wait 15 minutes.');
  var k = String(cfg_()['Teacher Key'] || ''); if (k.length < 8 || String(key || '').trim() !== k) { cache_().put('fail_key', String(Number(cache_().get('fail_key') || 0) + 1), 900); throw say_('Wrong teacher key.', 'key'); }
}
function admin_() {
  var acc = {}; rows_('Levels').forEach(function (r) { acc[r.Level] = r.Access; }); var c = cfg_();
  return { levels: LV, access: acc, mode: String(c['Levels Mode']) === 'Teacher' ? 'Teacher' : 'Free', focus: String(c['Focus Chapter'] || ''),
    missions: rows_('Missions').map(function (m) { return { id: String(m.ID), sent: iso_(m.Sent), group: m.Group, grade: m.Grade, levels: String(m.Levels).split(/[^A-Z0-9-]+/).filter(String), note: String(m.Note || ''), until: day_(m['Bonus until']), active: m.Active === 'Yes' }; }).slice(-40).reverse(),
    rewards: rows_('Rewards').filter(function (r) { return r.Points && r.Reward; }).map(function (r) { return { points: Number(r.Points), reward: String(r.Reward) }; }).sort(function (a, b) { return a.points - b.points; }),
    stages: BR, now: new Date().toISOString(), sheet: SpreadsheetApp.getActive().getUrl(), players: rows_('Players').map(function (r) {
    var d = data_(r), s = {}; Object.keys(d.s || {}).forEach(function (k) { s[k] = [d.s[k][0], d.s[k][1], d.s[k][3]]; });
    return { id: r.ID, name: r.Name, phone: phone_(r.Phone) || String(r.Phone), mine: r['My student'] === 'Yes', group: r.Group, grade: r.Grade, school: r.School, area: r.Area, code: r['Student code'], status: r.Status, reg: iso_(r.Registered), last: iso_(r['Last played']), points: Number(r.Points) || 0, stars: Number(r.Stars) || 0, level: r.Level, pin: d.pn || '', done: Number(r['Stages done']) || 0, right: Number(r.Right) || 0, wrong: Number(r.Wrong) || 0, min: Number(r.Minutes) || 0, got: d.g || [], s: s, c: d.c || {} };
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
    if (p.what === 'mode') { config_('Levels Mode', p.value === 'Teacher' ? 'Teacher' : 'Free'); return { done: true }; }
    if (p.what === 'focus') { var f = String(p.value || ''); if (f && !LV.some(function (c) { return c[0] === f; })) throw say_('Unknown chapter.'); config_('Focus Chapter', f); return { done: true }; }
    if (p.what === 'access') {
      if (['Auto', 'Open', 'Closed'].indexOf(p.value) < 0) throw say_('Unknown choice.');
      var L = tab_('Levels'), v = L.getRange(2, 1, L.getLastRow() - 1, 1).getValues(), a = L.getRange(2, 11, v.length, 1), now = a.getValues(), n = 0;
      v.forEach(function (x, i) { if (String(x[0]).split('-')[0] === p.chapter || x[0] === p.chapter) { now[i][0] = p.value; n++; } }); if (!n) throw say_('Unknown level.'); a.setValues(now); return { done: true };
    }
    if (p.what === 'mission') {
      var ids = (Array.isArray(p.levels) ? p.levels : []).filter(function (x) { return LV.some(function (c) { return c[0] === String(x).split('-')[0] && Number(String(x).split('-')[1]) >= 1 && Number(String(x).split('-')[1]) <= c[3].length; }); }).slice(0, 40);
      if (!ids.length) throw say_('Choose one level or more.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(String(p.until))) throw say_('Choose the last day.');
      var id = 'M' + Date.now().toString(36).toUpperCase(); tab_('Missions').appendRow([id, new Date(), text_(p.group, 30) || 'Everyone', text_(p.grade, 30) || 'All', ids.join(', '), text_(p.note, 140), String(p.until), 'Yes']); return { id: id };
    }
    if (p.what === 'stop') { var q = rows_('Missions').filter(function (m) { return String(m.ID) === String(p.mission); })[0]; if (!q) throw say_('Mission not found.'); tab_('Missions').getRange(q.row, 8).setValue('No'); return { done: true }; }
    var r = find_('ID', String(p.id)); if (!r) throw say_('Player not found.');
    /* A PIN that the student chose is stored scrambled and nobody can read it. One that the teacher made stays readable for the teacher only. */
    if (p.what === 'pin') return { pin: newPin_(r) };
    /* starts from zero: the account and the list of gifts he already received stay */
    else if (p.what === 'clear') { var o = data_(r); set_(r, { 'Last played': '', Points: 0, Stars: 0, Level: 'Beginner', 'Stages done': 0, 'Statics %': 0, 'Dynamics %': 0, 'Calculus %': 0, 'Algebra %': 0, 'Solid %': 0, 'Subjects %': 0, 'Brain %': 0, Right: 0, Wrong: 0, 'Accuracy %': '', 'Weakest chapter': '', Minutes: 0, Data: JSON.stringify({ g: o.g || [], pn: o.pn || '', r: Date.now().toString(36) }) }); wipe_('Attempts', r.ID); wipe_('Answers', r.ID); }
    else if (p.what === 'delete') { props_().setProperty('lastId', String(Math.max(Number(props_().getProperty('lastId')) || 0, Number(String(r.ID).slice(1))))); tab_('Players').deleteRow(r.row); wipe_('Attempts', r.ID); wipe_('Answers', r.ID); wipe_('Gifts', r.ID); }
    else if (p.what === 'gift') { var d = data_(r), w = text_(p.value, 60); if (!w) throw say_('Unknown reward.'); d.g = d.g || []; if (d.g.indexOf(w) < 0) { d.g.push(w); set_(r, { Data: JSON.stringify(d) }); tab_('Gifts').appendRow([new Date(), r.ID, r.Name, r.Group, w, r.Points]); } }
    else if (p.what === 'status' && ['Active', 'Blocked', 'Teacher'].indexOf(p.value) >= 0) set_(r, { Status: p.value });
    else throw say_('Unknown request.');
    return { done: true };
  });
}
function newPin_(r) {
  var n; do { n = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % 10000); while (n.length < 4) n = '0' + n; } while (/^(\d)\1{3}$|^1234$|^0123$/.test(n));
  var d = data_(r); d.pn = n; set_(r, { PIN: hash_(r.ID + n), Data: JSON.stringify(d) }); var ph = phone_(r.Phone); cache_().remove('fail_' + ph); cache_().remove('fail6_' + ph); return n;
}
/** Removes every line of one player from a tab. The lines that stay are written first, so nothing else can be lost. */
function wipe_(name, id) {
  var sh = tab_(name), n = sh.getLastRow() - 1, w = TABS[name].length; if (n < 1) return;
  var v = sh.getRange(2, 1, n, w).getValues(), keep = v.filter(function (x) { return String(x[1]) !== String(id); }); if (keep.length === n) return;
  if (keep.length) sh.getRange(2, 1, keep.length, w).setValues(keep);
  sh.getRange(2 + keep.length, 1, n - keep.length, w).clearContent();
}
function resetSelected() {
  var sh = SpreadsheetApp.getActiveSheet(), i = sh.getActiveCell().getRow(); if (sh.getName() !== 'Players' || i < 2) return SpreadsheetApp.getUi().alert('Select a row in the Players tab first.');
  var r = find_('ID', sh.getRange(i, 1).getValue()); if (!r) return; SpreadsheetApp.getUi().alert('The new PIN of ' + r.Name + ' is ' + newPin_(r) + '. Send it to him now. You also find it on his page in your app.');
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
function config_(k, v) { var q = rows_('Config').filter(function (x) { return x.Key === k; })[0]; if (q) tab_('Config').getRange(q.row, 2).setValue(v); else tab_('Config').appendRow([k, v, '']); }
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

/* ---------- what is inside every level: [chapter, name, lessons, [[game, what the student does, questions, example], ...]] ---------- */
var LV = [["S1","Moment about a point","Moment of a force by r × F, about the origin and about any point; perpendicular distance; finding an unknown component",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"F = 4i − 3j acts at A(3, 2). Its moment about B(1, −2) is m k. Find m."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"M = r × F = moment as a vector / M = F × d = magnitude of the moment"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"The moment of a non-zero force is zero about A and not zero about B. What do you know for sure?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"F = 2i − 5j acts at A(5, 3). Its moment about B(0, 1) is m k. Find m."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"F = 6i − 2j acts at A(6, 2). Its moment about B(1, 1) is m k. Find m."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"F = m i + n j acts at A(3, 2). Its moment about O(0, 0) is 6k and about B(3, 0) it is −6k. Find |F|."]]],
["S2","Moments in figures","Moments in triangles, squares and rods; force at an angle; altitude to the hypotenuse by Euclid; hinged rod with a string",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A rod AB is 40 cm long. A force of 24 N acts at B and makes 30° with the rod. Find the magnitude of its moment about A."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"BD = AB × BC ÷ AC = Euclid, altitude of a right-angled triangle / d = L sin θ = force at θ to the rod"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"The same force acts on the same rod, first at 30° and then at 150°. Compare the two moments about the other end."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A uniform rod AB of length 80 cm and weight 80 N is hinged at A. A weight of 20 N hangs 40 cm from A. A string at B makes 30° with the rod and keeps it horizontal. Find the tension."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A rod AB is 60 cm long. A force of 15 N acts at B and makes 30° with the rod. Find the magnitude of its moment about A."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A uniform rod AB of length 200 cm and weight 80 N is hinged at A. A weight of 40 N hangs 120 cm from A. A string at B makes 30° with the rod and keeps it horizontal. Find the tension."]]],
["S3","Resultant of parallel forces","Two or three parallel forces, like and unlike: size of the resultant and the point where it acts",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Two like parallel forces of 8 N and 12 N act at A and B, AB = 50 cm. How far from A does their resultant act?"],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"like forces = R = F₁ + F₂ / unlike forces = R = |F₁ − F₂|"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Two unlike forces of 10 N and 9.9 N act at A and B. Where is their resultant?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Two unlike parallel forces have a resultant of 12 N. The larger force is 32 N and acts 15 cm from the resultant. How far is the smaller force from the resultant?"],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Two unlike parallel forces have a resultant of 75 N. The larger force is 200 N and acts 90 cm from the resultant. How far is the smaller force from the resultant?"],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Two like parallel forces of 48 N and 32 N act at A and B, AB = 50 cm. The two forces change places. How far does the resultant move?"]]],
["S4","Rods in equilibrium","Horizontal rod on supports or strings: reactions, about to tilt, non-uniform rod, balancing on one support",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A man of weight 600 N stands on a light plank AB, 5 m long, that rests on supports at A and B. He is 2 m from A. Find the reaction at B."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"about to tilt about B = R(A) = 0 / upward forces = equal the downward forces"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Your solution gives R(A) = −40 N for a rod that rests on a support at A. What does that tell you?"],
["Where do I stand?","يحرّك مستر عبدالله على الـ rod لحد ما الـ reactions تبقى زي المطلوب.",3,"A light rod AB, 10 m long, rests on supports at A and B. A box of 200 N is 2 m from A. Mr. Abdallah weighs 800 N. Where must he stand so that the two reactions are equal?"],
["Balance the beam","يوقف مستر عبدالله في المكان اللي يوزن الـ rod.",3,"A light rod is pivoted at O. A box of 400 N hangs 3 m to the left of O. Mr. Abdallah weighs 800 N. How far to the right of O must he stand to balance the rod?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A uniform rod AB of length 100 cm and weight 240 N carries 160 N at A. It balances horizontally on one support. How far is the support from A?"],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A uniform rod AB of length 80 cm and weight 150 N carries 50 N at A. It balances horizontally on one support. How far is the support from A?"],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A man of weight 660 N stands on a light plank AB, 6 m long, that rests on supports at A and B. He is 1 m from A. Find the reaction at B."]]],
["S5","Inclined rods and ladders","Ladder on rough ground and smooth wall: reactions, friction, how far a man climbs; rod on a peg; ladder with a rope",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A uniform ladder AB of weight 80 kg.wt rests with A on rough ground and B on a smooth vertical wall. A is 6 m from the wall and B is 8 m high. Find the reaction of the wall."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"smooth wall = its reaction is horizontal / rough ground = normal reaction and friction"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"What happens to the normal reaction of the ground while he climbs?"],
["Climb the ladder","يطلّع مستر عبدالله على السلم لآخر نقطة قبل ما يتزحلق.",3,"A uniform ladder AB, 6 m long and of weight 50 kg.wt, rests at 45° on rough ground (μ = 1/3) and a smooth wall. How far up from A can Mr. Abdallah (100 kg.wt) climb before it slides?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A uniform ladder AB of weight 90 kg.wt rests with A on rough ground and B on a smooth vertical wall. A is 8 m from the wall and B is 6 m high. Find the reaction of the wall."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A uniform ladder AB of weight 50 kg.wt rests with A on rough ground and B on a smooth vertical wall. A is 6 m from the wall and B is 10 m high. Find the reaction of the wall."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A uniform ladder AB of weight 120 kg.wt rests with A on rough ground and B on a smooth vertical wall. A is 5 m from the wall and B is 12 m high. Find the reaction of the wall."]]],
["S6","Couples","Moment of a couple, equivalent couples, two couples in equilibrium, rod with a hinge and a couple",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A couple of two 120 N forces with an arm of 15 cm is balanced by another couple with an arm of 40 cm. Find each force of the second couple."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"couple = two equal, opposite, parallel forces / R of a couple = zero"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"The moment of a couple about A is 50 N·cm. What is it about a point 10 metres away?"],
["Stop the spin","يظبط المسافة بين قوتين عشان يوقف دوران الـ rod.",3,"A couple of moment 450 N·cm turns the rod clockwise. Two equal and opposite forces of 9 N act perpendicular to the rod. Find the distance d between them that keeps the rod in equilibrium."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A couple is made of F = 5i + 12j and −F. Its moment is 39 k. Find the distance between the two forces."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"F₁ = 4i + 6j acts at A(6, 5) and F₂ = −4i − 6j acts at B(0, −1). The moment of the couple is m k. Find m."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A uniform rod AB of length 40 cm turns freely about a hinge at A. A couple of moment 1200 N·cm keeps it at rest at 60° to the horizontal. Find the weight of the rod."]]],
["S7","Resultant couple","System of forces that reduces to a couple: forces along the sides of a rectangle or a triangle; conditions R = 0",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Four forces act along the sides of the rectangle ABCD as shown. Find the magnitude of the resultant couple."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"R = 0 and M ≠ 0 = the system is a couple / R = 0 and M = 0 = the system is in equilibrium"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Three forces act along the sides of a triangle in one cyclic order and are in proportion to the sides. A student says: \"Triangle of forces, so it is in equilibrium.\" What is wrong?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"ABCD is a rectangle, AB = 50 cm, BC = 20 cm. Forces of 60 N act along AB and CD, and forces of Q act along BC and DA, all in one cyclic order. A couple of 3200 N·cm in the opposite sense keeps the system in equilibrium. Find Q."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Four forces act along the sides of the rectangle ABCD as shown. Find the magnitude of the resultant couple."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"ABCD is a rectangle, AB = 60 cm, BC = 25 cm. Forces of 12 N act along AB and CD, and forces of Q act along BC and DA, all in one cyclic order. A couple of 900 N·cm in the opposite sense keeps the system in equilibrium. Find Q."]]],
["D1","Motion with calculus","Position, velocity and acceleration by differentiation and integration; rest; distance and displacement; a = v dv/dx",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A particle moves in a straight line: x = t³ − 5t² + 2t (metre, second). Find its velocity at t = 2 s."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"v = dx ÷ dt / a = dv ÷ dt"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"v = (t − 2)². The particle stops at t = 2. Does it turn back there?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"v = 3t² − 6t + 4 (m/s). Find the acceleration at t = 5 s."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A particle starts with velocity 1 m/s and a = 18t (m/s²). Find its velocity at t = 3 s."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"v = 2t − 6 (m/s). Find the distance covered from t = 0 to t = 4 s."]]],
["D2","Vector functions","Position, velocity and acceleration vectors; speed; displacement; average velocity",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"r = (t² + 2t) i + 8t j (metre). Find the speed at t = 2 s."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"v = dr ÷ dt / a = d²r ÷ dt²"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"r = t i + t² j. What is the shape of the path?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"r = (t² + 7t + 3) i + (15t − 1) j (metre). Find the length of the displacement from t = 0 to t = 1 s."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"r = (t² + 6t) i + 15t j (metre). Find the speed at t = 1 s."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"a = 14t i + 15 j (m/s²) and at t = 0 the velocity is i (m/s). Find the speed at t = 1 s."]]],
["D3","Motion graphs and relative velocity","Velocity–time and acceleration–time graphs; relative velocity; two trains",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"The figure is the velocity–time graph of a car (m/s, s). Find the displacement in 32 s."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"slope of the x–t graph = velocity / slope of the v–t graph = acceleration"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"You drive at 60 km/h and a truck looks at rest to you. What is the truck doing?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Two trains 160 m and 240 m long move in opposite directions on parallel tracks at 50 m/s and 30 m/s. How long do they take to pass each other completely?"],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"The figure is the velocity–time graph of a car (m/s, s). Find the displacement in 14 s."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"The figure is the velocity–time graph of a car (m/s, s). Find the displacement in 30 s."]]],
["D4","Newton's laws","Momentum, F = ma, resistance, friction, body sinking in sand",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A force of 40 N pulls a body of mass 5 kg along a horizontal plane against a resistance of 10 N. Find the acceleration."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"H = m v = momentum / F = m a = constant mass"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Action and reaction are equal and opposite. Why do they not cancel?"],
["Hit the brakes","يختار مسافة الفرملة عشان العربية تقف على الخط بالظبط.",3,"Mr. Abdallah drives at 20 m/s. The brakes give a uniform deceleration of 5 m/s². How far before the line must he start braking to stop exactly on it?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A force of 180 N pulls a body of mass 12 kg along a horizontal plane against a resistance of 108 N. Find the acceleration."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A body of mass 3 kg moves so that its displacement is s = (4t² + 5t) metre. Find its momentum at t = 2 s."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A body of mass 8 kg falls from 10 m onto sand and sinks 0.5 m. Find the resistance of the sand (g = 9.8 m/s²)."]]],
["D5","Lifts, slopes and pulleys","Lift and the reading of the scale; smooth inclined plane; simple pulley; table and pulley; pressure on the pulley",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A man of mass 60 kg stands in a lift that accelerates upwards at 2 m/s². Find the reaction of the floor (g = 9.8 m/s²)."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"lift accelerates up = R = m (g + a) / lift accelerates down = R = m (g − a)"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"A heavy box and a light box slide from rest down the same smooth slope. Which one is faster at the bottom?"],
["Scale in the lift","يختار الـ acceleration بتاعة الأسانسير عشان الميزان يقرا الرقم المطلوب.",3,"Mr. Abdallah's mass is 70 kg. He stands on a scale in a lift. What acceleration makes the reaction of the scale 826 N? (Upwards positive, g = 9.8 m/s².)"],
["Lift him with a pulley","يختار الكتلة على الناحية التانية من الـ pulley عشان يرفعه.",3,"Mr. Abdallah (60 kg) hangs from a light rope over a smooth pulley, with a weight of mass m on the other end. What m makes him move up at 1.4 m/s²? (g = 9.8 m/s²)"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A man of mass 50 kg stands in a lift that accelerates upwards at 2 m/s². Find the reaction of the floor (g = 9.8 m/s²)."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A man of mass 60 kg stands in a lift that accelerates upwards at 2.2 m/s². Find the reaction of the floor (g = 9.8 m/s²)."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A man of mass 70 kg stands in a lift that accelerates upwards at 2 m/s². Find the reaction of the floor (g = 9.8 m/s²)."]]],
["D6","Impulse and collision","Impulse, change of momentum, collisions, recoil of a gun, force–time graph, loss of kinetic energy",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A constant force of 80 N acts on a body for 0.2 s. Find its impulse."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"impulse = m (v − u) / momentum before = = momentum after"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"The same impulse acts on masses of 1 kg and 2 kg at rest. Compare their speeds after it."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A body of mass 9 kg moving at 20 m/s hits a body of mass 6 kg at rest, and they move as one body. Find their common speed."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A body of mass 3 kg moving at 20 m/s hits a body of mass 2 kg at rest, and they move as one body. Find their common speed."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A body of mass 5 kg moving at 6 m/s hits a body of mass 1 kg at rest, and they stick together. Find the kinetic energy lost."]]],
["D7","Work and kinetic energy","Work of a constant and a variable force, work by vectors, force–distance graph, work and energy principle",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find the kinetic energy of a body of mass 6 kg that moves at 12 m/s."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"W = F s cos θ / T = ½ m v²"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"A stone goes up and comes back to your hand. What is the total work done by its weight?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A body of mass 2 kg moving at 10 m/s meets a constant resistance of 20 N. How far does it go before it stops?"],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A force of 30 N acts at 60° to the direction of motion. Find the work it does over 4 m."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A body of mass 12 kg starts from rest and a = 2t (m/s²). Find the work done on it in the first 4 seconds."]]],
["D8","Potential energy and power","Potential energy, conservation of energy, power, horse power, greatest speed, work from power by integration",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find the potential energy of a body of mass 10 kg at a height of 3 m above the ground (g = 9.8 m/s²)."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"P = m g h / T + P = constant with no resistance"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"A car moves at its greatest speed. What is its acceleration?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A car of 20 horsepower moves at its greatest speed on a horizontal road against a resistance of 980 N. Find that speed (1 horse = 735 watt)."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A body falls from rest through 10 m. Find its speed there (g = 9.8 m/s²)."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"The work done by a machine is W = 9t² + 12t (joule). Find its power at t = 2 s."]]],
["C1","Derivatives","Chain rule, implicit and parametric differentiation, e and ln, higher derivatives",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"y = (x + 3)². Find dy/dx at x = 2."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"d/dx eˣ = eˣ / d/dx ln x = 1 ÷ x"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"You differentiate y = x⁶ seven times. What do you get?"],
["Walk the curve","يمشّي مستر عبدالله على المنحنى ويوقفه عند الـ slope المطلوب.",3,"Mr. Abdallah walks on the curve y = x² − 6x + 10. Stop him where the slope of the tangent is 0."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"x = t², y = 4t³. Find d²y/dx² at t = 1."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"x² + y² = 5. Find dy/dx at (1, 2)."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"x = t², y = 2t³. Find d²y/dx² at t = 3."]]],
["C2","Tangents and normals","Equation and slope of the tangent and the normal; tangent parallel to an axis or at a given angle",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"At which x does the tangent to y = 3x² − 1x have slope −13?"],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"slope of the tangent = dy ÷ dx at the point / slope of the normal = −1 ÷ slope of the tangent"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"y = |x|. What is the tangent at x = 0?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"The tangent to y = 4/x at any point makes a triangle with the two axes. Find the area of the triangle for the point where x = 1."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"The tangent to y = 2x² − 3x at a point makes 45° with the positive x-axis. Find x at that point."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"The tangent to y = 18/x at any point makes a triangle with the two axes. Find the area of the triangle for the point where x = 1."]]],
["C3","Related rates","Rates with cube, circle, sphere, ladder, rectangle and shadow",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A ladder 13 m long leans on a vertical wall. Its lower end slides away at 12 m/min. How fast does the upper end slide down when the lower end is 5 m from the wall?"],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"cube, dV/dt = 3x² (dx/dt) / circle, dA/dt = 2πr (dr/dt)"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"The foot of a ladder slides away at a constant speed. What does the top do as it gets near the ground?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A particle moves on y = 2x³ − 3x² + 4. At x = 3 its x-coordinate grows at 0.5 unit/s. Find the rate of change of its y-coordinate."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Two adjacent sides of a rectangle are 12 cm and 7 cm. The first grows at 3 cm/s and the second shrinks at 2 cm/s. Find the rate of change of its area at that moment."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A man 1.8 m tall walks away from a lamp post 4.8 m high at 0.75 m/s. How fast does the length of his shadow grow?"]]],
["C4","Behaviour of a curve","Increasing and decreasing, local and absolute extrema, inflection points, finding constants",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"f(x) = x³ − 3x² . At which x is there a local maximum?"],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"f ′(x) > 0 = f is increasing / f ″(x) > 0 = curve convex downwards"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Can a local maximum value of f be smaller than one of its local minimum values?"],
["Walk the curve","يمشّي مستر عبدالله على المنحنى ويوقفه عند الـ slope المطلوب.",3,"Mr. Abdallah walks on the curve y = x² − 6x + 10. Stop him where the slope of the tangent is 0."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"The curve y = x³ − 9x² + 7x has one point of inflection. Find its x-coordinate."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"f(x) = x² − 4x + 2 on [0, 5]. Find its smallest value."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"y = x³ + ax² + b has a point of inflection at (−1, 4). Find a + b."]]],
["C5","Behaviour from the graph","Reading f from the graph of f ′ and f ″: extrema, intervals, convexity",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"The figure is the graph of f ′. At which x does f have a local maximum?"],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"the graph of f ′ is above the x-axis = f is increasing / the graph of f ′ is below the x-axis = f is decreasing"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"You move the whole graph of f up by 3. What happens to the graph of f ′?"],
["Walk on f ′","يمشي على رسمة f ′ ويقف عند الـ max أو الـ min أو الـ inflection بتاع f.",3,"The figure is the graph of f ′. Stop Mr. Abdallah at the x where f has a local minimum."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"The figure is the graph of f ′. At which x does f have a local maximum?"],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"The figure is the graph of f ′. At which x does f have a local maximum?"],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"The figure is the graph of f ′. At which x does f have a local maximum?"]]],
["C6","Greatest and smallest","Word problems on the greatest and the smallest value: areas, boxes, products and sums",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"The sum of two positive numbers is 16. Find their greatest product."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"fixed perimeter = the greatest rectangle is a square / first step = write the quantity in one variable"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"You make an open box from a square sheet of side a. The equation V ′ = 0 gives x = a/6 and x = a/2. Why do you leave a/2?"],
["Greatest area","يختار أبعاد ملعب بسور محدود عشان المساحة تبقى أكبر ما يمكن.",3,"A rectangular pitch is fenced on all sides with 60 m of fence. Find the width x that gives the greatest area."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"An open box has a square base and a volume of 864 cm³. Find the smallest area of the sheet that makes it."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"An open box has a square base and a volume of 256 cm³. Find the smallest area of the sheet that makes it."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"An open box has a square base and a volume of 2048 cm³. Find the smallest area of the sheet that makes it."]]],
["C7","Integration","Definite and indefinite integrals, substitution, equation of a curve from its slope",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find ∫ (9x² + 3) dx from 0 to 3."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"∫ eˣ dx = eˣ + C / ∫ (1 ÷ x) dx = ln |x| + C"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Can a definite integral be negative?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find ∫ x (x² + 1) dx from 0 to 1."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Find ∫ (2x ÷ (x² + 9)) dx."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find ∫ 23x eˣ dx from 0 to 1."]]],
["C8","Integration methods","Substitution, integration by parts, odd and even functions, properties of the definite integral",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"∫ 6x e^(6x²) dx = m e^(6x²) + C. Find m."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"∫ f(x) dx from −a to a, f odd = 0 / ∫ f(x) dx from −a to a, f even = 2 ∫ f(x) dx from 0 to a"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"What is ∫ (x⁵ + x³ + sin x) dx from −2 to 2, without any calculation?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find ∫ (2x³ + 4) dx from −1 to 1."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Find ∫ 16 (ln x)³ ÷ x dx from 1 to e."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find ∫ 16 (ln x) ÷ x dx from 1 to e."]]],
["C9","Areas and volumes","Area under a curve and between curves; volume of revolution about the x-axis",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find the area bounded by y = 2x², the x-axis and x = 6."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"area under y = f(x) = ∫ f(x) dx / area between two curves = ∫ (f − g) dx"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"You turn the region under y = √(r² − x²) about the x-axis. What solid do you get?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find the total area bounded by y = x² − 18x, the x-axis, x = 0 and x = 27."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Find the area bounded by y = x², the x-axis and x = 3."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find the total area bounded by y = x² − 6x, the x-axis, x = 0 and x = 9."]]],
["A1","Binomial theorem","General term, middle term, coefficients, sum of the coefficients",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find the coefficient of x² in the expansion of (1 + 3x)⁶."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"T(r+1) of (x + a)ⁿ = ⁿCᵣ xⁿ⁻ʳ aʳ / number of terms of (x + a)ⁿ = n + 1"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"What is the sum of the coefficients of (1 − x)⁹?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find the coefficient of the middle term of (x + 2)⁸."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"In the expansion of (x + 2)¹⁶, the 4th term from the end is the term of which order from the start?"],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"In the expansion of (1 + x)ⁿ, the coefficients of T₂ and T₁₀ are equal. Find n."]]],
["A2","Special terms and ratios","Term free of x, ratio of consecutive terms, finding n",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find the term free of x in the expansion of (x² + 2/x)⁹."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"term free of x = the power of x is 0 / T(r+1) ÷ T(r) = (n − r + 1) ÷ r × (second ÷ first)"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"You add (1 + √5)⁸ and (1 − √5)⁸. What kind of number do you get?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find the coefficient of x⁷ in the expansion of (x² + 1/x)⁸."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"In the expansion of (1 + x)ⁿ, the coefficient of T₃ is 36. Find n."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"In (1 + x)ⁿ the coefficients of T₅ and T₆ are in the ratio 5 : 7. Find n."]]],
["A3","Complex numbers","Powers of i, operations, conjugate, modulus, equality, square roots",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find (1 + i)(4 − 3i)."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"i² = −1 / i⁴ = 1"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"Which of these is always a real number that is not negative?"],
["Round the unit circle","يلف على الـ unit circle لحد النقطة اللي بتمثل الـ complex number.",3,"Take Mr. Abdallah to the point that represents i⁷."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"x + yi is a square root of 15 + 8i and x > 0. Find x."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Find i⁸³."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"(7 + 9i) ÷ (3 + i) = x + yi. Find x + y."]]],
["A4","Trigonometric form and roots","Trigonometric and exponential form, De Moivre, roots of a number",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"z₁ = 4 (cos 25° + i sin 25°) and z₂ = 4 (cos 65° + i sin 65°). Find the angle of z₁ z₂."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"z = r (cos θ + i sin θ) = trigonometric form / z = r e^(iθ) = exponential form"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"|z| = 1. What is 1 ÷ z?"],
["Round the unit circle","يلف على الـ unit circle لحد النقطة اللي بتمثل الـ complex number.",3,"Take Mr. Abdallah to the point that represents i²²."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"z₁ = 6 (cos 70° + i sin 70°) and z₂ = 2 (cos 50° + i sin 50°). Find the angle of z₁ z₂."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Find (1 + i)¹⁶."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find (√3 + i)¹²."]]],
["A5","Cube roots of unity","Properties of 1, ω and ω²; simplifying powers and fractions",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find 1 + 7ω + 7ω²."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"1 + ω + ω² = 0 / ω³ = 1"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"What is the sum of any three consecutive powers of ω?"],
["Round the unit circle","يلف على الـ unit circle لحد النقطة اللي بتمثل الـ complex number.",3,"Take Mr. Abdallah to the point that represents i⁷."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find 8 + 4ω + 4ω²."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Find (1 + ω)⁵."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find (1 + ω − ω²)⁶."]]],
["G1","Coordinates and vectors","Distance, midpoint, sphere, length of a vector, direction angles",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"x² + y² + z² − 6x + 2y − 6z + 3 = 0 is a sphere. Find its radius."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"xy-plane = z = 0 / z-axis = x = 0 and y = 0"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"A vector makes equal angles with the three axes. Can each angle be 60°?"],
["Fly to the point","يطيّر مستر عبدالله لنقطة في الفراغ بـ x و y و z.",3,"A(0, 2, 1) and B(4, 6, 5). Fly Mr. Abdallah to the midpoint of AB."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A = (2, 3, k), k > 0 and |A| = 7. Find k."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A vector makes 90° with the x-axis and 45° with the y-axis. Find the acute angle it makes with the z-axis."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"A vector makes 60° with the x-axis and 45° with the y-axis. Find the acute angle it makes with the z-axis."]]],
["G2","Scalar product","Scalar product, angle between vectors, perpendicular vectors, component",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"A = (2, 3, 1) is perpendicular to B = (4, k, −2). Find k."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"A · B = |A| |B| cos θ / A · B = 0 = A ⟂ B"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"When does A · B reach its greatest value, for fixed lengths?"],
["Set the vector","يغيّر k لحد ما الـ vectors يبقوا perpendicular أو parallel.",3,"A = (k, 2, 1) and B = (3, −4, 2). Find k so that A is perpendicular to B."],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"|A| = 3, |B| = 2 and A · B = −1. Find (A + B) · (A + B)."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"|A| = 3, |B| = 4 and A · B = 1. Find (A + B) · (A + B)."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find the angle between A = (1, 0, 1) and B = (1, 1, 0)."]]],
["G3","Vector product","Vector product, area of a triangle and a parallelogram, volume of a parallelepiped, parallel vectors",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"|A| = 7, |B| = 2 and the angle between them is 30°. Find |A × B|."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"|A × B| = |A| |B| sin θ / A × B = 0 = A ∥ B"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"A student writes A × B = B × A. What is wrong?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"Find the volume of the parallelepiped with edges A = (3, 0, 0), B = (3, 4, 0) and C = (1, 2, 4)."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"|A| = 3, |B| = 8 and the angle between them is 30°. Find |A × B|."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find the area of triangle ABC: A(1, 1, 1), B(3, 1, 1), C(1, 4, 5)."]]],
["G4","The straight line","Equations of the line, angle between two lines, parallel and perpendicular lines, meeting a plane",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"(x − 5)/1 = (y − 3)/2 = (z − 3)/2. Find the cosine of the angle this line makes with the positive z-axis."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"r = A + t d = vector equation / (x − x₁)/a = (y − y₁)/b = (z − z₁)/c = Cartesian equation"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"How many vector equations can one straight line have?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"The lines with directions (2, −4, 10) and (1, 3, k) are perpendicular. Find k."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"Where does the line r = (4, 4, 4) + t (−2, 3, −2) meet the xy-plane?"],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find the measure of the acute or right angle between the lines with directions (1, −1, 0) and (0, 1, 1)."]]],
["G5","The plane","Equation of the plane, intercepts, parallel and perpendicular planes, line meets plane",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"The plane through A(−1, 1, 1) with normal (2, 2, 1) is 2x + 2y + z + D = 0. Find D."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"n · r = n · A = vector equation / ax + by + cz + D = 0 = n = (a, b, c)"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"What do you know about the plane 3x − y + 2z = 0?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"The plane x/1 + y/4 + z/6 = 1 and the three coordinate planes make a pyramid. Find its volume."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"The line r = (1, 1, 0) + t (2, 1, 1) meets the plane x − y + 2z = 6. Find t at the point they share."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"The plane x/2 + y/2 + z/9 = 1 and the three coordinate planes make a pyramid. Find its volume."]]],
["G6","Relative positions","Line with line, line with plane, plane with plane; projection and reflection of a point",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"The line r = (1, 0, 2) + t (1, −2, 4) is parallel to the plane with normal (2, k, 1). Find k."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"d₁ ∥ d₂, no common point = two parallel lines / not parallel, no common point = two skew lines"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"The direction of a line is perpendicular to the normal of a plane. Where can the line be?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"The line r = (1, 0, 2) + t (4, 2, 1) is parallel to the plane with normal (1, k, 2). Find k."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"The line with direction (2, k, 2) is perpendicular to the plane x + 4y + z = 6. Find k."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find the reflection of A(4, 4, 3) in the plane x + y + z = 8."]]],
["G7","Distances and angles","Point to plane, two parallel planes, point to line; angle of a line with a plane and of two planes; sphere touching a plane",[["Build the bridge","كوبري من 5 ألواح. كل إجابة صح بتحط لوح، والأسئلة بتصعب لوح ورا لوح (حساب + سؤال فهم).",5,"Find the distance between the planes 2x + 3y + 6z = 2 and 2x + 3y + 6z = 16."],
["Wire the lights","يوصّل كل مصطلح أو قانون بمعناه، وتنوّر 4 لمبات. مراجعة تعريفات وقوانين.",4,"point to plane = |n · A + D| ÷ |n| / point to line = |AP × d| ÷ |d|"],
["The thinker's chest","4 أسئلة فهم وذكاء من غير حساب تقريبًا. كل إجابة بتجيب مفتاح للصندوق.",4,"A sphere of radius 5 has its centre 5 units from a plane. What is their common part?"],
["Crack the vault","3 مسائل يكتب ناتجها رقم بنفسه، من غير اختيارات. كل ناتج بيفتح قفل.",3,"A sphere with centre (3, 3, 3) touches the plane x + 2y + 2z = 21. Find its radius."],
["Fix the machine","يرتب خطوات حل مسألتين، وبعدها يكتشف السطر الغلط في مسألتين.",4,"A sphere with centre (1, 3, 3) touches the plane 2x + 3y + 6z = 57. Find its radius."],
["Boss fight","5 ضربات لوحش الفرع. أصعب أسئلة الـ chapter، وآخر سؤال هو الأقوى. لو خلّصها فتح الـ chapter اللي بعده.",5,"Find the distance from P(3, 4, 0) to the line r = (0, 0, 0) + t (0, 0, 1)."]]],
["K1","Arabic","الإعراب / النواسخ / الأساليب والعدد / الصرف والمشتقات / البلاغة: علم البيان / البلاغة: البديع والمعاني / الأدب: المدارس الأدبية",[["الإعراب","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (النعت، الحال، المفعول لأجله، المفعول معه، الاستثناء المفرغ)",5,"«وقف الجميعُ احترامًا للمعلم». ما إعراب «احترامًا»؟"],
["النواسخ","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (كان وأخواتها، إن وأخواتها، كاد وأخواتها، لا النافية للجنس، ما الكافة)",5,"«كاد المطرُ ينهمر». أين خبر «كاد»؟"],
["الأساليب والعدد","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (النداء، العدد، المدح والذم، الاختصاص، اقتران جواب الشرط بالفاء)",5,"«نِعمَ الخلقُ الصدقُ». أين المخصوص بالمدح؟"],
["الصرف والمشتقات","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (اسم الفاعل، اسم المفعول، اسم الآلة، اسم المكان)",5,"ما اسم المفعول من الفعل «قالَ»؟"],
["البلاغة: علم البيان","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (التشبيه، الاستعارة المكنية والتصريحية، الكناية، المجاز المرسل)",5,"«هذا الموظف نظيفُ اليد». ما الصورة البيانية؟"],
["البلاغة: البديع والمعاني","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (الطباق، الجناس، أغراض الاستفهام، القصر، التمني)",5,"﴿هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ﴾. ما غرض الاستفهام؟"],
["الأدب: المدارس الأدبية","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (الإحياء والبعث، الاتجاه الوجداني، الديوان، أبولو)",5,"من أعلام مدرسة الديوان؟"]]],
["K2","History of Egypt","الحملة الفرنسية (1798 - 1801) / محمد علي وبناء الدولة / من سعيد إلى إسماعيل / الثورة العرابية والاحتلال / ثورة 1919 وما بعدها / ثورة يوليو وحرب أكتوبر",[["الحملة الفرنسية (1798 - 1801)","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (أسباب الحملة ومعاركها وقادتها ونتائجها)",5,"ما أهم نتيجة لمعركة أبي قير البحرية في أغسطس 1798؟"],
["محمد علي وبناء الدولة","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (توليه الحكم، التخلص من المماليك، الاحتكار، تسوية 1840)",5,"ممّن تخلص محمد علي في مذبحة القلعة سنة 1811؟"],
["من سعيد إلى إسماعيل","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (قناة السويس، الحياة النيابية، الديون والتدخل الأجنبي)",5,"ما المجلس النيابي الذي أنشأه إسماعيل سنة 1866؟"],
["الثورة العرابية والاحتلال","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (عرابي، التل الكبير، دنشواي، مصطفى كامل، الحماية)",5,"ما أهم أثر لحادثة دنشواي سنة 1906؟"],
["ثورة 1919 وما بعدها","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (أسباب الثورة، تصريح 1922، الدستور، معاهدة 1936)",5,"أي حزب فاز في أول انتخابات بعد دستور 1923؟"],
["ثورة يوليو وحرب أكتوبر","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (الجمهورية، التأميم، العدوان الثلاثي، الوحدة، العبور)",5,"ما الدول التي شاركت في العدوان الثلاثي سنة 1956؟"]]],
["K3","Religious history","السيرة النبوية / الخلفاء الراشدون / مصر المسيحية والإسلامية",[["السيرة النبوية","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (الهجرة، الغزوات، صلح الحديبية)",5,"في أي سنة هجرية كانت غزوة بدر؟"],
["الخلفاء الراشدون","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (أعمال أبي بكر وعمر وعثمان وعلي)",5,"من أمر بنسخ المصحف وإرسال النسخ إلى الأمصار؟"],
["مصر المسيحية والإسلامية","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (مرقس الرسول، التقويم القبطي، الفتح الإسلامي، الأزهر، عين جالوت)",5,"في عهد أي دولة بُني الجامع الأزهر؟"]]],
["K4","Chemistry","Transition elements / Chemical analysis / Chemical equilibrium / Electrochemistry / Organic chemistry",[["Transition elements","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Electron configuration, colour, oxidation states, catalysts)",5,"Which ion is colourless in water?"],
["Chemical analysis","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Tests for ions, flame colours, titration)",5,"A salt gives a brick-red flame. Which ion does it have?"],
["Chemical equilibrium","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Le Chatelier, Kc, pH, solubility product)",5,"What is the pH of 0.01 M HCl?"],
["Electrochemistry","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Galvanic cells, e.m.f., electroplating, Faraday, corrosion)",5,"You want to cover a spoon with silver. Where do you connect it?"],
["Organic chemistry","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Hydrocarbons, alcohols, esters, benzene)",5,"Ethanol is heated with concentrated H₂SO₄ at 180 °C. What do you get?"]]],
["K5","Physics","Electric current and Kirchhoff / Magnetic effect of the current / Electromagnetic induction / Alternating current / Modern physics",[["Electric current and Kirchhoff","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Resistance, internal resistance, Kirchhoff’s laws)",5,"A wire is stretched until its length doubles. What happens to its resistance?"],
["Magnetic effect of the current","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Fields of wires and coils, force on a wire, galvanometer)",5,"Which rule gives the direction of the force on a wire in a magnetic field?"],
["Electromagnetic induction","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Faraday, Lenz, transformer, power lines)",5,"The flux through a coil of 100 turns changes by 0.02 Wb in 0.1 s. What is the induced e.m.f.?"],
["Alternating current","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Effective value, coil and capacitor, impedance, resonance)",5,"In a pure coil on AC, how are voltage and current related?"],
["Modern physics","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Photons, photoelectric effect, de Broglie, laser, semiconductors)",5,"Which one is a property of laser light?"]]],
["K6","English","Grammar: tenses / Grammar: structures / Vocabulary / Functions and writing",[["Grammar: tenses","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Past perfect, present perfect, future forms)",5,"Look at those dark clouds! It ______."],
["Grammar: structures","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Conditionals, passive, reported questions, inversion)",5,"She asked me where ______."],
["Vocabulary","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Collocations, synonyms, phrasal verbs, word families)",5,"The meeting was put off until Sunday. \"Put off\" means ______."],
["Functions and writing","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Everyday language, linking words, letters, punctuation)",5,"______ it was raining, they finished the match."]]],
["K7","Religion and values","القرآن الكريم / قصص الأنبياء / العبادات / الأخلاق والمعاملات / هل تعلم؟ معلومات دينية",[["القرآن الكريم","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (السور، أول ما نزل، البسملة)",5,"ما السورة التي لا تبدأ بالبسملة؟"],
["قصص الأنبياء","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (نوح، يونس، يوسف، داود، زكريا عليهم السلام)",5,"من النبي الذي فسّر رؤيا ملك مصر عن البقرات السبع؟"],
["العبادات","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (الصلاة، الزكاة، الحج، التيمم)",5,"ماذا يفعل الحجاج يوم التاسع من ذي الحجة؟"],
["الأخلاق والمعاملات","5 أسئلة من السهل للصعب، وكل إجابة صح بتحط لوح في الكوبري. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (بر الوالدين، الإخلاص، الأمانة، الغيبة، لا ضرر ولا ضرار)",5,"«إنما الأعمال بالنيات». إلى أي خلق يدعو الحديث؟"],
["هل تعلم؟ معلومات دينية","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (معلومات إسلامية متنوعة)",5,"لماذا يأتي رمضان كل سنة مبكرًا عن السنة السابقة؟"]]],
["Q1","IQ test","Number patterns / Letters and words / Odd one out / Logic / Clocks and calendars / See it in your mind / Careful, it is a trap / Riddles with numbers",[["Number patterns","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Find the rule, then the next number)",5,"3, 6, 11, 18, 27, ?"],
["Letters and words","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Codes, analogies, hidden words)",5,"CAT is written DBU in a code. How do you write DOG?"],
["Odd one out","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Three share one property and one does not)",5,"Which shape is different?"],
["Logic","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (What must be true, and what only may be true)",5,"All roses are flowers. Some flowers are white. What follows for sure?"],
["Clocks and calendars","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Angles of the hands, days of the week)",5,"What is the angle between the hands at 3:30?"],
["See it in your mind","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Turning, folding, cutting a cube)",5,"A cube is painted outside and cut into 27 equal small cubes. How many have no paint?"],
["Careful, it is a trap","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (The first answer in your head is usually wrong)",5,"5 machines make 5 toys in 5 minutes. How long do 100 machines need for 100 toys?"],
["Riddles with numbers","5 ألغاز ذكاء من غير قوانين. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Read every word)",5,"Two fathers and two sons eat three eggs, one egg each. How?"]]],
["Q2","Story problems","Speed and work / Money / Ages, marks and counting / Around the house",[["Speed and work","5 مواقف ومسائل من الحياة. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Time, speed, working together)",5,"Ali paints a room in 3 hours. Omar needs 6 hours. How long do they need together?"],
["Money","5 مواقف ومسائل من الحياة. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Discount, profit, sharing)",5,"Three friends share 900 pounds in the ratio 2 : 3 : 4. What is the largest share?"],
["Ages, marks and counting","5 مواقف ومسائل من الحياة. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Set up one equation)",5,"A farm has chickens and rabbits: 10 heads and 28 legs. How many rabbits?"],
["Around the house","5 مواقف ومسائل من الحياة. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Recipes, batteries, maps, water)",5,"On a map of scale 1 : 100 000, two villages are 5 cm apart. What is the real distance?"]]],
["Q3","Solve it in real life","Study and friends / Safe and smart decisions",[["Study and friends","5 مواقف ومسائل من الحياة. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Planning, memory, focus, disagreement)",5,"You and your friend disagree about a team project. What is the best first step?"],
["Safe and smart decisions","5 مواقف ومسائل من الحياة. لو غلط بيشوف الصح والسبب، والسؤال يرجعله في الآخر. (Scams, fire, electricity, news, saving)",5,"You see shocking news online. What do you do before sharing it?"]]],
["Q4","Did you know?","Physics around you / Light, sound and heat / Chemistry of daily life / Kitchen science / Your body and nature / Egypt and great minds",[["Physics around you","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (Sky, thunder, ice, space)",5,"Why does ice float on water?"],
["Light, sound and heat","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (Sunlight, rainbow, ships, microwaves)",5,"Can you hear an explosion in space?"],
["Chemistry of daily life","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (Onions, soap, rust, diamond, balloons)",5,"Why do you cry when you cut an onion?"],
["Kitchen science","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (Apples, bread, salt, air, safety)",5,"What makes bread dough rise?"],
["Your body and nature","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (Skin, heart, bones, octopus, plants)",5,"How many bones does an adult have?"],
["Egypt and great minds","يخمّن الأول من 4 اختيارات، والمعلومة الصح بتظهر تحتها. الغلط مش بيخسّره أرواح. (Pyramid, fractions, Eratosthenes, Al-Khwarizmi, Zewail)",5,"For how long was the Great Pyramid the tallest building in the world, about?"]]]];
