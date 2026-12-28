// 1. Camera. A cockpit display that watches a head turn away and back.
import { tile, WIDE, PHONE } from '../tile.js';
import { points, edges, strokes, pose, draw, dots, RING } from '../face.js';
import { n } from '../draw.js';

const INK = '#eef5f8', SOFT = '#8b9daa', OK = '#35e08c', WARN = '#ffb224', BAD = '#ff5a3c', CYAN = '#4cc9ff', LINE = '#22303a';
// Seconds, head turn, head tilt. The student looks away at 3 s and comes back after the nudge.
const HEAD = [[0, 0, 4], [1.5, -7, 3], [3, 5, 4], [3.65, 35, 6], [4.2, 31, 5], [6.2, 34, 6], [8.1, 32, 5], [8.8, -5, 3], [9.4, 1, 4], [12, 0, 4]], T = 12;
const SCORE = [[0, 91], [3.2, 83], [3.35, 71], [3.5, 58], [3.7, 47], [3.95, 39], [4.3, 36], [8.35, 44], [8.55, 61], [8.75, 78], [9.05, 88], [9.6, 91]];

export function engageiq(phone) {
  const t = tile({ w: phone ? 340 : WIDE, h: phone ? PHONE : undefined, side: phone ? 'phone' : 'left', seconds: T, start: 1.4, alt: 'EngageIQ, shown as a cockpit display. A face made of 468 points looks away, the score falls from 91 to 36, a nudge appears after 15 seconds, and the face looks back.' }), { clock, type, w, h } = t;
  const cx = phone ? 120 : 172, cy = phone ? 219 : 201, scale = phone ? 10.8 : 11.7, half = scale * 7.9, cut = 24;
  const mono = (x, y, size, s, fill, o = {}) => type.at(x, y, size, o.bold ? 'b612b' : 'b612', null, s, { anchor: o.anchor, attrs: `fill="${fill}"${o.attrs ? ' ' + o.attrs : ''}` });
  t.add(`<path fill="#040709" d="M${cut} 0H${n(w - cut)}L${n(w)} ${cut}V${h - cut}L${n(w - cut)} ${h}H${cut}L0 ${h - cut}V${cut}Z"/>`);

  // The face. Lines are sorted into three depths so the nose and mouth read as closer.
  const z = points.map(p => p[2]), lo = Math.min(...z), hi = Math.max(...z), sets = [[], [], []];
  edges.forEach(e => sets[Math.min(2, Math.floor(((z[e[0]] + z[e[1]]) / 2 - lo) / (hi - lo) * 3))].push(e));
  const runs = sets.map(strokes), all = points.map((_, i) => i), eye = ring => { const m = [0, 1, 2].map(k => ring.reduce((s, i) => s + points[i][k], 0) / ring.length); return [m[0], m[1], m[2] + .5]; }, eyes = [eye(RING.eyeR), eye(RING.eyeL)];
  const views = HEAD.map(([, yaw, pitch]) => pose(yaw, pitch, { scale, at: [cx, cy] }));
  const iris = to => eyes.map(e => { const [x, y] = to(e).map(v => Math.round(v * 10)); return `M${x} ${y}h0`; }).join('');
  const gaze = to => eyes.map(e => { const a = to(e).map(v => Math.round(v * 10)), b = to([e[0], e[1] - .3, e[2] + 9]).map(v => Math.round(v * 10)); return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }).join('');
  const layers = [
    ...runs.map((r, i) => [to => draw(r, to), `stroke-width="6.5" stroke-opacity="${[.34, .46, .72][i]}"`]),
    [to => dots(all, to), 'stroke-width="20"'],
    [to => draw([RING.eyeR, RING.eyeL, RING.lips, RING.mouth], to, true), 'stroke="#f2fbff" stroke-width="13"'],
    [iris, 'stroke="#f2fbff" stroke-width="52"'], [gaze, 'stroke-width="16" stroke-dasharray="1 34"'],
  ];
  const times = HEAD.map(([s]) => +(s / T).toFixed(4)).join(';'), ease = HEAD.slice(1).map(() => '.4 0 .3 1').join(';');
  const face = move => layers.map(([d, a]) => `<path ${a} d="${d(views[0])}">${move ? `<animate attributeName="d" dur="${T}s" begin="-1.4s" repeatCount="indefinite" calcMode="spline" keyTimes="${times}" keySplines="${ease}" values="${views.map(d).join(';')}"/>` : ''}</path>`).join('');
  const box = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = cx + a * (half + 17), y = cy + b * scale * 9.6; return `M${n(x - a * 16)} ${n(y)}H${n(x)}V${n(y - b * 16)}`; }).join('');
  t.css('.still{display:none}@media (prefers-reduced-motion:reduce){.still{display:inline}.live{display:none}}');
  t.add(`<path stroke="${LINE}" fill="none" d="M${n(cx - half - 30)} ${cy}H${n(cx + half + (phone ? 8 : 30))}M${cx} ${n(cy - scale * 10.4)}V${n(cy + scale * 10.4)}"/><path class="hue" fill="none" stroke="${CYAN}" stroke-width="1.6" d="${box}"/>
    <g class="hue" fill="none" stroke="${CYAN}" stroke-linecap="round" stroke-linejoin="round"><g class="live" transform="scale(.1)">${face(true)}</g><g class="still" transform="scale(.1)">${face(false)}</g></g>`);
  clock.set('.hue', 'stroke', CYAN, [[3.45, WARN, .12], [3.95, BAD, .12], [8.45, WARN, .1], [8.72, CYAN, .15]]);

  // The compass tape. The green part is looking at the lecture: 20 degrees either way.
  const ty = h - (phone ? 30 : 27), px = (phone ? 88 : 128) / 40, tick = Array.from({ length: 17 }, (_, i) => -40 + i * 5).map(a => `M${n(cx + a * px)} ${ty}v${a % 20 ? (a % 10 ? 4 : 6) : 9}`).join('');
  t.add(`<path stroke="${SOFT}" d="${tick}"/><path stroke="${OK}" stroke-width="3" d="M${n(cx - 20 * px)} ${ty - 1.5}H${n(cx + 20 * px)}"/>${[-40, -20, 0, 20, 40].map(a => mono(cx + a * px, ty + 21, 10.5, a < 0 ? '−' + -a : '' + a, SOFT, { anchor: 'middle' })).join('')}<g class="yaw"><path class="fill" fill="${CYAN}" d="M${cx} ${ty - 5}l-6-10h12z"/></g>`);
  clock.move('.yaw', v => `transform:translateX(${n(v * px)}px)`, 0, [[.2, -7, 'soft'], [1.6, 5, 'soft'], [3, 34, 'turn'], [8.1, -1, 'turn'], [10.4, 0, 'soft']]);
  clock.set('.fill', 'fill', CYAN, [[3.45, WARN, .12], [3.95, BAD, .12], [8.45, WARN, .1], [8.72, CYAN, .15]]);

  // The score dial: 70 and up is engaged, 40 to 70 passive, under 40 distracted.
  const dx = phone ? 278 : 424, dy = phone ? 158 : 146, r = phone ? 46 : 68, ang = v => (-210 + v * 2.4) * Math.PI / 180, P = (v, q) => `${n(dx + Math.cos(ang(v)) * q)} ${n(dy + Math.sin(ang(v)) * q)}`, arc = (a, b, q) => `M${P(a, q)}A${q} ${q} 0 ${b - a > 75 ? 1 : 0} 1 ${P(b, q)}`;
  t.add(`<g fill="none"><path stroke="${BAD}" stroke-width="4" d="${arc(0, 39, r)}"/><path stroke="${WARN}" stroke-width="4" d="${arc(41, 69, r)}"/><path stroke="${OK}" stroke-width="4" d="${arc(71, 100, r)}"/><path stroke="${SOFT}" d="${Array.from({ length: 11 }, (_, i) => `M${P(i * 10, r - 5)}L${P(i * 10, r - (i % 5 ? 9 : 13))}`).join('')}"/></g>
    <g class="needle" style="transform-origin:${dx}px ${dy}px"><path fill="${INK}" d="M${dx - r + 7} ${dy}l${n(r * .36)} -2.6v5.2z"/></g>`);
  const turn = v => -30 + v * 2.4; clock.move('.needle', v => `transform:rotate(${n(v)}deg)`, turn(91), [[1.4, turn(89), 'soft'], [3.15, turn(36), 'turn'], [8.2, turn(91), 'turn']]);
  t.css(`.needle{transform:rotate(${n(turn(91))}deg)}`);
  SCORE.forEach(([s, v], i) => { const end = SCORE[i + 1]?.[0]; t.add(mono(dx, dy + (phone ? 12 : 17), phone ? 31 : 46, String(v), INK, { bold: true, anchor: 'middle', attrs: `class="n${i}"${i ? ' opacity="0"' : ''}` })); clock.set(`.n${i}`, 'opacity', i ? 0 : 1, i ? [[s, 1], ...(end ? [[end, 0]] : []), ...(i === SCORE.length - 1 ? [[11.99, 0]] : [])] : [[end, 0], [11.99, 1]]); });

  // What it decides, the wait, and the nudge that brings the student back.
  const by = dy + r + (phone ? 2 : 0), state = (cls, s, c, moves, first) => { t.add(`<g class="${cls}"${first ? '' : ' opacity="0"'}><rect x="${n(dx - (phone ? 52 : 72))}" y="${by}" width="${phone ? 104 : 144}" height="${phone ? 25 : 28}" fill="${cls === 'nudge' ? c : '#040709'}" stroke="${c}" stroke-width="1.6"/>${mono(dx, by + (phone ? 17 : 19.5), phone ? 13 : 15.5, s, cls === 'nudge' ? '#140500' : c, { bold: true, anchor: 'middle' })}</g>`); clock.set('.' + cls, 'opacity', first ? 1 : 0, moves); };
  state('engaged', 'Engaged', OK, [[3.42, 0], [8.72, 1]], true); state('passive', 'Passive', WARN, [[3.42, 1], [3.95, 0], [8.42, 1], [8.72, 0]]); state('away', 'Distracted', BAD, [[3.95, 1], [8.42, 0]]);
  state('nudge', 'Look back', BAD, [[7.25, 1], [7.45, 0], [7.6, 1], [7.8, 0], [7.95, 1], [8.42, 0]]);
  const wy = by + (phone ? 46 : 50);
  ['0 s', '3 s', '6 s', '9 s', '12 s', '15 s'].forEach((s, i) => { const on = 4.2 + i * .56; t.add(mono(dx, wy, phone ? 12 : 13, 'Away ' + s, BAD, { anchor: 'middle', attrs: `class="w${i}" opacity="0"` })); clock.set(`.w${i}`, 'opacity', 0, [[on, 1], [i < 5 ? on + .56 : 8.42, 0]]); });

  // What the score is made of. Each bar is as long as its share.
  {
    const rows = [['Gaze', 40, .97, .05], ['Alertness', 30, .92, .74], ['Head pose', 20, .92, .22], ['Expression', 10, .7, .7]], x0 = dx - (phone ? 52 : 72), y0 = phone ? 291 : 290, len = phone ? .92 : 1.56, lx = phone ? 67 : 82;
    t.add(`<g class="shares">${rows.map(([s, share, a], i) => `${mono(x0, y0 + i * 17.5, phone ? 10 : 11, s, SOFT)}<path stroke="${LINE}" stroke-width="5" d="M${n(x0 + lx)} ${n(y0 - 4 + i * 17.5)}h${n(share * len)}"/><path class="g${i}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${n(1 - a, 2)}" stroke="${CYAN}" stroke-width="5" d="M${n(x0 + lx)} ${n(y0 - 4 + i * 17.5)}h${n(share * len)}"/>`).join('')}</g>`);
    rows.forEach(([, , a, b], i) => clock.move(`.g${i}`, v => `stroke-dashoffset:${n(v, 3)}`, 1 - a, [[3.15, 1 - b, 'turn'], [8.2, 1 - a, 'turn']]).set(`.g${i}`, 'stroke', CYAN, [[3.45, WARN, .12], [3.95, BAD, .12], [8.45, WARN, .1], [8.72, CYAN, .15]]));
  }
  t.label({ no: 1, name: 'EngageIQ', line: phone ? 'Notices when your attention drifts' : 'Notices when your attention drifts in class', disc: CYAN, num: '#04121a', ink: INK, soft: '#a9b8c2', x: phone ? 18 : 22, y: 18 });
  return t.svg();
}
