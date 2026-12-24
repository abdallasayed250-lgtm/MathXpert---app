/* Drawing kit and the Mr. Abdallah character. Scenes are 400 x 420, left to right. */
const NAVY = '#10184a', RED = '#ff4a33';
const fx = n => Math.round(n * 10) / 10, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const line = (a, b, c, d, w = 3, x = '') => `<line x1="${fx(a)}" y1="${fx(b)}" x2="${fx(c)}" y2="${fx(d)}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const text = (x, y, s, size = 16, at = 'middle', extra = '') => `<text x="${fx(x)}" y="${fx(y)}" font-size="${size}" text-anchor="${at}" fill="currentColor" font-weight="600" ${extra}>${s}</text>`;
const head = (x, y, a, s = 9) => { const p = k => `${fx(x - s * Math.cos(a + k))},${fx(y - s * Math.sin(a + k))}`; return `<polygon points="${fx(x)},${fx(y)} ${p(.45)} ${p(-.45)}" fill="currentColor"/>`; };
const arrow = (a, b, c, d, w = 4) => { const t = Math.atan2(d - b, c - a); return line(a, b, c - 6 * Math.cos(t), d - 6 * Math.sin(t), w) + head(c, d, t, 13); };
/* dimension arrow from start to end; the label sits above (up) or below the line */
const dim = (a, y, c, s, up = false) => Math.abs(c - a) < 4 ? '' : line(a, y, c, y, 1.5) + head(a, y, a < c ? Math.PI : 0, 8) + head(c, y, a < c ? 0 : Math.PI, 8) + text((a + c) / 2, y + (up ? -7 : 18), s, 15);
const block = (x, y, w, h, s, fill = 'currentColor', ink = NAVY) => `<rect x="${fx(x - w / 2)}" y="${fx(y - h)}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${NAVY}" stroke-width="3"/>` + text(x, y - h / 2 + 5, s, 14, 'middle', `style="fill:${ink}"`);
const group = (x, y, deg, s) => `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(deg)})">${s}</g>`;

/* the character: feet at 0,0, about 186 tall */
const solid = () => typeof T3 !== 'undefined' && T3.ok;
const m3 = (k, a = {}) => `<g class="g3" data-a='${JSON.stringify({ k, ...a })}'></g>`;
const beam = (a, b, w = 12) => solid() ? `<g transform="translate(${fx((a + b) / 2)} 0)">${m3('beam', { w: fx(b - a + 14), id: fx(b - a) })}</g>` : line(a, 0, b, 0, w);
const crate = (x, y, w, h, s) => solid() ? group(x, y, 0, m3('crate', { w, h, s, id: w + s })) : block(x, y, w, h, s);
const support = (x, y, w, h, s = '') => solid() ? group(x, y, 0, m3('support', { w, h, s, id: w + s })) : `<path d="M${fx(x)} ${y}l${-w / 2} ${h}h${w}z" fill="currentColor"/>` + (s ? text(x, y + h * .75, s, 18, 'middle', `style="fill:${NAVY}"`) : '');
const guy = (x, y, o = {}) => solid() ? `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(o.rot || 0)}) scale(${o.s || 1})">${m3('guy', { pose: o.pose || 'stand', flip: !!o.flip, oops: !!o.oops, walk: !!o.walk })}</g>` + (o.oops ? `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(o.rot || 0)}) scale(${o.s || 1})" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M-58 -160l-13 -9M-62 -138h-15M58 -160l13 -9M62 -138h15"/></g>` : '') : flat(x, y, o);
/* plain pictures, used only when a phone has no WebGL */
const flat = (x, y, { s = 1, rot = 0, pose = 'stand', flip = false, oops = false } = {}) => { const n = oops ? 'oops' : ({ wave: 'hero', dance: 'cheer' })[pose] || pose, [w, h, a] = (globalThis.SPR || {})[n] || [60, 186, .5]; return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)}) scale(${flip || n === 'hero' ? s : -s} ${s})"><image href="img/p-${n}.webp" x="${fx(-a * w)}" y="${-h}" width="${w}" height="${h}"/></g>`; };
const cheers = t => Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 40 + 190 * t * (.5 + (i % 5) / 7); return `<rect x="${fx(200 + r * Math.cos(a))}" y="${fx(190 + r * Math.sin(a) + 90 * t * t)}" width="9" height="9" rx="2" fill="${['#ffffff', RED, '#8fa2ff', '#ffb8ac'][i % 4]}" opacity="${fx(1 - t * .8)}" transform="rotate(${i * 40 + t * 200} ${fx(200 + r * Math.cos(a))} ${fx(190 + r * Math.sin(a))})"/>`; }).join('');
if (typeof module !== 'undefined') module.exports = { fx, clamp, lerp, ease, line, text, arrow, head, dim, block, group, guy, beam, crate, support, m3, solid, cheers, NAVY, RED };
