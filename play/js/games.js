/* Every game: make(level) gives numbers, ans(p) the exact answer, draw(v, p, run) the scene.
   run is null while choosing, then goes from 0 to 1 after the student confirms. */
if (typeof require !== 'undefined') Object.assign(globalThis, require('./art.js'));
const pick = a => a[Math.floor(Math.random() * a.length)], sin30 = .5, G = 9.8;
const N = x => String(Math.round(x * 100) / 100).replace('-', '−');
const near = (v, a, tol) => Math.abs(v - a) <= tol + 1e-9;
const floor = y => line(0, y, 400, y, 3);
const prop = (x, y) => support(x, y, 30, 30);
/* reaction gauge under a support */
const gauge = (x, y, v, max, t, name) => `<rect x="${fx(x - 9)}" y="${y}" width="18" height="74" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="${fx(x - 7)}" y="${fx(y + 72 - 70 * clamp(v / max) * t)}" width="14" height="${fx(70 * clamp(v / max) * t)}" fill="${RED}" rx="2"/>` + text(x, y + 94, `${name} = ${N(v * t)} N`, 14, x < 80 ? 'start' : x > 320 ? 'end' : 'middle', x < 80 ? `dx="-24"` : x > 320 ? 'dx="24"' : '');

const GAMES = [
  { id: 'stand', br: 'Statics', name: 'Where do I stand?', blurb: 'Move Mr. Abdallah along the rod until the reactions are as required.', unit: 'm', label: 'x', step: .25, tol: .01,
    make: l => l === 0 ? { l, ...pick([{ L: 8, P: 600, Q: 300, b: 2 }, { L: 10, P: 800, Q: 400, b: 2 }, { L: 8, P: 700, Q: 350, b: 1 }, { L: 8, P: 500, Q: 250, b: 1 }, { L: 10, P: 800, Q: 200, b: 2 }]), W: 0 }
      : l === 1 ? { l, Q: 0, ...pick([{ L: 6, P: 600, W: 300 }, { L: 8, P: 600, W: 300 }, { L: 8, P: 800, W: 400 }, { L: 7, P: 700, W: 200 }, { L: 5, P: 500, W: 100 }]) }
      : { l, Q: 0, ...pick([{ L: 10, c: 7, W: 600, P: 800 }, { L: 10, c: 6, W: 800, P: 400 }, { L: 12, c: 8, W: 600, P: 600 }, { L: 12, c: 9, W: 400, P: 600 }, { L: 10, c: 7, W: 300, P: 600 }]) },
    react: (x, p) => { const c = p.c || p.L, B = (p.P * x + p.W * p.L / 2 + p.Q * (p.b || 0)) / c; return [p.P + p.W + p.Q - B, B]; },
    q: p => p.l === 0 ? `A light rod AB, ${p.L} m long, rests on supports at A and B. A box of ${p.Q} N is ${p.b} m from A. Mr. Abdallah weighs ${p.P} N. Where must he stand so that the two reactions are equal?`
      : p.l === 1 ? `A uniform rod AB, ${p.L} m long and of weight ${p.W} N, rests on supports at A and B. Mr. Abdallah weighs ${p.P} N. Where must he stand so that R(A) = 2 R(B)?`
      : `A uniform rod AB, ${p.L} m long and of weight ${p.W} N, rests on supports at A and C, where AC = ${p.c} m. Mr. Abdallah weighs ${p.P} N. How far from A can he stand before the rod is about to tilt?`,
    min: () => 0, max: p => p.L, start: p => p.l === 2 ? 1 : p.L / 2,
    ans: p => p.l === 0 ? p.L / 2 + p.Q * (p.L / 2 - p.b) / p.P : p.l === 1 ? p.L * ((p.P + p.W) / 3 - p.W / 2) / p.P : p.c + p.W * (p.c - p.L / 2) / p.P,
    drag: (x, y, p) => (x - 40) / 320 * p.L,
    draw(v, p, r) {
      const X = m => 40 + m / p.L * 320, c = p.c || p.L, [A, B] = this.react(v, p), t = r === null ? 0 : ease(clamp(r * 1.4)), over = A < -1e-6 && r !== null ? 16 * ease(clamp(r * 1.5 - .3)) : 0;
      const Y = 222, on = r !== null && near(v, this.ans(p), this.tol);
      const top = beam(X(0), X(p.L)) + (p.Q ? crate(X(p.b), -5, 50, 38, p.Q + ' N') : '') + (p.W ? arrow(X(p.L / 2), 0, X(p.L / 2), 40) + text(X(p.L / 2) + 8, 38, p.W + ' N', 14, 'start') : '') + guy(X(v), -6, { s: .92, pose: r !== null && on && r > .6 ? 'cheer' : 'stand', oops: over > 4, step: r === null ? v * .8 : 0, flip: v > p.L / 2 });
      return `<g transform="rotate(${fx(over)} ${fx(X(c))} ${Y})"><g transform="translate(0 ${Y})">${top}</g></g>` + prop(X(0), Y + 6) + prop(X(c), Y + 6) + text(X(0) - 22, Y + 6, 'A') + text(X(c) + (p.c ? 22 : 24), Y + 28, p.c ? 'C' : 'B') +
        (r === null ? dim(X(0), 290, X(v), 'x', false) + (p.Q ? dim(X(0), 336, X(p.b), p.b + ' m') : p.c ? dim(X(0), 336, X(p.c), p.c + ' m') : '') + dim(X(0), 382, X(p.L), p.L + ' m')
          : gauge(X(0), 268, Math.max(0, A), p.P + p.W + p.Q, t, 'R(A)') + gauge(X(c), 268, B, p.P + p.W + p.Q, t, p.c ? 'R(C)' : 'R(B)'));
    },
    hint(v, p) { const [A, B] = this.react(v, p); return p.l === 2 ? (v > this.ans(p) ? 'The rod tilted. Move closer to C.' : 'R(A) is still more than zero, so he can go further.') : A > (p.l ? 2 * B : B) ? 'R(A) is too large. Move towards B.' : 'R(B) is too large. Move towards A.'; },
    sol: p => p.l === 0 ? [`R(A) = R(B) = (${p.P} + ${p.Q}) ÷ 2 = ${(p.P + p.Q) / 2} N`, `Moments about A: ${p.Q} × ${p.b} + ${p.P} x = ${(p.P + p.Q) / 2} × ${p.L}`]
      : p.l === 1 ? [`3 R(B) = ${p.P} + ${p.W}, so R(B) = ${(p.P + p.W) / 3} N`, `Moments about A: ${p.W} × ${p.L / 2} + ${p.P} x = ${(p.P + p.W) / 3} × ${p.L}`]
      : ['About to tilt about C, so R(A) = 0', `Moments about C: ${p.W} × (${p.c} − ${p.L / 2}) = ${p.P} (x − ${p.c})`] },

  { id: 'seesaw', br: 'Statics', name: 'Balance the beam', blurb: 'Moments about a point. His position balances the rod.', unit: 'm', label: 'x', step: .25, tol: .01,
    make: l => ({ l, ...pick([[{ W: 900, a: 2, P: 600 }, { W: 800, a: 3, P: 600 }, { W: 400, a: 3, P: 800 }, { W: 700, a: 2, P: 560 }], [{ W: 800, a: 4, V: 400, b: 1, P: 700 }, { W: 600, a: 4, V: 300, b: 2, P: 600 }, { W: 900, a: 3, V: 300, b: 1, P: 600 }, { W: 500, a: 4, V: 200, b: 1, P: 720 }], [{ W: 500, a: 3, U: 200, g: 1.5, P: 600 }, { W: 400, a: 4, U: 300, g: 2, P: 550 }, { W: 600, a: 3, U: 200, g: 1, P: 500 }, { W: 300, a: 3, U: 400, g: 1.5, P: 600 }]][l]) }),
    q: p => `${p.U ? 'A rod' : 'A light rod'} is pivoted at O. A box of ${p.W} N hangs ${p.a} m to the left of O${p.V ? ` and a box of ${p.V} N hangs ${p.b} m to the right of O` : ''}${p.U ? `. The rod weighs ${p.U} N and its weight acts ${p.g} m to the left of O` : ''}. Mr. Abdallah weighs ${p.P} N. How far to the right of O must he stand to balance the rod?`,
    min: () => .5, max: () => 5, start: () => 1, ans: p => (p.W * p.a + (p.U || 0) * (p.g || 0) - (p.V || 0) * (p.b || 0)) / p.P,
    drag: x => (x - 200) / 33,
    draw(v, p, r) {
      const m = 33, d = v - this.ans(p), ok = near(v, this.ans(p), this.tol), t = r === null ? 0 : ease(clamp(r * 1.5)), th = r === null ? 0 : clamp(d * 14, -17, 17) * t, Y = 226;
      const top = beam(-172, 172) + arrow(-p.a * m, 0, -p.a * m, 44) + text(-p.a * m, 64, p.W + ' N', 14) + (p.V ? arrow(p.b * m, 0, p.b * m, 44) + text(p.b * m + 26, 64, p.V + ' N', 14) : '') + (p.U ? arrow(-p.g * m, 0, -p.g * m, 44) + text(-p.g * m, 64, p.U + ' N', 14) : '') +
        guy(v * m, -6, { s: .92, flip: true, step: r === null ? v * .8 : 0, oops: r !== null && !ok && r > .35, pose: ok && r > .6 ? 'cheer' : 'stand' });
      return group(200, Y, th, top) + support(200, Y + 6, 68, 70, 'O') + floor(Y + 76) +
        (r === null ? dim(200, 330, 200 + v * m, 'x') + dim(200, 330, 200 - p.a * m, p.a + ' m') + (p.V ? dim(200, 376, 200 + p.b * m, p.b + ' m') : '') + (p.U ? dim(200, 376, 200 - p.g * m, p.g + ' m') : '') : text(200, 350, `Clockwise: ${N((p.P * v + (p.V || 0) * (p.b || 0)) * t)} N·m`, 17) + text(200, 380, `Anticlockwise: ${N((p.W * p.a + (p.U || 0) * (p.g || 0)) * t)} N·m`, 17));
    },
    hint(v, p) { return v > this.ans(p) ? 'The clockwise moment is larger. Move closer to O.' : 'The anticlockwise moment is larger. Move away from O.'; },
    sol: p => ['Clockwise moments = anticlockwise moments', `${p.P} x${p.V ? ` + ${p.V} × ${p.b}` : ''} = ${p.W} × ${p.a}${p.U ? ` + ${p.U} × ${p.g}` : ''}`] },

  { id: 'couple', br: 'Statics', name: 'Stop the spin', blurb: 'A couple is turning the rod. Set the distance between the forces to stop it.', unit: 'cm', label: 'd', step: 1, tol: .01,
    make: l => ({ l, ...pick([[{ M: 240, F: 8 }, { M: 360, F: 9 }, { M: 300, F: 12 }, { M: 450, F: 9 }], [{ M: 120, F: 8 }, { M: 180, F: 9 }, { M: 150, F: 10 }, { M: 200, F: 8 }], [{ M: 500, K: 140, F: 9 }, { M: 420, K: 120, F: 10 }, { M: 600, K: 150, F: 10 }, { M: 380, K: 80, F: 12 }]][l]) }),
    q: p => p.l === 0 ? `A couple of moment ${p.M} N·cm turns the rod clockwise. Two equal and opposite forces of ${p.F} N act perpendicular to the rod. Find the distance d between them that keeps the rod in equilibrium.`
      : p.l === 1 ? `A couple of moment ${p.M} N·cm turns the rod clockwise. Two equal and opposite forces of ${p.F} N act at 30° to the rod. Find the distance d along the rod between them that keeps it in equilibrium.`
      : `Two couples act on the rod: ${p.M} N·cm clockwise and ${p.K} N·cm anticlockwise. Two equal and opposite forces of ${p.F} N act perpendicular to the rod. Find the distance d between them that keeps it in equilibrium.`,
    min: () => 10, max: () => 60, start: () => 20, ans: p => (p.M - (p.K || 0)) / (p.F * (p.l === 1 ? sin30 : 1)),
    drag: x => Math.abs(x - 200) * 2 / 5.4,
    draw(v, p, r) {
      const ok = near(v, this.ans(p), this.tol), t = r === null ? 0 : r, th = r !== null && !ok ? (v < this.ans(p) ? 1 : -1) * 400 * t * t : 0, h = v * 2.7, Y = 236, a = p.l === 1 ? Math.PI / 6 : Math.PI / 2, dx = Math.cos(a) * 66, dy = Math.sin(a) * 66;
      const s = beam(-168, 168) + `<circle r="11" fill="currentColor"/>` + arrow(h, 0, h + dx, -dy, 5) + arrow(-h, 0, -h - dx, dy, 5) + text(h + dx * .6 + 30, -dy - (p.l === 1 ? 8 : -20), p.F + ' N', 15) + text(-h - dx * .6 - 30, dy + (p.l === 1 ? 22 : -10), p.F + ' N', 15) + (p.l === 1 ? text(h + 54, -13, '30°', 13) : '') + guy(0, -6, { s: .82, pose: ok && t > .5 ? 'cheer' : 'fly', oops: r !== null && !ok && t > .1 });
      return group(200, Y, th, s) + (r === null ? `<path d="M118 92A128 128 0 0 1 282 92" fill="none" stroke="currentColor" stroke-width="4"/>` + head(284, 94, .78, 15) + text(200, 40, p.M + ' N·cm', 17) + (p.K ? `<path d="M282 366A150 150 0 0 1 118 366" fill="none" stroke="currentColor" stroke-width="0"/>` + text(200, 400, `and ${p.K} N·cm anticlockwise`, 15) : '') + dim(200 - h, 342, 200 + h, 'd')
        : text(200, 374, `Couple of the forces = ${N(p.F * v * (p.l === 1 ? .5 : 1) * clamp(t * 1.6))} N·cm`, 16) + text(200, 398, `Needed = ${p.M - (p.K || 0)} N·cm`, 16));
    },
    hint(v, p) { return v < this.ans(p) ? 'The rod still turns clockwise. Increase the distance.' : 'It turned the other way. Decrease the distance.'; },
    sol: p => p.l === 1 ? ['Arm of the couple = d sin 30°', `${p.F} × d × 0.5 = ${p.M}`] : ['The two couples must cancel', `${p.F} × d = ${p.M}${p.K ? ` − ${p.K}` : ''}`] },

  { id: 'brake', br: 'Dynamics', name: 'Hit the brakes', blurb: 'Choose the braking distance that stops his car exactly on the line.', unit: 'm', label: 's', step: .5, tol: .01,
    make: l => ({ l, ...pick([[{ u: 20, a: 5 }, { u: 10, a: 2 }, { u: 12, a: 4 }, { u: 15, a: 3 }, { u: 30, a: 10 }], [{ u: 20, a: 5, w: .5 }, { u: 10, a: 2, w: 1 }, { u: 12, a: 4, w: .5 }, { u: 16, a: 4, w: .5 }], [{ f: 3, d: 40, a: 6 }, { f: 2, d: 45, a: 5 }, { f: 4, d: 30, a: 8 }, { f: 5, d: 24, a: 4 }]][l]) }),
    q: p => p.f ? `A car starts from rest with acceleration ${p.f} m/s² for ${p.d} m. Then Mr. Abdallah brakes with a uniform deceleration of ${p.a} m/s². Find the braking distance s needed to stop on the line.`
      : `Mr. Abdallah drives at ${p.u} m/s. ${p.w ? `His reaction time is ${p.w} s, then the` : 'The'} brakes give a uniform deceleration of ${p.a} m/s². How far before the line must he ${p.w ? 'see it' : 'start braking'} to stop exactly on it?`,
    min: () => 0, max: () => 60, start: () => 10, need: p => p.f ? p.f * p.d / p.a : p.u * (p.w || 0) + p.u * p.u / (2 * p.a), ans(p) { return this.need(p); },
    drag: x => (340 - x) / 4.9,
    draw(v, p, r) {
      const X = d => 340 - d * 4.9, need = this.need(p), Y = 262, u = p.f ? Math.sqrt(2 * p.f * p.d) : p.u, w = p.w || 0, T = w + u / p.a, stop = X(v) + need * 4.9, ok = near(v, need, this.tol);
      let x = X(v) - 42, spin = 0;
      if (r !== null) { const q = clamp(r * 1.25) * T, s = q < w ? u * q : u * w + u * (q - w) - p.a * (q - w) ** 2 / 2; x = X(v) - 42 + s * 4.9; spin = s; }
      const crash = x + 42 > 352, wheel = a => `<g transform="translate(${a} -13) rotate(${fx(spin * 40)})"><circle r="13" fill="${NAVY}" stroke="#fff" stroke-width="4"/><path d="M0 -7V7M-7 0H7" stroke="#fff" stroke-width="2.5"/></g>`;
      const car = `<g transform="translate(${fx(Math.min(x, 356))} ${Y}) rotate(${crash ? 7 : 0})">${solid() ? m3('car', { spin: spin }) + guy(-14, crash ? -20 : -5, { s: .5, flip: true, pose: 'sit', oops: crash }) : guy(-4, -14, { s: .66, flip: true, pose: 'sit', oops: crash }) + `<path d="M-46 -14q-2 -26 16 -28h26l12 -2h16q18 2 18 20v10z" fill="${RED}" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/>${wheel(-26)}${wheel(22)}`}</g>`;
      return line(0, Y + 1, 400, Y + 1, 4) + Array.from({ length: 9 }, (_, i) => line(i * 48 + 6, Y + 18, i * 48 + 28, Y + 18, 3, 'opacity=".5"')).join('') + `<rect x="337" y="${Y - 78}" width="7" height="82" fill="currentColor"/><path d="M344 ${Y - 78}h34l-9 13 9 13h-34z" fill="${RED}"/>` + [362, 386].map(c => solid() ? group(c, Y, crash ? 38 : 0, m3('cone')) : `<path d="M${c} ${Y - 26}l-9 26h18z" fill="#fff" stroke="${NAVY}" stroke-width="2.5" ${crash ? `transform="rotate(38 ${c} ${Y})"` : ''}/>`).join('') + car +
        (r === null ? line(X(v), Y - 6, X(v), Y + 40, 3) + dim(X(v), Y + 44, 340, 's') + text(200, 372, p.f ? `a = ${p.f} m/s² for ${p.d} m, then ${p.a} m/s² braking` : `v = ${p.u} m/s${w ? `, reaction ${w} s` : ''}, braking ${p.a} m/s²`, 16) : text(200, 348, r > .8 ? (ok ? 'Stopped on the line' : stop > 340 ? `${N(need - v)} m past the line` : `${N(v - need)} m before the line`) : `s = ${N(clamp(spin, 0, need))} m`, 18));
    },
    hint(v, p) { return v < this.need(p) ? 'He passed the line. He must start earlier.' : 'He stopped before the line. He can start later.'; },
    sol: p => p.f ? [`v² = 2 × ${p.f} × ${p.d} = ${2 * p.f * p.d}`, `0 = ${2 * p.f * p.d} − 2 × ${p.a} × s`] : [...(p.w ? [`Reaction distance = ${p.u} × ${p.w} = ${p.u * p.w} m`] : []), `0 = ${p.u}² − 2 × ${p.a} × s, so braking distance = ${N(p.u * p.u / 2 / p.a)} m`] },

  { id: 'lift', br: 'Dynamics', name: 'Scale in the lift', blurb: 'The scale reads the reaction, not the weight. Choose the acceleration.', unit: 'm/s²', label: 'a', step: .05, big: .5, tol: .01,
    make: l => ({ l, ...pick([[{ m: 70, a: 2 }, { m: 60, a: 1.5 }, { m: 80, a: 1 }, { m: 50, a: 3 }], [{ m: 70, a: -1 }, { m: 60, a: -2 }, { m: 80, a: -1.5 }, { m: 50, a: -3 }], [{ m: 70, k: '5/4', a: 2.45 }, { m: 80, k: '3/4', a: -2.45 }, { m: 60, k: '3/2', a: 4.9 }, { m: 70, k: '1/2', a: -4.9 }]][l]) }),
    q: p => p.k ? `Mr. Abdallah stands on a scale in a lift. The scale reads ${p.k} of his real weight. Find the acceleration of the lift (upwards positive, g = 9.8 m/s²).` : `Mr. Abdallah's mass is ${p.m} kg. He stands on a scale in a lift. What acceleration makes the reaction of the scale ${N(p.m * (G + p.a))} N? (Upwards positive, g = 9.8 m/s².)`,
    min: () => -5, max: () => 5, start: () => 0, ans: p => p.a, drag: (x, y) => (210 - y) / 26,
    draw(v, p, r) {
      const t = r === null ? 0 : ease(clamp(r)), y = 74 - v * 9 * t, ok = near(v, p.a, this.tol), R = p.m * (G + v * t);
      return line(200, 0, 200, y, 4) + (solid() ? group(200, y, 0, m3('lift')) : `<rect x="112" y="${fx(y)}" width="176" height="252" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="6" rx="4"/><rect x="158" y="${fx(y + 226)}" width="84" height="20" rx="4" fill="${RED}" stroke="${NAVY}" stroke-width="3"/>`) +
        `<g transform="translate(200 ${fx(y + 226)}) scale(1 ${fx(1 - v * t * .02)})">${guy(0, 0, { s: 1.08, pose: ok && r > .6 ? 'cheer' : 'stand', oops: r > .6 && !ok })}</g>` +
        (Math.abs(v) > .04 ? arrow(338, 200, 338, 200 - v * 20 - Math.sign(v) * 12, 6) : '') + text(338, v < 0 ? 184 : 226, 'a', 20) + (p.k ? '' : text(56, 200, `${p.m} kg`, 18)) + text(200, 366, r === null ? 'R = ?' : p.k ? `R ÷ weight = ${(1 + v * t / G).toFixed(2)}` : `R = ${N(Math.round(R * 10) / 10)} N`, 22);
    },
    hint: (v, p) => v < p.a ? 'The reading is too small. Increase the upward acceleration.' : 'The reading is too large. Decrease the acceleration.',
    sol: p => p.k ? [`R = m (g + a) = ${p.k} m g`, `g + a = ${p.k} g`] : ['R − m g = m a', `${N(p.m * (G + p.a))} − ${N(p.m * G)} = ${p.m} a`] },

  { id: 'slope', br: 'Calculus', name: 'Walk the curve', blurb: 'The derivative is the slope under his feet. Stop him at the right point.', unit: '', label: 'x', step: .1, big: .5, tol: .01,
    make: l => ({ l, ...pick([[{ f: 0, m: 0 }, { f: 1, m: 0 }, { f: 2, m: 0 }, { f: 3, m: 0 }], [{ f: 1, m: 2 }, { f: 0, m: 1 }, { f: 2, m: -4 }, { f: 3, m: -3 }], [{ f: 4, w: 'local maximum' }, { f: 4, w: 'local minimum' }, { f: 4, w: 'point of inflection' }, { f: 5, w: 'local maximum' }, { f: 5, w: 'point of inflection' }]][l]) }),
    F: [['x² − 4x + 5', x => x * x - 4 * x + 5, x => 2 * x - 4, 0, 4.4, '2x − 4', m => (m + 4) / 2], ['6x − x²', x => 6 * x - x * x, x => 6 - 2 * x, 0, 6, '6 − 2x', m => (6 - m) / 2], ['8x − 2x²', x => 8 * x - 2 * x * x, x => 8 - 4 * x, 0, 4, '8 − 4x', m => (8 - m) / 4], ['x² − 6x + 10', x => x * x - 6 * x + 10, x => 2 * x - 6, .6, 5.6, '2x − 6', m => (m + 6) / 2],
      ['x³ − 6x² + 9x', x => x ** 3 - 6 * x * x + 9 * x, x => 3 * x * x - 12 * x + 9, 0, 4.2, '3x² − 12x + 9', w => ({ 'local maximum': 1, 'local minimum': 3, 'point of inflection': 2 })[w]], ['x³ − 3x² + 4', x => x ** 3 - 3 * x * x + 4, x => 3 * x * x - 6 * x, -.8, 3.2, '3x² − 6x', w => ({ 'local maximum': 0, 'local minimum': 2, 'point of inflection': 1 })[w]]],
    q(p) { const f = this.F[p.f]; return p.w ? `Mr. Abdallah walks on the curve y = ${f[0]}. Stop him at the ${p.w}.` : `Mr. Abdallah walks on the curve y = ${f[0]}. Stop him where the slope of the tangent is ${N(p.m)}.`; },
    min(p) { return this.F[p.f][3]; }, max(p) { return this.F[p.f][4]; }, start(p) { const f = this.F[p.f]; return Math.round((f[3] + .3) * 10) / 10; }, ans(p) { return this.F[p.f][6](p.w || p.m); },
    drag(x, y, p) { const f = this.F[p.f]; return f[3] + (x - 80) / 280 * (f[4] - f[3]); },
    draw(v, p, r) {
      const [, f, g, a, b] = this.F[p.f], xs = Array.from({ length: 61 }, (_, i) => a + (b - a) * i / 60), ys = xs.map(f), lo = Math.min(...ys), hi = Math.max(...ys), sx = 280 / (b - a), sy = 150 / (hi - lo), X = x => 80 + (x - a) * sx, Y = y => 336 - (y - lo) * sy;
      const ok = near(v, this.ans(p), this.tol), t = r === null ? 0 : ease(clamp(r)), px = X(v), py = Y(f(v)), th = Math.atan(g(v) * sy / sx) * 180 / Math.PI, c = Math.cos(th * Math.PI / 180), s = Math.sin(-th * Math.PI / 180);
      return line(20, 362, 390, 362, 2) + Array.from({ length: Math.floor(b) - Math.ceil(a) + 1 }, (_, i) => { const k = Math.ceil(a) + i; return line(X(k), 357, X(k), 367, 2) + text(X(k), 384, N(k), 14); }).join('') + `<path d="M${xs.map((x, i) => fx(X(x)) + ' ' + fx(Y(ys[i]))).join('L')}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        line(px, py, px, 362, 1.5, 'stroke-dasharray="5 5"') + (r === null ? '' : `<g style="color:${RED}">${line(px - 90 * c * t, py - 90 * s * t, px + 90 * c * t, py + 90 * s * t, 5)}</g>`) + guy(px, py - 3, { s: .82, rot: -th * .5, step: r === null ? v * 1.3 : 0, pose: ok && r > .6 ? 'cheer' : 'stand', oops: r > .6 && !ok }) + (r === null ? '' : text(200, 408, `dy/dx = ${N(g(v) * t)}`, 20));
    },
    hint(v, p) { const m = this.F[p.f][2](v); return p.w ? (p.w === 'point of inflection' ? 'Look for where the curvature changes: the second derivative is zero.' : Math.abs(m) < .05 ? 'The slope is zero here, but this is the other turning point.' : `The slope here is ${N(m)}. It must be zero.`) : `The slope here is ${N(m)}. You need ${N(p.m)}.`; },
    sol(p) { const f = this.F[p.f]; return p.w === 'point of inflection' ? [`dy/dx = ${f[5]}`, 'The second derivative = 0 and changes sign'] : p.w ? [`dy/dx = ${f[5]} = 0`, `Check the sign change for the ${p.w}`] : [`dy/dx = ${f[5]}`, `${f[5]} = ${N(p.m)}`]; } },

  { id: 'field', br: 'Calculus', name: 'Greatest area', blurb: 'The fence is limited. Find the size that gives him the largest pitch.', unit: p => p.l === 2 ? 'cm' : 'm', label: 'x', step: .5, tol: .01,
    make: l => ({ l, ...pick([[{ T: 40 }, { T: 60 }, { T: 48 }, { T: 32 }], [{ T: 40 }, { T: 60 }, { T: 48 }, { T: 32 }], [{ S: 12 }, { S: 18 }, { S: 24 }, { S: 30 }]][l]) }),
    q: p => p.l === 0 ? `A rectangular pitch is fenced on all sides with ${p.T} m of fence. Find the width x that gives the greatest area.` : p.l === 1 ? `A rectangular pitch has a wall on one long side. The other three sides use ${p.T} m of fence. Find the width x that gives the greatest area.` : `Equal squares of side x cm are cut from the corners of a square sheet of side ${p.S} cm. The sheet is folded into an open box. Find x for the greatest volume.`,
    val: (x, p) => p.l === 0 ? x * (p.T / 2 - x) : p.l === 1 ? x * (p.T - 2 * x) : x * (p.S - 2 * x) ** 2,
    min: () => 1, max: p => p.l === 2 ? p.S / 2 - 1 : p.T / 2 - 1, start: p => p.l === 2 ? 1 : 3, ans: p => p.l === 0 ? p.T / 4 : p.l === 1 ? p.T / 4 : p.S / 6,
    drag: (x, y, p) => p.l === 2 ? (x - 80) / 240 * p.S : (300 - y) / 210 * (p.T / 2),
    draw(v, p, r) {
      const ok = near(v, this.ans(p), this.tol), t = r === null ? 0 : ease(clamp(r)), V = this.val(v, p), M = this.val(this.ans(p), p); let s;
      if (p.l === 2) { const k = 240 / p.S, c = v * k; s = `<rect x="80" y="50" width="240" height="240" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="4"/>` + [[80, 50], [320 - c, 50], [80, 290 - c], [320 - c, 290 - c]].map(([a, b]) => `<rect x="${fx(a)}" y="${fx(b)}" width="${fx(c)}" height="${fx(c)}" fill="${NAVY}" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>`).join('') + guy(200, 246, { s: .95, pose: ok && r > .6 ? 'cheer' : 'stand', oops: r > .6 && !ok }) + (r === null ? dim(80, 42, 80 + c, 'x', true) + dim(80, 312, 320, p.S + ' cm') : ''); }
      else { const L = p.l ? p.T - 2 * v : p.T / 2 - v, k = Math.min(330 / (p.l ? p.T : p.T / 2), 210 / (p.T / 2)), w = L * k, h = v * k, x0 = 200 - w / 2; s = (p.l ? `<rect x="10" y="${fx(300 - h - 14)}" width="380" height="14" fill="${RED}" stroke="${NAVY}" stroke-width="2"/>` : '') + `<rect x="${fx(x0)}" y="${fx(300 - h)}" width="${fx(w)}" height="${fx(h)}" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="5" ${r === null ? 'stroke-dasharray="14 6"' : ''}/>` + guy(200, 296, { s: .85, pose: ok && r > .6 ? 'cheer' : 'stand', oops: r > .6 && !ok }) + (r === null ? dim(x0, 324, x0 + w, 'y') + text(x0 + w + 14, 300 - h / 2 + 5, 'x', 18) : ''); }
      return s + (r === null ? text(200, 392, p.l === 2 ? `V = x (${p.S} − 2x)²` : p.l ? `2x + y = ${p.T}` : `2 (x + y) = ${p.T}`, 17) : `<rect x="50" y="350" width="300" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="52" y="352" width="${fx(296 * clamp(V / M) * t)}" height="16" rx="3" fill="${RED}"/>` + text(200, 400, `${p.l === 2 ? 'Volume' : 'Area'} = ${N(V * t)} ${p.l === 2 ? 'cm³' : 'm²'}`, 18));
    },
    hint(v, p) { return `You reached ${Math.floor(this.val(v, p) / this.val(this.ans(p), p) * 100)}% of the greatest value. ${v < this.ans(p) ? 'Increase' : 'Decrease'} x.`; },
    sol: p => p.l === 0 ? [`A = x (${p.T / 2} − x)`, `dA/dx = ${p.T / 2} − 2x = 0`] : p.l === 1 ? [`A = x (${p.T} − 2x)`, `dA/dx = ${p.T} − 4x = 0`] : [`V = x (${p.S} − 2x)²`, `dV/dx = (${p.S} − 2x)(${p.S} − 6x) = 0`] },

  { id: 'fly', br: 'Solid Geometry', name: 'Fly to the point', blurb: 'Take him to the right point in space with x, y and z.', unit: '', label: ['x', 'y', 'z'], step: 1, tol: .01,
    make: l => ({ l, ...pick([[{ A: [0, 2, 1], B: [4, 6, 5] }, { A: [1, 0, 6], B: [5, 4, 2] }, { A: [2, 6, 0], B: [4, 0, 6] }], [{ A: [1, 1, 2], B: [4, 1, 3], C: [5, 4, 5] }, { A: [2, 0, 1], B: [5, 2, 1], C: [6, 5, 4] }, { A: [0, 3, 2], B: [3, 1, 4], C: [6, 2, 5] }], [{ A: [2, 1, 1], pl: 'z', h: 3 }, { A: [5, 4, 2], pl: 'x', h: 3 }, { A: [1, 0, 4], pl: 'y', h: 2 }]][l]) }),
    pt: a => `(${a.join(', ')})`,
    q(p) { return p.l === 0 ? `A${this.pt(p.A)} and B${this.pt(p.B)}. Fly Mr. Abdallah to the midpoint of AB.` : p.l === 1 ? `ABCD is a parallelogram with A${this.pt(p.A)}, B${this.pt(p.B)} and C${this.pt(p.C)}. Fly him to D.` : `Fly him to the reflection of A${this.pt(p.A)} in the plane ${p.pl} = ${p.h}.`; },
    min: () => 0, max: () => 6, start: () => [3, 3, 0], ans: p => p.l === 0 ? p.A.map((a, i) => (a + p.B[i]) / 2) : p.l === 1 ? p.A.map((a, i) => a + p.C[i] - p.B[i]) : p.A.map((a, i) => 'xyz'[i] === p.pl ? 2 * p.h - a : a),
    draw(v, p, r) {
      const P = ([x, y, z]) => [178 - x * 20 + y * 27, 262 + x * 13 + y * 5 - z * 33], S = a => P(a).join(' '), ans = this.ans(p), ok = v.every((c, i) => c === ans[i]), t = r === null ? 0 : ease(clamp(r)), seg = (a, b, w = 2, x = '') => line(...P(a), ...P(b), w, x);
      const dot = (a, n) => { const q = P(a); return seg(a, [a[0], a[1], 0], 1.5, 'stroke-dasharray="4 4"') + `<circle cx="${fx(q[0])}" cy="${fx(q[1])}" r="7" fill="#fff" stroke="${NAVY}" stroke-width="3"/>` + text(q[0] - 14, q[1] - 8, n, 17); };
      const axis = (e, n) => { const a = P([0, 0, 0]), b = P(e); return arrow(...a, ...b, 3) + text(b[0] + (n === 'x' ? -12 : n === 'y' ? 12 : 0), b[1] + (n === 'z' ? -10 : 8), n, 18); };
      const q = P(v), grid = Array.from({ length: 7 }, (_, i) => seg([i, 0, 0], [i, 6, 0], 1, 'opacity=".35"') + seg([0, i, 0], [6, i, 0], 1, 'opacity=".35"')).join('');
      const plane = p.pl ? { z: [[0, 0, p.h], [6, 0, p.h], [6, 6, p.h], [0, 6, p.h]], x: [[p.h, 0, 0], [p.h, 6, 0], [p.h, 6, 6], [p.h, 0, 6]], y: [[0, p.h, 0], [6, p.h, 0], [6, p.h, 6], [0, p.h, 6]] }[p.pl] : null;
      return grid + axis([7, 0, 0], 'x') + axis([0, 7, 0], 'y') + axis([0, 0, 6.6], 'z') + (plane ? `<path d="M${plane.map(S).join('L')}Z" fill="${RED}" fill-opacity=".4" stroke="currentColor" stroke-width="1.5"/>` : '') + dot(p.A, 'A') + (p.B ? dot(p.B, 'B') : '') + (p.C ? dot(p.C, 'C') + seg(p.A, p.B, 3) + seg(p.B, p.C, 3) : p.B ? seg(p.A, p.B, 3) : '') +
        seg(v, [v[0], v[1], 0], 2) + `<ellipse cx="${fx(P([v[0], v[1], 0])[0])}" cy="${fx(P([v[0], v[1], 0])[1])}" rx="15" ry="6" fill="${NAVY}" opacity=".55"/>` + (r !== null && r > .4 ? `<circle cx="${fx(P(ans)[0])}" cy="${fx(P(ans)[1])}" r="${ok ? fx(10 + 14 * t) : 0}" fill="none" stroke="${RED}" stroke-width="5"/>` : '') +
        `<g transform="translate(${fx(q[0])} ${fx(q[1])})">${solid() ? m3('disc') : `<ellipse rx="30" ry="8" fill="${RED}" stroke="${NAVY}" stroke-width="3"/>`}${guy(0, solid() ? 0 : -4, { s: .56, pose: ok && r > .5 ? 'cheer' : 'fly', oops: r > .5 && !ok })}</g>` + text(200, 408, `(${v.join(', ')})`, 20);
    },
    hint(v, p) { const a = this.ans(p), bad = 'xyz'.split('').filter((_, i) => v[i] !== a[i]); return `Check the ${bad.join(', ').replace(/, (?=[^,]*$)/, ' and ')} ${bad.length > 1 ? 'coordinates' : 'coordinate'}.`; },
    sol(p) { return p.l === 0 ? ['Midpoint = (A + B) ÷ 2'] : p.l === 1 ? ['AB and DC are the same vector, so D = A + C − B'] : [`Only the ${p.pl}-coordinate changes: 2 × ${p.h} − ${p.A['xyz'.indexOf(p.pl)]}`]; } },

  { id: 'vector', br: 'Solid Geometry', name: 'Set the vector', blurb: 'Change k until the vectors are perpendicular or parallel.', unit: '', label: 'k', step: 1, tol: .01,
    make: l => ({ l, ...pick([[{ A: ['k', 2, 1], B: [3, -4, 2], k: 2 }, { A: [2, 'k', 3], B: [4, -5, 4], k: 4 }, { A: ['k', -1, 4], B: [2, 2, -1], k: 3 }], [{ A: [2, 'k', 6], B: [1, 2, 3], k: 4 }, { A: [4, 6, 'k'], B: [2, 3, -1], k: -2 }, { A: ['k', 3, -6], B: [2, -1, 2], k: -6 }], [{ A: [2, 'k', 6], n: 7, k: 3 }, { A: ['k', 4, 12], n: 13, k: 3 }, { A: [6, 3, 'k'], n: 7, k: 2 }]][l]) }),
    at: (a, k) => a.map(c => c === 'k' ? k : c), q: p => p.l === 0 ? `A = (${p.A.map(c => c === 'k' ? c : N(c)).join(', ')}) and B = (${p.B.map(N).join(', ')}). Find k so that A is perpendicular to B.` : p.l === 1 ? `A = (${p.A.map(c => c === 'k' ? c : N(c)).join(', ')}) and B = (${p.B.map(N).join(', ')}). Find k so that A is parallel to B.` : `A = (${p.A.join(', ')}) and k is positive. Find k so that the magnitude of A is ${p.n}.`,
    min: p => p.l === 2 ? 1 : -8, max: () => 8, start: p => p.l === 2 ? 1 : 0, ans: p => p.k, drag: null,
    draw(v, p, r) {
      const a = this.at(p.A, v), len = x => Math.hypot(...x), t = r === null ? 0 : ease(clamp(r)), ok = v === p.k; let s;
      if (p.l === 2) { const w = len(a) * 20 * t, g = p.n * 20; s = line(60, 300, 60, 250, 4) + line(60 + g, 300, 60 + g, 190, 4) + `<path d="M${60 + g} 190h30l-8 11 8 11h-30z" fill="${RED}"/>` + arrow(60, 276, 60 + Math.max(24, w), 276, 7) + guy(60 + Math.max(24, w), 270, { s: .95, pose: ok && r > .6 ? 'cheer' : 'stand', step: t * 3, walk: true, oops: r > .8 && !ok, flip: true }) + floor(300) + dim(60, 326, 60 + g, p.n + ' units'); }
      else { const dot = a.reduce((q, c, i) => q + c * p.B[i], 0), th = r === null ? .9 : lerp(.9, Math.acos(clamp(dot / len(a) / len(p.B), -1, 1)), t), ex = 250 + 115 * Math.cos(th), ey = 262 - 115 * Math.sin(th); s = arrow(250, 262, 372, 262, 7) + text(372, 290, 'B', 20) + arrow(250, 262, ex, ey, 7) + text(ex + (ex > 250 ? 16 : -16), ey - 4, 'A', 20) + (Math.abs(th - Math.PI / 2) < .02 ? `<path d="M272 262v-22h-22" fill="none" stroke="${RED}" stroke-width="5"/>` : `<path d="M286 262A36 36 0 0 0 ${fx(250 + 36 * Math.cos(th))} ${fx(262 - 36 * Math.sin(th))}" fill="none" stroke="${RED}" stroke-width="5"/>`) + guy(66, 330, { s: 1.05, flip: true, pose: ok && r > .6 ? 'cheer' : 'push', oops: r > .7 && !ok }) + floor(330) + (r === null ? '' : text(250, 372, `Angle = ${Math.round(th * 180 / Math.PI)}°`, 19)); }
      return text(200, 38, `A = (${a.map(N).join(', ')})`, 20) + (p.B ? text(200, 64, `B = (${p.B.map(N).join(', ')})`, 20) : '') + s + (r === null || p.l !== 2 ? '' : text(200, 390, `|A| = ${(len(a) * t).toFixed(2)}`, 20));
    },
    hint(v, p) { const a = this.at(p.A, v); return p.l === 0 ? `A · B = ${N(a.reduce((q, c, i) => q + c * p.B[i], 0))}. It must be zero.` : p.l === 1 ? 'Not parallel. All pairs of components must have one ratio.' : `The magnitude is ${Math.hypot(...a).toFixed(1)}. You need ${p.n}.`; },
    sol: p => p.l === 0 ? ['Perpendicular: A · B = 0', p.A.map((c, i) => `${c === 'k' ? 'k' : `(${N(c)})`} × (${N(p.B[i])})`).join(' + ') + ' = 0'] : p.l === 1 ? ['Parallel: the components are in one ratio', p.A.map((c, i) => `${N2(c)} ÷ ${N(p.B[i])}`).join(' = ')] : [`${p.A.map(c => `${c}²`).join(' + ')} = ${p.n}²`] }
];
const N2 = c => c === 'k' ? 'k' : N(c);
const BRANCH = { Statics: '#2340e8', Dynamics: '#c92f1c', Calculus: '#5b2bb5', 'Solid Geometry': '#10184a' };

/* Built-in quiz pack. The sheet's Questions tab replaces it after each session. */
const PACK = [
  { q: 'Two like parallel forces of 6 N and 10 N act at A and B, where AB = 40 cm. How far from A is their resultant?', o: ['15 cm', '16 cm', '20 cm', '25 cm'], a: 3, w: '16x = 10 × 40, so x = 25 cm.' },
  { q: 'Two unlike parallel forces of 9 N and 4 N act on a body. The magnitude of their resultant is', o: ['13 N', '5 N', '36 N', '2.25 N'], a: 1, w: 'Unlike forces: R = 9 − 4 = 5 N.' },
  { q: 'A uniform rod rests on two supports at its ends. A man stands on the rod nearer to A. Then', o: ['R(A) < R(B)', 'R(A) = R(B)', 'R(A) > R(B)', 'R(A) = 0'], a: 2, w: 'The support nearer to the load carries more of it.' },
  { q: 'A rod on two supports A and B is about to turn about B. Which is true?', o: ['R(B) = 0', 'R(A) = 0', 'R(A) = R(B)', 'R(A) = the weight'], a: 1, w: 'The rod is about to leave A, so R(A) = 0.' },
  { q: 'A couple has two forces of 15 N each, 12 cm apart. An equivalent couple has forces of 20 N. Its arm is', o: ['16 cm', '12 cm', '9 cm', '8 cm'], a: 2, w: '20d = 15 × 12, so d = 9 cm.' },
  { q: 'ABC is right-angled at B, AB = 6 cm, BC = 8 cm. A force of 20 N acts along AC. Its moment about B is', o: ['48 N·cm', '96 N·cm', '120 N·cm', '160 N·cm'], a: 1, w: 'By Euclid, d = 6 × 8 ÷ 10 = 4.8 cm. M = 20 × 4.8 = 96 N·cm.' },
  { q: 'F = 3i + 4j acts at A(2, 1). Its moment about the origin is', o: ['5 k', '11 k', '−5 k', '10 k'], a: 0, w: 'M = (2 × 4 − 1 × 3) k = 5 k.' }
];
if (typeof module !== 'undefined') module.exports = { GAMES, PACK, near, N };
