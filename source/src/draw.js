// Path helpers. A shape is a list of commands with absolute points, so any shape
// (a key, a chip, a letter) can be laid onto any surface by mapping its points.
import * as fontkit from 'fontkit';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../node_modules/', import.meta.url));
const FILES = {
  host: '@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2',
  martian: '@fontsource-variable/martian-mono/files/martian-mono-latin-standard-normal.woff2',
  geist: '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  b612: '@fontsource/b612-mono/files/b612-mono-latin-400-normal.woff2',
  b612b: '@fontsource/b612-mono/files/b612-mono-latin-700-normal.woff2',
  tech: '@fontsource/share-tech-mono/files/share-tech-mono-latin-400-normal.woff2',
  pixel: '@fontsource/departure-mono/files/departure-mono-latin-400-normal.woff2',
};
const fonts = new Map();
export function face(name, axes) {
  const key = name + JSON.stringify(axes || {});
  if (!fonts.has(key)) { let f = fontkit.create(readFileSync(root + FILES[name])); if (axes) f = f.getVariation(axes); fonts.set(key, f); }
  return fonts.get(key);
}

export const n = (v, d = 1) => { const r = +v.toFixed(d); return Object.is(r, -0) ? 0 : r; };

// Short path text: relative numbers are left to svgo-like rounding, commands stay absolute.
export function str(cmds, map = p => p, d = 1) {
  let out = '', last = '';
  for (const [c, ...pts] of cmds) {
    if (c === 'Z') { out += 'Z'; last = 'Z'; continue; }
    const nums = pts.map(map).flatMap(p => [n(p[0], d), n(p[1], d)]);
    let s = c === last && c !== 'M' ? ' ' : c;
    nums.forEach((v, i) => { const t = String(v).replace(/^(-?)0\./, '$1.'); s += (i && !t.startsWith('-') ? ' ' : '') + t; });
    out += s; last = c;
  }
  return out;
}

const K = 0.5522847;
export function rrect(x0, y0, x1, y1, r = 0) {
  r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
  if (!r) return [['M', [x0, y0]], ['L', [x1, y0]], ['L', [x1, y1]], ['L', [x0, y1]], ['Z']];
  const k = r * (1 - K);
  return [['M', [x0 + r, y0]], ['L', [x1 - r, y0]], ['C', [x1 - k, y0], [x1, y0 + k], [x1, y0 + r]], ['L', [x1, y1 - r]], ['C', [x1, y1 - k], [x1 - k, y1], [x1 - r, y1]],
    ['L', [x0 + r, y1]], ['C', [x0 + k, y1], [x0, y1 - k], [x0, y1 - r]], ['L', [x0, y0 + r]], ['C', [x0, y0 + k], [x0 + k, y0], [x0 + r, y0]], ['Z']];
}
export function circle(cx, cy, r) {
  const k = r * K;
  return [['M', [cx + r, cy]], ['C', [cx + r, cy + k], [cx + k, cy + r], [cx, cy + r]], ['C', [cx - k, cy + r], [cx - r, cy + k], [cx - r, cy]],
    ['C', [cx - r, cy - k], [cx - k, cy - r], [cx, cy - r]], ['C', [cx + k, cy - r], [cx + r, cy - k], [cx + r, cy]], ['Z']];
}
export const line = pts => pts.map((p, i) => [i ? 'L' : 'M', p]);

// Points around an outline, for silhouettes and walls.
export function flat(cmds, steps = 5) {
  const out = []; let at;
  for (const [c, ...p] of cmds) {
    if (c === 'M' || c === 'L') { out.push(p[0]); at = p[0]; }
    else if (c === 'C') { for (let i = 1; i <= steps; i++) { const t = i / steps, u = 1 - t; out.push([0, 1].map(k => u * u * u * at[k] + 3 * u * u * t * p[0][k] + 3 * u * t * t * p[1][k] + t * t * t * p[2][k])); } at = p[2]; }
  }
  return out;
}

// Text as shapes. y grows downwards here, like SVG; flip when laying it on a surface.
export function text(f, s, size, { x = 0, y = 0, anchor = 'start', track = 0 } = {}) {
  const run = f.layout(s), k = size / f.unitsPerEm; let w = 0;
  run.positions.forEach((p, i) => { w += p.xAdvance * k + (i < run.positions.length - 1 ? track : 0); });
  let pen = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0);
  const cmds = [], letters = [];
  run.glyphs.forEach((g, i) => {
    const own = []; let at = [0, 0];
    const P = (px, py) => [pen + px * k, y - py * k];
    for (const { command, args: a } of g.path.commands) {
      if (command === 'moveTo') { own.push(['M', P(a[0], a[1])]); at = [a[0], a[1]]; }
      else if (command === 'lineTo') { own.push(['L', P(a[0], a[1])]); at = [a[0], a[1]]; }
      else if (command === 'quadraticCurveTo') { own.push(['Q', P(a[0], a[1]), P(a[2], a[3])]); at = [a[2], a[3]]; }
      else if (command === 'bezierCurveTo') { own.push(['C', P(a[0], a[1]), P(a[2], a[3]), P(a[4], a[5])]); at = [a[4], a[5]]; }
      else own.push(['Z']);
    }
    cmds.push(...own); letters.push({ ch: s[i], cmds: own, x: pen, w: run.positions[i].xAdvance * k });
    pen += run.positions[i].xAdvance * k + track;
  });
  return { cmds, width: w, letters };
}
