// 2. Screen. An amber terminal with something behind the glass.
import { tile, SLIM } from '../tile.js';
import { frame, on } from '../ghost.js';
import { bits } from '../png.js';
import { n } from '../draw.js';

const AMBER = '#ffb000', DIM = '#c08a1c', GLASS = '#150a00', T = 12, DOT = 2, COLS = 158, ROWS = 138, FPS = 8, LOOP = 24;
const COMMAND = 'git reset --hard', REPLY = ['The ghosts of', 'deleted commits wait', 'in the shadows.'];

export function hauntshell(phone) {
  const t = tile({ w: SLIM, side: phone ? 'phone' : 'right', seconds: T, start: 6.4, alt: 'HauntShell, shown as an old amber screen. Someone types git reset --hard, a ghost appears out of the dots, and answers: The ghosts of deleted commits wait in the shadows.' }), { clock, type, w, h } = t;
  // The glass bulges a little, like a tube.
  const glass = `M30 3Q${w / 2} -3 ${n(w - 30)} 3Q${n(w - 3)} 4 ${n(w - 2.5)} 32Q${n(w + 2)} ${h / 2} ${n(w - 2.5)} ${h - 32}Q${n(w - 3)} ${h - 4} ${n(w - 30)} ${h - 3}Q${w / 2} ${h + 3} 30 ${h - 3}Q3 ${h - 4} 2.5 ${h - 32}Q-2 ${h / 2} 2.5 32Q3 4 30 3Z`;
  t.defs(`<clipPath id="tube"><path d="${glass}"/></clipPath><radialGradient id="glow" cx=".46" cy=".5" r=".62"><stop stop-color="${AMBER}" stop-opacity=".2"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0"/></radialGradient>
    <radialGradient id="edge" cx=".5" cy=".5" r=".74"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
    <pattern id="rows" width="${DOT}" height="${DOT}" patternUnits="userSpaceOnUse"><rect width="${DOT}" height=".7" y="${DOT - .7}" fill="${GLASS}" fill-opacity=".62"/></pattern>
    <linearGradient id="shine" x2=".7" y2="1"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
  t.add(`<g clip-path="url(#tube)"><rect width="${w}" height="${h}" x="-2" y="-2" style="width:${w + 4}px;height:${h + 4}px" fill="${GLASS}"/>`);

  // The ghost: a strip of frames, one dot per two pixels, moved one frame at a time.
  const come = 1.9, go = 10.7, steps = Math.round((go + .75 - come) * FPS), strip = [], order = [];
  const shade = i => frame(COLS, ROWS, i / LOOP * 2 * Math.PI, { turn: .3 * Math.sin(i / LOOP * 2 * Math.PI) - .06, zoom: .93, rise: .035 * Math.sin(i / LOOP * 4 * Math.PI) }), loop = Array.from({ length: LOOP }, (_, i) => shade(i));
  loop.forEach(s => strip.push([s, 1]));
  for (let k = 0; k < steps; k++) { const s = k / FPS, inn = Math.min(1, (s + .12) / .85), out = Math.min(1, (go + .75 - come - s) / .75), gain = Math.min(inn, out); if (gain < 1) { strip.push([loop[k % LOOP], gain ** 1.4]); order.push(strip.length - 1); } else order.push(k % LOOP); }
  const sheet = bits(COLS * strip.length, ROWS, (x, y) => { const [s, g] = strip[Math.floor(x / COLS)]; return on(s, COLS, x % COLS, y, g); }, [255, 176, 0]);
  const gx = 0, gy = 106, fw = COLS * DOT; t.css(`.ghost{opacity:0}@media (prefers-reduced-motion:reduce){.ghost,.ask,.r0,.r1,.r2,.glow{opacity:1!important}.ghost image{transform:none}.blink{display:none}}`);
  clock.raw('.ghost image', order.map((f, k) => `${clock.pct(come + k / FPS)}{transform:translateX(${-f * fw}px)}`).join('') + `0%,to{transform:translateX(${-order[0] * fw}px)}`, `${T}s step-end infinite`);
  clock.set('.ghost', 'opacity', 0, [[come, 1], [go + .75, 0]]).set('.glow', 'opacity', 0, [[come, 1, 1], [go, 0, .7]]);
  t.add(`<rect class="glow" opacity="0" y="60" width="${w}" height="${h - 60}" fill="url(#glow)"/><svg x="${gx}" y="${gy}" width="${fw}" height="${ROWS * DOT}" viewBox="0 0 ${fw} ${ROWS * DOT}" overflow="hidden"><g class="ghost"><image style="image-rendering:pixelated" width="${strip.length * fw}" height="${ROWS * DOT}" preserveAspectRatio="none" href="data:image/png;base64,${sheet.toString('base64')}"/></g></svg>`);

  // Typing. The font's own dots are the same size as the ghost's.
  const line = (cls, x, y, s) => type.at(x, y, 22, 'pixel', null, s, { attrs: `class="${cls}" fill="${AMBER}"` }), step = 14, ask = .5, tick = .065;
  const cover = (cls, x, y, chars, from, pace, until) => { t.defs(`<clipPath id="${cls}c"><rect class="${cls}w" x="${x}" y="${y - 20}" width="${chars * step}" height="28"/></clipPath>`); clock.raw(`.${cls}w`, `0%,${clock.pct(from)}{transform:translateX(${-chars * step}px);animation-timing-function:steps(${chars})}${clock.pct(from + chars * pace)},${clock.pct(until)}{transform:none;animation-timing-function:step-end}${clock.pct(until + .01)},to{transform:translateX(${-chars * step}px)}`, `${T}s infinite`); };
  cover('ask', 46, 108, COMMAND.length, ask, tick, 11.6); t.add(`${line('prompt', 18, 108, '$')}<g clip-path="url(#askc)">${line('ask', 46, 108, COMMAND)}</g>`);
  let at = 3; REPLY.forEach((s, i) => { const y = h - 74 + i * 26; cover('r' + i, 10, y, s.length + 1, at, .055, 10.7 + i * .12); t.add(`<g clip-path="url(#r${i}c)"><rect x="10" y="${y - 20}" width="${s.length * step + 14}" height="28" fill="${GLASS}"/>${line('r' + i, 18, y, s)}</g>`); at += s.length * .055 + .12; });
  // The cursor waits, follows the typing, then waits under the answer.
  const c = [[0, 0], ...Array.from({ length: COMMAND.length }, (_, i) => [ask + (i + 1) * tick, (i + 1) * step])]; clock.raw('.cursor', c.map(([s, x]) => `${clock.pct(s)}{transform:translateX(${x}px)}`).join('') + `${clock.pct(11.61)},to{transform:none}`, `${T}s step-end infinite`).set('.cursor', 'opacity', 1, [[come, 0], [11.61, 1]]).raw('.blink', '0%,to{opacity:1}50%{opacity:0}', '1s step-end infinite');
  t.add(`<g class="blink"><rect class="cursor" x="46" y="92" width="12" height="20" fill="${AMBER}"/></g>`);

  t.add(`<rect width="${w}" height="${h}" fill="url(#rows)"/>`);
  t.add(`<rect width="${w}" height="${h}" fill="url(#edge)"/><path fill="url(#shine)" d="M0 0H${n(w * .62)}Q${n(w * .3)} ${n(h * .22)} 0 ${n(h * .52)}Z"/><path fill="none" stroke="#fff" stroke-opacity=".1" d="${glass}"/></g>`);
  t.label({ no: 2, name: 'HauntShell', line: 'A ghost comments on your commands', disc: AMBER, num: '#1a0d00', ink: '#ffd37a', soft: '#d9a13a', x: 18, y: 18 });
  return t.svg();
}
