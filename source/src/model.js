// The same laptop as a solid model. GitHub turns an ```stl block into a viewer you can
// drag, so this is the one part of the page that moves under your own hand.
import { ShapeUtils, Vector2 } from 'three';
import { face, text, rrect, circle, flat } from './draw.js';

const W = 560, D = 390, TURN = 24 * Math.PI / 180;
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const clean = r => r.map(p => p.map(v => Math.round(v))).filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length]; return p[0] !== q[0] || p[1] !== q[1]; });
const thin = r => r.filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length], t = a[(i + 1) % a.length], cross = (p[0] - q[0]) * (t[1] - q[1]) - (p[1] - q[1]) * (t[0] - q[0]); return Math.abs(cross) / Math.hypot(t[0] - q[0], t[1] - q[1]) > 1; });
const turn = (r, ccw) => (area(r) > 0) === ccw ? r : [...r].reverse();
const ring = (cmds, steps = 2) => clean(flat(cmds, steps));
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => p.map(Math.round));

export function model() {
  const out = [], parts = {}; let now = 'case';
  // GitHub looks from the front and above. A quarter turn towards it gives the same view as the drawing.
  const [cos, sin] = [Math.cos(TURN), Math.sin(TURN)], place = ([x, y, z]) => [Math.round(x * cos - y * sin + D * sin), Math.round(x * sin + y * cos), z];
  const tri = (...corners) => {
    const [a, b, c] = corners.map(place);
    const u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); if (!l) return; parts[now] = (parts[now] || 0) + 1;
    out.push(`facet normal ${m.map(k => { const r = +(k / l).toFixed(2); return Object.is(r, -0) ? 0 : r; }).join(' ')}\nouter loop\n${[a, b, c].map(p => `vertex ${p.join(' ')}`).join('\n')}\nendloop\nendfacet`);
  };
  // An upright solid from an outline, with holes if there are any.
  const solid = (outline, z0, z1, { holes = [], bottom = true } = {}) => {
    const at = typeof z1 === 'function' ? z1 : () => z1;
    const A = turn(outline, true), H = holes.map(h => turn(h, false)), V = r => r.map(p => new Vector2(...p)), all = [...A, ...H.flat()];
    for (const [i, j, k] of ShapeUtils.triangulateShape(V(A), H.map(V))) { const s = area([all[i], all[j], all[k]]) > 0 ? [i, j, k] : [i, k, j]; tri(...s.map(q => [...all[q], at(all[q])])); if (bottom) tri(...[s[0], s[2], s[1]].map(q => [...all[q], z0])); }
    for (const r of [A, ...H]) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; tri([...p, z0], [...q, z0], [...q, at(q)]); tri([...p, z0], [...q, at(q)], [...p, at(p)]); });
  };
  const box = (x0, y0, x1, y1, z0, z1, bottom = false) => solid(rect(x0, y0, x1, y1), z0, z1, { bottom });
  const body = ring(rrect(0, 0, W, D, 26)), inner = ring(rrect(9, 9, W - 9, D - 9, 18));

  // Bottom case, an open tray with the antenna in it.
  solid(body, 0, 4); solid(body, 4, 20, { holes: [inner], bottom: false });
  for (const [x, y] of [[36, 36], [36, D - 36], [W - 36, D - 36]]) solid(ring(circle(x, y, 9), 2), 4, 13, { bottom: false });
  box(362, 26, 528, 74, 4, 10); const fold = []; for (let i = 0; i < 7; i++) { const x = 374 + i * 20; fold.push([x, i % 2 ? 62 : 38], [x + 20, i % 2 ? 62 : 38]); }
  { const w = 3, far = [], near = []; fold.forEach((p, i) => { const up = Math.floor(i / 2) % 2, s = i % 2 ? 1 : -1; far.push([p[0] + (i === 0 ? 0 : i === fold.length - 1 ? 0 : (up ? 1 : -1) * s * w * -1), p[1] + w]); near.push([p[0] + (i === 0 ? 0 : i === fold.length - 1 ? 0 : (up ? 1 : -1) * s * w), p[1] - w]); }); solid(clean([...near, ...far.reverse()]), 10, 14, { bottom: false }); }

  now = 'batteries';
  // Batteries, fan and logic board.
  const B = 105; for (const c of [[26, 22, 192, 176], [202, 22, 358, 176], [368, 22, 534, 176]]) solid(ring(rrect(...c, 12), 2), B, B + 9);
  const fan = [104, 280]; solid(ring(rrect(26, 204, 182, 358, 30), 2), B, B + 14, { holes: [ring(circle(...fan, 64), 4)] }); solid(ring(circle(...fan, 22), 2), B, B + 13);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * Math.PI, P = (r, t) => [fan[0] + r * Math.cos(a + t), fan[1] + r * Math.sin(a + t)]; solid(clean([P(20, -.12), P(44, .12), P(61, .46), P(61, .56), P(42, .27), P(20, .16)]), B + 3, B + 10, { bottom: false }); }
  solid([[186, 192], [536, 192], [542, 198], [542, 350], [524, 368], [330, 368], [318, 356], [200, 356], [186, 342]], B, B + 4);
  solid([[166, 334], [313, 334], [327, 328], [432, 328], [432, 344], [330, 344], [316, 350], [166, 350]], B + 8, B + 15);
  for (const [x0, y0, x1, y1, k] of [[238, 234, 322, 318, 13], [360, 244, 420, 304, 9], [446, 244, 478, 304, 5], [486, 244, 518, 304, 5]]) { box(x0, y0, x1, y1, B + 4, B + 8); box(x0 + k, y0 + k, x1 - k, y1 - k, B + 8, B + 14); }
  for (let i = 0; i < 5; i++) box(358 + i * 13, 212, 366 + i * 13, 224, B + 4, B + 10);
  box(524, 210, 550, 234, B + 4, B + 14, true);

  now = 'keyboard';
  // Keyboard deck.
  const K = 225, U = 31, kx = (W - 14.5 * U) / 2; solid(body, K, K + 9); let y = D - 30;
  for (const [h, list] of [[.62, [14.5]], [1, [...Array(13).fill(1), 1.5]], [1, [1.5, ...Array(13).fill(1)]], [1, [1.75, ...Array(11).fill(1), 1.75]], [1, [2.25, ...Array(10).fill(1), 2.25]], [1, [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1]]]) { let x = kx; for (const w of list) { box(x + 2, y - h * U + 2, x + w * U - 2, y - 2, K + 9, K + 16); x += w * U; } y -= h * U; }
  solid(ring(rrect(165, 16, 395, 158, 10), 2), K + 9, K + 11, { bottom: false });

  now = 'display';
  // Display. The letters rise towards the back, so their tops catch a different light
  // from the glass and stay readable in a viewer that only has one colour.
  const L = 385; solid(body, L, L + 9);
  now = 'letters'; const size = 118, wide = 486, cap = size * .8, fit = word => { let lo = 75, hi = 112.5; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; text(face('martian', { wght: 800, wdth: +m.toFixed(2) }), word, size).width < wide ? lo = m : hi = m; } return text(face('martian', { wght: 800, wdth: +lo.toFixed(2) }), word, size); };
  for (const [word, base] of [['HIMANK', 200], ['KAUSHIK', 200 - cap - 24]]) for (const l of fit(word).letters) {
    const loops = []; let at; for (const [c, ...p] of l.cmds) { if (c === 'M') loops.push([p[0]]); else if (c === 'L') loops.at(-1).push(p[0]); else if (c === 'Q') for (const t of [.5, 1]) loops.at(-1).push([0, 1].map(k => (1 - t) ** 2 * at[k] + 2 * t * (1 - t) * p[0][k] + t * t * p[1][k])); at = p.at(-1) || at; }
    const [outer, ...holes] = loops.map(r => clean(r.map(([a, b]) => [(W - wide) / 2 + a, base - b]))).map(thin).filter(r => r.length > 2).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))); solid(outer, L + 9, p => L + 18 + Math.round(Math.max(0, p[1] - base) * .13), { holes, bottom: false });
  }
  now = 'camera'; const C = 460; box(W / 2 - 34, D - 24, W / 2 + 34, D - 2, C, C + 5, true); solid(ring(circle(W / 2, D - 13, 9), 3), C + 5, C + 17, { bottom: false });

  return { text: `solid machine\n${out.join('\n')}\nendsolid machine`, triangles: out.length, parts };
}
