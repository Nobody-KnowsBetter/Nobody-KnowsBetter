// 7. Antenna. Static with a word in it. Every single frame is pure noise: the word is only
// there while it moves, because its dots travel together and the rest stand still.
import { tile, FULL } from '../tile.js';
import { face, n } from '../draw.js';

const PAPER = '#e4e3dc', DOT = '#2c2b27', INK = '#141310', RED = '#ff3b4f', MOVING = 8, T = 9.8;
const random = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Dots on a grid, joined into short runs.
const runs = (cols, rows, on, k) => { let d = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (on(x, y)) { const from = x; while (x < cols && on(x, y)) x++; d += `M${n(from * k)} ${n(y * k)}h${n((x - from) * k)}v${n(k)}h${n(-(x - from) * k)}z`; } return d; };
// Is this point inside the word? Counts crossings of the flattened outline.
function inside(font, axes, word, size, x0, y0) {
  const f = face(font, axes), k = size / f.unitsPerEm, r = f.layout(word), lines = []; let pen = 0, w = 0;
  r.glyphs.forEach((g, i) => { let p = [0, 0], s = [0, 0]; const M = (x, y) => [x0 + (pen + x) * k, y0 - y * k]; for (const { command: c, args: a } of g.path.commands) { const seg = (q) => { lines.push([p, q]); p = q; }; if (c === 'moveTo') { p = s = M(a[0], a[1]); } else if (c === 'lineTo') seg(M(a[0], a[1])); else if (c === 'quadraticCurveTo') { const b = p, q = M(a[0], a[1]), e = M(a[2], a[3]); for (let t = .125; t <= 1; t += .125) seg([0, 1].map(j => (1 - t) ** 2 * b[j] + 2 * t * (1 - t) * q[j] + t * t * e[j])); } else if (c === 'bezierCurveTo') { const b = p, q = M(a[0], a[1]), u = M(a[2], a[3]), e = M(a[4], a[5]); for (let t = .125; t <= 1; t += .125) seg([0, 1].map(j => (1 - t) ** 3 * b[j] + 3 * t * (1 - t) ** 2 * q[j] + 3 * t * t * (1 - t) * u[j] + t ** 3 * e[j])); } else if (c === 'closePath') seg(s); } pen += r.positions[i].xAdvance; w = pen * k; });
  return { width: w, has: (x, y) => { let c = 0; for (const [a, b] of lines) if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c += b[1] > a[1] ? 1 : -1; return c !== 0; } };
}

export function worldquant(phone) {
  const t = tile({ w: phone ? 340 : FULL, h: phone ? 282 : 196, side: phone ? 'phone' : 'full', seconds: T, start: .6, alt: 'WorldQuant BRAIN, shown as radio static. The word signal is hidden in the noise. It can only be seen while it moves.' }), { clock, type, w, h } = t;
  const k = 3, cols = Math.ceil(w / k), rows = Math.ceil(h / k), P = 64, rnd = random(7), still = Array.from({ length: cols * rows }, () => rnd() < .5), move = Array.from({ length: P * P }, () => rnd() < .5);
  // Nothing is drawn under the label, or it would show at the edge of the last pixel.
  const label = phone ? [w + 2, 102] : [321, 99], open = (x, y) => x * k >= label[0] || y * k >= label[1];
  // The word fills the space beside the label, or below it on a phone.
  const [left, right, base] = phone ? [16, w - 16, 224] : [340, w - 22, 145], heavy = { wght: 800 }, size = (right - left) / inside('host', heavy, 'signal', 1, 0, 0).width, word = inside('host', heavy, 'signal', size, left, base);
  const cells = Array.from({ length: cols * rows }, (_, i) => word.has((i % cols + .5) * k, (Math.floor(i / cols) + .5) * k)), signal = (x, y) => x < cols && cells[y * cols + x], tileSize = P * k;
  // Moving dots at the bottom, still ones on top with holes in the shape of the word. A clip or a
  // mask would be simpler, but both have soft edges, and in a still picture those trace the letters.
  const found = cells.flatMap((on, i) => on ? [[i % cols, Math.floor(i / cols)]] : []), span = i => [Math.min(...found.map(c => c[i])), Math.max(...found.map(c => c[i])) + 1], [x0, x1] = span(0), [y0, y1] = span(1), copies = [];
  // The moving dots stop where the word stops. If they reached the edge of the picture, they would show there.
  const across = Math.ceil((x1 - x0) / P), wide = Math.ceil((x1 - x0) / across);
  for (let y = Math.floor(y0 / P) - 2; y * P < y1; y++) for (let i = 0; i < across; i++) copies.push(`<use href="#dots" x="${(x0 + i * wide) * k}" y="${y * tileSize}"/>`);
  t.defs(`<clipPath id="strip"><rect width="${w}" height="${h}"/></clipPath><path id="dots" d="${runs(wide, P, (x, y) => x < wide && move[y * P + x], k)}"/>`);
  t.add(`<g clip-path="url(#strip)" shape-rendering="crispEdges"><rect width="${w}" height="${h}" fill="${PAPER}"/><g class="drift" fill="${DOT}">${copies.join('')}</g><rect class="stop" width="${w}" height="${h}" fill="${RED}"/>
    <path fill="${PAPER}" d="${runs(cols, rows, (x, y) => x < cols && !signal(x, y), k)}"/><path fill="${DOT}" d="${runs(cols, rows, (x, y) => x < cols && !signal(x, y) && open(x, y) && still[y * cols + x], k)}"/></g>`);
  // Eight seconds of drift, then a stop. While it stands still there is nothing to see.
  clock.raw('.drift', `0%{transform:none;animation-timing-function:steps(${2 * P})}${clock.pct(MOVING)},to{transform:translateY(${2 * P * k}px)}`, `${T}s infinite`);
  t.css(`.stop{display:none}@media (prefers-reduced-motion:reduce){.drift,.only{display:none}.stop{display:inline}}`);
  const x = phone ? 18 : 22, soft = '#4b4943', here = 'There is one here', gap = type.run('host', { wght: 470 }, here).width * 14.5;
  t.add(`<path fill="${PAPER}" d="M-2 -2H${label[0]}V${label[1]}H-2Z"/>`);
  t.label({ no: 7, name: 'WorldQuant BRAIN', line: ['I look for trading signals in noise.', here], disc: RED, num: '#fff', ink: INK, soft, x, y: 16 });
  t.add(`<g class="only">${type.at(x + gap, 84, 14.5, 'host', { wght: 470 }, ', but only while it moves.', { attrs: `fill="${soft}"` })}</g><g class="stop">${type.at(x + gap, 84, 14.5, 'host', { wght: 470 }, '.', { attrs: `fill="${soft}"` })}</g>`);
  return t.svg();
}
