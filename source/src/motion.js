// GitHub blocks scripts in a README, so Motion can't run there. Its spring solver
// runs here instead, and every curve is written out as a CSS linear() easing.
import { spring } from 'motion';

export const SPRING = {
  open: { stiffness: 120, damping: 15, mass: 1 },  // layers coming apart
  lift: { stiffness: 260, damping: 16, mass: 1 },  // a part popping out
  key:  { stiffness: 900, damping: 30, mass: 1 },  // a key going down and up
  soft: { stiffness: 70, damping: 16, mass: 1 },
  turn: { stiffness: 38, damping: 11, mass: 1 },   // a head turning
};
const f3 = v => String(+v.toFixed(3)).replace(/^(-?)0\./, '$1.');

// A value over time that keeps its speed when one spring takes over from another.
export function curve(initial, moves) {
  const legs = []; let from = initial, velocity = 0;
  moves.forEach(([t, to, kind = 'open'], i) => {
    const next = moves[i + 1]?.[0] ?? Infinity;
    if (typeof kind === 'number' || kind === 'cut') { const dur = kind === 'cut' ? 0 : kind; legs.push({ t, end: Math.min(t + dur, next), to, from, at: s => dur ? from0(s, dur) : 1, linear: true }); from = to; velocity = 0; return; }
    const g = spring({ keyframes: [from, to], velocity, ...SPRING[kind], restDelta: Math.max(.001, Math.abs(to - from) * .002), restSpeed: Math.max(.01, Math.abs(to - from) * .02) });
    let settle = 0; while (settle < 6000 && !g.next(settle).done) settle += 10;
    const end = Math.min(t + settle / 1000, next), start = from, value = s => { const r = g.next(s * 1000); return r.done ? to : r.value; };
    legs.push({ t, end, from: start, to: end < next ? to : value(end - t), value });
    if (end >= next) { const a = value(next - t), b = value(next - t - .001); from = a; velocity = (a - b) * 1000; } else { from = to; velocity = 0; }
  });
  return legs;
}
const from0 = (s, d) => Math.min(1, s / d);

// The easing of one leg, thinned to the points that matter.
function easing(leg) {
  if (leg.linear) return 'linear';
  const span = leg.to - leg.from, len = leg.end - leg.t, N = Math.max(8, Math.round(len * 60)); if (!span) return 'linear';
  const pts = Array.from({ length: N + 1 }, (_, i) => [i / N, i === N ? 1 : (leg.value(i / N * len) - leg.from) / span]), keep = new Set([0, N]), todo = [[0, N]];
  while (todo.length) { const [a, b] = todo.pop(); let worst = .006, at = -1; for (let k = a + 1; k < b; k++) { const e = Math.abs(pts[k][1] - (pts[a][1] + (pts[b][1] - pts[a][1]) * (k - a) / (b - a))); if (e > worst) { worst = e; at = k; } } if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); } }
  return `linear(${[...keep].sort((a, b) => a - b).map(i => i === 0 ? '0' : i === N ? '1' : `${f3(pts[i][1])} ${+(pts[i][0] * 100).toFixed(1)}%`).join(',')})`;
}

export class Clock {
  // start: where in the loop a picture begins, so it opens on its best moment.
  constructor(seconds, start = 0) { this.T = seconds; this.start = start; this.rules = []; this.uses = new Map(); this.n = 0; }
  pct(t) { return +(t / this.T * 100).toFixed(3) + '%'; }
  name() { return 'k' + (this.n++).toString(36); }
  use(sel, anim) { if (!this.uses.has(sel)) this.uses.set(sel, []); this.uses.get(sel).push(anim); }
  // Numbers move on springs. css(v) turns the number into a declaration.
  move(sel, css, initial, moves) {
    const legs = curve(initial, moves), id = this.name(), frames = [`0%{${css(initial)}}`];
    for (const l of legs) { if (l.t > 0 || l.linear) frames.push(`${this.pct(l.t)}{${css(l.from)};animation-timing-function:${easing(l)}}`); else frames[0] = `0%{${css(l.from)};animation-timing-function:${easing(l)}}`; frames.push(`${this.pct(Math.max(l.end, l.t + .001))}{${css(l.to)}}`); }
    const last = legs.at(-1); frames.push(`to{${css(last ? last.to : initial)}}`);
    this.rules.push(`@keyframes ${id}{${frames.join('')}}`); this.use(sel, `${id} ${this.T}s infinite`); return this;
  }
  y(sel, initial, moves) { return this.move(sel, v => `transform:translateY(${f3(v)}px)`, initial, moves); }
  // Values that switch or fade: [[seconds, value, fade seconds]]
  set(sel, prop, initial, moves) {
    const id = this.name(), frames = [`0%{${prop}:${initial}}`]; let v = initial;
    for (const [t, to, fade = 0] of moves) { frames.push(`${this.pct(t)}{${prop}:${v}}`, `${this.pct(t + Math.max(fade, .001))}{${prop}:${to}}`); v = to; }
    frames.push(`to{${prop}:${v}}`); this.rules.push(`@keyframes ${id}{${frames.join('')}}`); this.use(sel, `${id} ${this.T}s linear infinite`); return this;
  }
  raw(sel, body, anim) { const id = this.name(); this.rules.push(`@keyframes ${id}{${body}}`); this.use(sel, `${id} ${anim}`); return this; }
  css() { return `${this.rules.join('')}@media (prefers-reduced-motion:no-preference){${[...this.uses].map(([s, a]) => `${s}{animation:${a.join(',')}${this.start ? `;animation-delay:-${this.start}s` : ''}}`).join('')}}`; }
}
