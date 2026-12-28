// The same laptop as a solid model. GitHub turns an ```stl block into a viewer you can
// drag, so this is the one part of the page that moves under your own hand.
//
// The viewer has a single colour and one lamp, which sits on the camera. But it shades every
// triangle by the direction written in the file, so a direction works like paint: a surface
// that claims to face down stays black, and one that claims to face the first camera is white.
import { ShapeUtils, Vector2 } from 'three';
import { face, text, rrect, circle, flat } from './draw.js';

const W = 560, D = 390, RAD = Math.PI / 180;
const TRUE = null, METAL = [0, 0, 1], BLACK = [0, 0, -1], WHITE = [0, -.45, .89];
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const clean = r => r.filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .3; });
const thin = r => r.filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length], t = a[(i + 1) % a.length], cross = (p[0] - q[0]) * (t[1] - q[1]) - (p[1] - q[1]) * (t[0] - q[0]); return Math.abs(cross) / Math.hypot(t[0] - q[0], t[1] - q[1]) > .7; });
const turned = (r, ccw) => (area(r) > 0) === ccw ? r : [...r].reverse();
const ring = (cmds, steps = 2) => clean(flat(cmds, steps));
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export function model({ turn = 24, lean = 31, gaps = [58, 57, 215, 36], scale = 1 / 40, posts = true } = {}) {
  const out = [], parts = {}; let now = 'case';
  // GitHub looks down steeply, 63 degrees. Leaning the stack back gives the lower view of the drawing.
  // Small numbers matter too: the viewer keeps its depth precision and its floor grid stays wide.
  const [ct, st, cl, sl] = [Math.cos(turn * RAD), Math.sin(turn * RAD), Math.cos(lean * RAD), Math.sin(lean * RAD)];
  const place = ([x, y, z]) => { const a = x * ct - y * st, b = x * st + y * ct; return [a, b * cl + z * sl, z * cl - b * sl].map(v => v * scale); };
  const show = v => String(+v.toFixed(2)).replace('-0.', '-.').replace(/^0\./, '.');
  const tri = (paint, ...corners) => {
    const [a, b, c] = corners.map(place), u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]);
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); if (l < 1e-6) return;
    const spots = [a, b, c].map(p => p.map(show).join(' ')); if (new Set(spots).size < 3) return;
    parts[now] = (parts[now] || 0) + 1; out.push(`facet normal ${(paint || m.map(k => k / l)).map(show).join(' ')}\nouter loop\n${spots.map(p => `vertex ${p}`).join('\n')}\nendloop\nendfacet`);
  };
  // The triangles of an outline with holes, all facing up.
  const fill = (A, H) => { const V = r => r.map(p => new Vector2(...p)), all = [...A, ...H.flat()]; return ShapeUtils.triangulateShape(V(A), H.map(V)).map(([i, j, k]) => area([all[i], all[j], all[k]]) > 0 ? [all[i], all[j], all[k]] : [all[i], all[k], all[j]]); };
  // An upright solid from an outline. Its bottom is left out where nobody can see it.
  const solid = (outline, z0, z1, { holes = [], bottom = false, top = METAL, side = TRUE } = {}) => {
    const A = turned(outline, true), H = holes.map(h => turned(h, false));
    for (const t of fill(A, H)) { tri(top, ...t.map(p => [...p, z1])); if (bottom) tri(TRUE, ...[t[0], t[2], t[1]].map(p => [...p, z0])); }
    for (const r of [A, ...H]) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; tri(side, [...p, z0], [...q, z0], [...q, z1]); tri(side, [...p, z0], [...q, z1], [...p, z1]); });
  };
  // A flat print on a surface.
  const print = (outline, z, paint, holes = []) => { for (const t of fill(turned(outline, true), holes.map(h => turned(h, false)))) tri(paint, ...t.map(p => [...p, z])); };
  const box = (x0, y0, x1, y1, z0, z1, o) => solid(rect(x0, y0, x1, y1), z0, z1, o), round = (x0, y0, x1, y1, r, steps = 2) => ring(rrect(x0, y0, x1, y1, r), steps);
  const body = round(0, 0, W, D, 26, 3), INK = 2.5;

  // Bottom case: an open tray, black inside, with the antenna in it.
  solid(body, 0, 6, { bottom: true, top: BLACK }); solid(body, 6, 24, { holes: [round(10, 10, W - 10, D - 10, 17, 3)] });
  for (const [x, y] of [[36, 36], [36, D - 36], [W - 36, D - 36]]) solid(ring(circle(x, y, 9), 2), 6, 15);
  { const fold = [], w = 3.5; for (let i = 0; i < 7; i++) { const x = 374 + i * 20; fold.push([x, i % 2 ? 62 : 38], [x + 20, i % 2 ? 62 : 38]); }
    box(362, 26, 528, 74, 6, 11); for (let i = 0; i < fold.length; i += 2) { const [[xa, y], [xb]] = [fold[i], fold[i + 1]]; print(rect(xa - w, y - w, xb + w, y + w), 11 + INK, WHITE); if (i) print(rect(xa - w, 38 + w, xa + w, 62 - w), 11 + INK, WHITE); } }

  // Batteries, fan and logic board.
  now = 'board'; const B = gaps[0]; for (const c of [[26, 22, 192, 176], [202, 22, 358, 176], [368, 22, 534, 176]]) { solid(round(...c, 12), B, B + 14, { bottom: true }); print(round(c[0] + 7, c[1] + 7, c[2] - 7, c[3] - 7, 7), B + 14 + INK, BLACK); }
  const fan = [104, 280]; solid(round(26, 204, 182, 358, 30), B, B + 16, { bottom: true, holes: [ring(circle(...fan, 64), 5)] }); solid(ring(circle(...fan, 22), 3), B, B + 15, { bottom: true, top: BLACK });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI, P = (r, t) => [fan[0] + r * Math.cos(a + t), fan[1] + r * Math.sin(a + t)]; solid(clean([P(20, -.12), P(44, .12), P(62, .46), P(62, .56), P(42, .27), P(20, .16)]), B + 4, B + 11, { bottom: true }); }
  solid([[186, 192], [536, 192], [542, 198], [542, 350], [524, 368], [330, 368], [318, 356], [200, 356], [186, 342]], B, B + 6, { bottom: true, top: BLACK });
  solid([[166, 334], [313, 334], [327, 328], [432, 328], [432, 344], [330, 344], [316, 350], [166, 350]], B + 9, B + 17);
  for (const [x0, y0, x1, y1, k] of [[238, 234, 322, 318, 14], [360, 244, 420, 304, 9], [446, 244, 478, 304, 5], [486, 244, 518, 304, 5]]) { box(x0, y0, x1, y1, B + 6, B + 12, { top: WHITE }); box(x0 + k, y0 + k, x1 - k, y1 - k, B + 12, B + 20); }
  for (let i = 0; i < 7; i++) print(rect(352 + i * 13, 210, 360 + i * 13, 224), B + 6 + INK, WHITE);
  box(524, 206, 552, 232, B + 6, B + 18, { bottom: true });

  // Keyboard. The keys that spell codesage are the lit ones, as in the drawing.
  now = 'keyboard'; const K = B + gaps[1], U = 31, kx = (W - 14.5 * U) / 2; solid(body, K, K + 11, { bottom: true });
  const rows = [[.62, [14.5]], [1, [...Array(13).fill(1), 1.5]], [1, [1.5, ...Array(13).fill(1)]], [1, [1.75, ...Array(11).fill(1), 1.75]], [1, [2.25, ...Array(10).fill(1), 2.25]], [1, [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1]]];
  const legend = ['', '`1234567890-=', ' qwertyuiop[]\\', ' asdfghjkl;\'', ' zxcvbnm,./', '']; let y = D - 30;
  rows.forEach(([h, list], r) => { let x = kx; list.forEach((w, i) => { const lit = 'codesage'.includes(legend[r][i] || '#'); box(x + 2.5, y - h * U + 2.5, x + w * U - 2.5, y - 2.5, K + 11, K + 19, { top: lit ? WHITE : BLACK }); x += w * U; }); y -= h * U; });
  { const pad = [165, 16, 395, 158]; print(round(...pad, 11), K + 11 + INK, BLACK, [round(pad[0] + 4, pad[1] + 4, pad[2] - 4, pad[3] - 4, 7)]); }

  // Display: black glass in a thin metal frame, with the name standing on it.
  now = 'display'; const L = K + gaps[2]; solid(body, L, L + 11, { bottom: true }); print(round(11, 11, W - 11, D - 11, 16, 3), L + 11 + INK, BLACK);
  now = 'letters'; const size = 118, wide = 486, cap = size * .8, fit = word => { let lo = 75, hi = 112.5; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; text(face('martian', { wght: 800, wdth: +m.toFixed(2) }), word, size).width < wide ? lo = m : hi = m; } return text(face('martian', { wght: 800, wdth: +lo.toFixed(2) }), word, size); };
  const low = (D - cap * 2 - 26) / 2; for (const [word, base] of [['HIMANK', low + cap + 26], ['KAUSHIK', low]]) for (const l of fit(word).letters) {
    const loops = []; let at; for (const [c, ...p] of l.cmds) { if (c === 'M') loops.push([p[0]]); else if (c === 'L') loops.at(-1).push(p[0]); else if (c === 'Q') for (const t of [.5, 1]) loops.at(-1).push([0, 1].map(k => (1 - t) ** 2 * at[k] + 2 * t * (1 - t) * p[0][k] + t * t * p[1][k])); at = p.at(-1) || at; }
    // A letter may be several overlapping shapes: K is a stem and two arms. Only loops that run the other way are holes.
    const r = loops.map(p => thin(clean(p.map(([a, b]) => [(W - wide) / 2 + a, base - b])))).filter(p => p.length > 2), main = Math.sign(area([...r].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]));
    const holes = r.filter(p => Math.sign(area(p)) !== main), solids = r.filter(p => Math.sign(area(p)) === main); solids.forEach((p, i) => solid(p, L + 11, L + 29, { holes: i ? [] : holes, top: WHITE }));
  }
  // Dashed lines at the corners show how it goes back together.
  now = 'posts'; if (posts) for (const [x, y] of [[14, 14], [W - 14, 14], [W - 14, D - 14], [14, D - 14]]) for (const [from, to] of [[24, K], [K + 11, L]]) for (let z = from + 9; z < to - 12; z += 22) { const p = [[x - 1.7, y - 1], [x + 1.7, y - 1], [x, y + 2]]; p.forEach((a, i) => { const b = p[(i + 1) % 3]; tri(BLACK, [...a, z], [...b, z], [...b, z + 12]); tri(BLACK, [...a, z], [...b, z + 12], [...a, z + 12]); }); }
  now = 'camera'; const C = L + gaps[3]; box(W / 2 - 36, D - 28, W / 2 + 36, D, C, C + 7, { bottom: true, top: BLACK }); solid(ring(circle(W / 2, D - 14, 12), 3), C + 7, C + 20, { top: BLACK }); print(ring(circle(W / 2, D - 14, 6), 2), C + 20 + INK, WHITE);

  return { text: `solid machine\n${out.join('\n')}\nendsolid machine`, triangles: out.length, parts };
}
