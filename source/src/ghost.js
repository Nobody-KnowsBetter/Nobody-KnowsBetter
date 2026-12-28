// A sheet hanging over someone who isn't there. Traced as real cloth, one shade per dot,
// then reduced to on and off with an 8 by 8 threshold pattern.
const { sin, cos, hypot, atan2, exp, abs, max, min, PI } = Math, mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
// How far the cloth is from the middle, by angle and height. y runs down from the top of the head.
function cloth(phi, y, t) {
  const dome = Math.sqrt(max(0, .33 - max(0, .575 - y) ** 2)), fall = .574 + .05 * smooth(.7, 1.15, y) + .5 * smooth(1, 3.2, y); let r = mix(dome, fall, smooth(.5, .72, y));
  // Two arms held out under the sheet. The cloth slides over them and hangs from their tips.
  for (const [side, up] of [[-1, 0], [1, 1.1]]) { const a = wrap(phi - side * (1.06 + .05 * sin(t + up))), top = 1.62 + .07 * sin(t + up), reach = .62 * smooth(top - .78, top + .08, y) * mix(1, .5, smooth(1.9, 3.1, y)); r += reach * exp(-(a * a) / mix(.09, .2, smooth(1.4, 2.8, y))); }
  // Folds start as faint lines beside the face and deepen towards the hem.
  const deep = smooth(.95, 2.2, y), sway = .2 * sin(t + y * 1.4) + .08 * sin(t * 2 - y * 2.1), fold = (k, o) => 1 - abs(sin((phi + sway * .45 + .2 * sin(y * 1.2 + o)) * k / 2 + o)) ** .55;
  const side = smooth(.5, 1.1, abs(phi)); // the front of the face stays smooth
  return r - deep * (.2 * fold(8, .3) + .13 * fold(15, 1.1)) - .045 * smooth(.35, 1.1, y) * side * fold(12, .8) + .012 * sin(phi * 2 + y * 3 + t);
}
export function frame(w, h, t, { turn = 0, zoom = 1, rise = 0 } = {}) {
  const out = new Float32Array(w * h), S = h / 3.05 / zoom, light = [-.46, -.52, .72], L = hypot(...light);
  const lean = y => .1 * sin(t + y * .9) * smooth(.2, 3, y), ct = cos(turn), st = sin(turn);
  const f = (x, y, z) => { const X = x - lean(y); return hypot(X, z) - cloth(wrap(atan2(X, z) - turn), y, t); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + .5 - w / 2) / S, y = (j + .5) / S - .1 + rise; if (y < .001 || y > 3.6) continue;
    let z = 2.3, d = 0, hit = false; for (let k = 0; k < 90; k++) { d = f(x, y, z); if (d < .004) { hit = true; break; } z -= max(.006, d * .42); if (z < -1.6) break; }
    if (!hit) continue;
    const e = .012, g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], G = hypot(...g) || 1, N = g.map(v => v / G);
    let ao = 1; for (const s of [.08, .18, .34]) ao -= max(0, s - f(x + N[0] * s, y + N[1] * s, z + N[2] * s)) * 1.5;
    const lit = max(0, (N[0] * light[0] + N[1] * light[1] + N[2] * light[2]) / L), rim = (1 - abs(N[2])) ** 3;
    const fill = max(0, N[0] * .8 + N[2] * .3 - N[1] * .1); let v = (.03 + 1.05 * lit ** 1.6 + .16 * fill + .1 * rim) * max(.06, ao);
    // Two holes to see through.
    const a = wrap(atan2(x - lean(y), z) - turn); for (const s of [-1, 1]) { const q = hypot((a - s * .37) / .185, (y - .66) / (y > .66 ? .185 : .13)); v *= smooth(.88, 1.06, q); } { const q = hypot(a / .13, (y - 1.04) / .09); v *= smooth(.82, 1.08, q); }
    const hem = 2.7 + .2 * sin(a * 4 + 1 + t) + .12 * sin(a * 9 - t); v *= 1 - smooth(hem - .95, hem + .22, y);
    out[j * w + i] = v;
  }
  return out;
}
const B = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
export const on = (shade, w, x, y, gain = 1) => shade[y * w + x] * gain > (B[y & 7][x & 7] + .5) / 64 * .96 + .02;
