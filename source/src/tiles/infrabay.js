// 5. Graphics. A house drawn as a plan, built as lines, then rendered.
import { tile, WIDE, PHONE } from '../tile.js';
import { camera } from '../space.js';
import { n } from '../draw.js';

const BLUE = '#1f3fff', T = 15, LINE = '#ffffff';
const WIRE = { front: '#2a4aff', left: '#1734e0', top: '#3f5eff', glass: '#1f3fff', door: '#1f3fff', dark: '#1734e0', edge: LINE };
const SOLID = { front: '#f5f7ff', left: '#b3c0ff', top: '#ffffff', glass: '#14227f', door: '#ff6a2b', dark: '#101a5c', edge: '#2a46e0' };
const STAGES = ['Foundations', 'Walls', 'Water and power', 'Finish', 'Handover'], WHEN = [.3, 2.5, 5.6, 7.8, 9.8], END = 13;

export function infrabay(phone) {
  const t = tile({ w: phone ? 340 : WIDE, h: phone ? PHONE : undefined, side: phone ? 'phone' : 'left', seconds: T, start: 10.3, alt: 'InfraBay, shown as a blueprint. A pen draws a floor plan, then the house goes up in five stages: foundations, walls, water and power, finish, handover.' }), { clock, type, w, h } = t;
  const cam = camera({ turn: 33, tilt: 29, scale: phone ? 18.6 : 19.8, at: phone ? [122, 337] : [318, 332] }), at = cam.to, up = cam.up;
  const P = (...pts) => pts.map((p, i) => { const [x, y] = at(...p); return (i ? 'L' : 'M') + n(x) + ' ' + n(y); }).join(''), Z = (...pts) => P(...pts) + 'Z';
  const top = (x0, y0, x1, y1, z) => Z([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]), front = (x0, z0, x1, z1, y = 0) => Z([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]), left = (y0, z0, y1, z1, x = 0) => Z([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]);
  const box = (c, x0, y0, z0, x1, y1, z1) => `<path fill="${c.left}" d="${left(y0, z0, y1, z1, x0)}"/><path fill="${c.front}" d="${front(x0, z0, x1, z1, y0)}"/><path fill="${c.top}" d="${top(x0, y0, x1, y1, z1)}"/>`;
  const W = 10, D = 7, G = .45, H1 = 3.3, F1 = G + H1, S1 = F1 + .32, H2 = 3, F2 = S1 + H2, S2 = F2 + .32, X2 = 3.7; // storeys, in metres

  // Drafting paper.
  t.defs(`<clipPath id="sheet"><rect width="${w}" height="${h}"/></clipPath><pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path fill="none" stroke="#fff" stroke-opacity=".07" d="M16 0V80M32 0V80M48 0V80M64 0V80M0 16H80M0 32H80M0 48H80M0 64H80"/><path fill="none" stroke="#fff" stroke-opacity=".17" d="M0 0H80M0 0V80"/></pattern>`);
  t.add(`<g clip-path="url(#sheet)"><rect width="${w}" height="${h}" fill="${BLUE}"/><rect width="${w}" height="${h}" fill="url(#grid)"/><g stroke-linejoin="round" stroke-linecap="round">`);

  // The plan. A pen draws the outline, then the rooms.
  const plan = [[0, 0], [W, 0], [W, D], [0, D], [0, 0], [X2, 0], [X2, D], [X2, 3.4], [W, 3.4], [6.6, 3.4], [6.6, 0], [6.6, D]].map(([x, y]) => [x, y, 0]), trace = P(...plan), from = .3, dur = 1.5;
  t.add(`<g class="plan"><path class="ink" fill="none" stroke="${LINE}" stroke-width="1.6" pathLength="1" stroke-dasharray="1 1" d="${trace}"/></g>
    <g class="pen live"><g><path stroke="#fff" stroke-opacity=".5" d="M-700 0H700M0-600V600"/><circle r="5" fill="${BLUE}" stroke="#fff" stroke-width="1.6"/><circle r="1.6" fill="#fff"/><animateMotion dur="${T}s" begin="-10.3s" repeatCount="indefinite" calcMode="linear" keyTimes="0;${n(from / T, 4)};${n((from + dur) / T, 4)};1" keyPoints="0;0;1;1" path="${trace}"/></g></g>`);
  clock.raw('.ink', `0%,${clock.pct(from)}{stroke-dashoffset:1}${clock.pct(from + dur)},to{stroke-dashoffset:0}`, `${T}s linear infinite`).set('.pen', 'opacity', 1, [[from + dur, 0, .25], [T - .05, 1]]);
  t.css('.pen{opacity:0}@media (prefers-reduced-motion:reduce){.live{display:none}.sweep{transform:none!important}}');

  // Everything that rises comes up through a mask, so it seems to grow out of the floor below it.
  const above = (id, ...pts) => { const s = pts.map(p => at(...p)); t.defs(`<clipPath id="${id}"><path d="M${s.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}L${n(s.at(-1)[0] + 40)} ${n(s.at(-1)[1])}V-400H${n(s[0][0] - 40)}V${n(s[0][1])}Z"/></clipPath>`); };
  const rise = (id, height, time, clip, svg, down) => { clock.y('.' + id, height * up + 2, [[time, 0, 'open'], [down, height * up + 2, .28], [T - .02, height * up + 2, 'cut']]).set('.' + id, 'opacity', 0, [[time, 1], [down + .27, 0]]); return `<g clip-path="url(#${clip})"><g class="${id}">${svg}</g></g>`; };
  const drop = (id, time, svg, down) => { clock.y('.' + id, -70, [[time, 0, 'open'], [down, -40, .25], [T - .02, -70, 'cut']]).set('.' + id, 'opacity', 0, [[time, 1, .12], [down, 0, .2]]); return `<g class="${id}">${svg}</g>`; };
  above('c0', [0, D, 0], [0, 0, 0], [W, 0, 0]); above('c1', [0, D, G], [0, 0, G], [W, 0, G]); above('c1b', [0, D, G], [W, D, G], [W, 0, G]); above('c2', [X2, D, S1], [X2, 0, S1], [W, 0, S1]); above('c2b', [X2, D, S1], [W, D, S1], [W, 0, S1]); above('c3', [6.9, 6.6, S2], [6.9, 4, S2], [9.6, 4, S2]);
  const q = .24, ring = (x0, z) => `${top(x0, 0, W, D, z)}${Z([x0 + q, q, z], [x0 + q, D - q, z], [W - q, D - q, z], [W - q, q, z])}`;
  const parts = c => {
    const wire = c === WIRE, glass = `fill="${c.glass}" class="${wire ? '' : 'lamp'}"`;
    const wall1 = `<path fill="${c.left}" d="${left(0, G, D, F1)}"/><path fill="${c.front}" d="${front(0, G, W, F1)}"/><path ${glass} d="${left(1.1, G + .95, 2.7, G + 2.4)}${left(4.3, G + .95, 5.9, G + 2.4)}${front(.9, G + .95, 3.2, G + 2.4)}"/><path fill="none" d="${P([0, 1.9, G + .95], [0, 1.9, G + 2.4])}${P([0, 5.1, G + .95], [0, 5.1, G + 2.4])}${P([2.05, 0, G + .95], [2.05, 0, G + 2.4])}"/>
      <path class="${wire ? '' : 'door'}" fill="${c.door}" d="${front(4.3, G, 5.5, G + 2.35)}"/><path fill="${c.dark}" d="${front(6.5, G, 9.4, G + 2.5)}"/><path fill="none" ${wire ? '' : 'stroke="#5f78ff"'} d="${[.5, 1, 1.5, 2].map(z => P([6.5, 0, G + z], [9.4, 0, G + z])).join('')}"/>`;
    const wall2 = `<path fill="${c.left}" d="${left(0, S1, D, F2, X2)}"/><path fill="${c.front}" d="${front(X2, S1, W, F2)}"/><path ${glass} d="${left(3.4, S1 + .9, 5.6, S1 + 2.3, X2)}${front(4.5, S1 + .9, 6.3, S1 + 2.3)}${front(7.3, S1 + .9, 9.1, S1 + 2.3)}"/><path fill="none" d="${P([X2, 4.5, S1 + .9], [X2, 4.5, S1 + 2.3])}${P([5.4, 0, S1 + .9], [5.4, 0, S1 + 2.3])}${P([8.2, 0, S1 + .9], [8.2, 0, S1 + 2.3])}"/><path fill="${c.door}" d="${left(1, S1, 1.9, S1 + 2.2, X2)}"/>`;
    const slab1 = box(c, -.3, -.3, F1, W + .15, D, S1), slab2 = box(c, X2 - .3, -.3, F2, W + .15, D, S2) , curb = `<path fill="${c.left}" d="${left(-.1, S2, D - .2, S2 + .6, W - .05)}"/><path fill="${c.front}" d="${front(X2 - .1, S2, W - .05, S2 + .6, D - .2)}"/><path fill="${c.left}" d="${left(-.3, S2, D, S2 + .6, X2 - .3)}"/><path fill="${c.front}" d="${front(X2 - .3, S2, W + .15, S2 + .6, -.3)}"/><path fill-rule="evenodd" fill="${c.top}" d="${top(X2 - .3, -.3, W + .15, D, S2 + .6)}${Z([X2 - .1, -.1, S2 + .6], [X2 - .1, D - .2, S2 + .6], [W - .05, D - .2, S2 + .6], [W - .05, -.1, S2 + .6])}"/>`;
    const rail = `<path fill="none" stroke-width="1.5" d="${P([X2, -.2, S1 + .95], [-.2, -.2, S1 + .95], [-.2, D, S1 + .95])}${P([X2, -.2, S1 + .5], [-.2, -.2, S1 + .5], [-.2, D, S1 + .5])}${[0, 1, 2, 3, 4, 5, 6, 7].map(y => P([-.2, y - .2, S1], [-.2, y - .2, S1 + .95])).join('')}${[1, 2, 3].map(x => P([x, -.2, S1], [x, -.2, S1 + .95])).join('')}"/>`;
    const hut = `<path fill="${c.left}" d="${left(4, S2, 6.6, S2 + 2.2, 6.9)}"/><path fill="${c.front}" d="${front(6.9, S2, 9.6, S2 + 2.2, 4)}"/><path fill="${c.door}" d="${front(7.5, S2, 8.4, S2 + 1.8, 4)}"/><path fill="${c.top}" d="${top(6.7, 3.8, 9.7, 6.6, S2 + 2.2)}"/>`;
    const [tx, ty] = at(5.3, 4.6, S2), rx = .82 * cam.to(1, 0, 0)[0] - .82 * cam.to(0, 0, 0)[0], r = Math.abs(rx) * 1.18, ry = r * Math.sin(29 * Math.PI / 180), th = 1.45 * up, tank = `<path fill="${c.dark}" d="M${n(tx - r)} ${n(ty - th)}V${n(ty)}A${n(r)} ${n(ry)} 0 0 0 ${n(tx + r)} ${n(ty)}V${n(ty - th)}"/><path fill="none" ${wire ? '' : 'stroke="#4a5fd8"'} d="M${n(tx - r)} ${n(ty - th * .36)}a${n(r)} ${n(ry)} 0 0 0 ${n(2 * r)} 0M${n(tx - r)} ${n(ty - th * .68)}a${n(r)} ${n(ry)} 0 0 0 ${n(2 * r)} 0"/><ellipse fill="${wire ? c.top : '#2b3aa8'}" cx="${n(tx)}" cy="${n(ty - th)}" rx="${n(r)}" ry="${n(ry)}"/>`;
    return { base: box(c, -.25, -.25, 0, W + .1, D, G), wall1, wall2, slab1, slab2, curb, rail, hut, tank };
  };
  const wire = parts(WIRE), solid = parts(SOLID), back = (x0, z0, z1) => `<path fill="${WIRE.left}" d="${left(q, z0, D - q, z1, W - q)}"/><path fill="${WIRE.front}" d="${front(x0 + q, z0, W - q, z1, D - q)}"/>`, crown = (x0, z) => `<path fill-rule="evenodd" fill="${WIRE.top}" d="${ring(x0, z)}"/>`;
  t.add(`<g stroke="${LINE}" stroke-width="1.35">
    ${rise('base', G, 1.75, 'c0', wire.base, 13.95)}
    ${rise('b1', H1, 2.6, 'c1b', back(0, G, F1), 13.8)}${rise('w1', H1, 2.6, 'c1', wire.wall1 + crown(0, F1), 13.8)}
    ${drop('s1', 3.35, wire.slab1, 13.65)}
    ${rise('b2', H2, 3.85, 'c2b', back(X2, S1, F2), 13.5)}${rise('w2', H2, 3.85, 'c2', wire.wall2 + crown(X2, F2), 13.5)}
    ${drop('rl', 4.35, wire.rail, 13.45)}${drop('s2', 4.55, wire.slab2 + wire.curb, 13.35)}
    ${rise('ht', 2.2, 5.05, 'c3', wire.hut, 13.2)}${drop('tk', 5.75, wire.tank, 13.1)}</g>`);

  // Water runs up to the tank and power comes in from the street.
  const water = P([5.3, 4.6, S2 + .3], [5.3, -.28, S2 + .6], [5.3, -.28, S1 + .1], [5.9, 0, S1 - .4], [5.9, 0, G + .1], [5.9, -1.6, 0]), power = P([-2.2, 3.4, 0], [0, 3.4, G], [0, 3.4, S1 + .1], [X2, 2.6, S1 + .3], [X2, 2.6, S1 + 1.6], [X2, 3.4, S1 + 1.6]) + P([0, 3.4, G + 1.7], [0, 2.7, G + 1.7]) + P([0, 3.4, G + 1.7], [0, 4.3, G + 1.7]);
  t.add(`<g class="lines"><path class="wa" fill="none" stroke="#7df0ff" stroke-width="3.4" pathLength="1" stroke-dasharray="1 1" d="${water}"/><path class="po" fill="none" stroke="#ffe14d" stroke-width="3.4" pathLength="1" stroke-dasharray="1 1" d="${power}"/></g>`);
  for (const [id, s] of [['wa', 6.05], ['po', 6.45]]) clock.raw('.' + id, `0%,${clock.pct(s)}{stroke-dashoffset:-1;animation-timing-function:cubic-bezier(.5,0,.2,1)}${clock.pct(s + 1)},to{stroke-dashoffset:0}`, `${T}s infinite`);
  clock.set('.lines', 'opacity', 1, [[9, 0, .3], [T - .05, 1]]);

  // The finish is a render: a bar sweeps across and lines turn into surfaces.
  const x0 = at(-.4, D, 0)[0] - 34, x1 = at(W + .2, 0, 0)[0] + 50, span = x1 - x0, shadow = Z([-.25, -.25, 0], [W + .1, -.25, 0], [W + 3.1, 2.4, 0], [W + 3.1, D + 1, 0], [W, D, 0], [0, D, 0]);
  const [ax, ay] = at(-1.7, 1.2, 0), [bx, by] = at(11.4, 1.1, 0), tree = (x, y, k) => `<path stroke="#0f1d7a" stroke-width="3" fill="none" d="M${n(x)} ${n(y)}v${n(-20 * k)}"/><ellipse cx="${n(x)}" cy="${n(y - 34 * k)}" rx="${n(16 * k)}" ry="${n(21 * k)}" fill="#18b877"/><path fill="#0f9a62" d="M${n(x)} ${n(y - 13 * k)}A${n(16 * k)} ${n(21 * k)} 0 0 0 ${n(x + 16 * k)} ${n(y - 34 * k)}Q${n(x + 4 * k)} ${n(y - 20 * k)} ${n(x)} ${n(y - 13 * k)}Z"/>`;
  t.defs(`<clipPath id="shown"><rect class="sweep" x="${n(x0)}" y="0" width="${n(span)}" height="${h}"/></clipPath>`);
  t.add(`<g clip-path="url(#shown)"><path fill="#1229b8" d="${shadow}"/>${tree(bx, by, .92)}<g stroke="${SOLID.edge}" stroke-width=".9">${solid.base}${solid.wall1}${solid.slab1}${solid.wall2}${solid.rail}${solid.slab2}${solid.curb}${solid.hut}${solid.tank}</g>${tree(ax, ay, 1.12)}</g><path class="bar" stroke="#fff" stroke-width="2.4" d="M${n(x0)} ${phone ? 84 : 80}V${h - (phone ? 48 : 14)}"/>`);
  const sweep = [[7.9, 0], [9.5, 1], [13, 1], [13.35, 0]], ease = 'animation-timing-function:cubic-bezier(.55,.05,.3,1)';
  clock.raw('.sweep', `0%,${sweep.map(([s, v]) => `${clock.pct(s)}{transform:translateX(${n(-span * (1 - v))}px);${ease}}`).join('')}to{transform:translateX(${n(-span)}px)}`, `${T}s infinite`);
  clock.raw('.bar', `0%,${sweep.map(([s, v]) => `${clock.pct(s)}{transform:translateX(${n(span * v)}px);${ease}}`).join('')}to{transform:none}`, `${T}s infinite`).set('.bar', 'opacity', 0, [[7.9, 1, .05], [9.45, 0, .1], [13, 1, .02], [13.35, 0, .05]]); t.css('.bar{opacity:0}');
  // Handover: the lights come on.
  clock.set('.lamp', 'fill', SOLID.glass, [[9.95, '#ffd65c', .12], [12.95, SOLID.glass, .05]]);
  t.css(`@media (prefers-reduced-motion:reduce){.lamp{fill:#ffd65c}.lines{opacity:0}${phone ? '.g4' : STAGES.map((_, i) => `.g${i},.d${i}`).join(',')}{opacity:1}}`);
  t.add('</g>');

  // The five stages the app tracks.
  STAGES.forEach((s, i) => {
    const on = WHEN[i], off = WHEN[i + 1] ?? END, y = 206 + i * 30;
    if (phone) { t.add(type.at(18, h - 18, 19, 'host', { wght: 650 }, s, { attrs: `class="g${i}" fill="#fff" opacity="${i === 4 ? 1 : 0}"` })); clock.set(`.g${i}`, 'opacity', 0, [[on, 1], [off, 0]]); return; }
    t.add(`<g class="g${i}"><rect x="22.8" y="${y - 11.2}" width="12.4" height="12.4" fill="none" stroke="#fff" stroke-width="1.6"/><path class="d${i}" fill="#fff" d="M22 ${y - 12}h14v14h-14z"/>${type.at(46, y, 16, 'host', { wght: 560 }, s, { attrs: 'fill="#fff"' })}</g>`);
    clock.set(`.g${i}`, 'opacity', .62, [[on, 1, .1], [END, .62, .2]]).set(`.d${i}`, 'opacity', 0, [[off - (i === 4 ? 2.9 : .1), 1, .08], [END, 0, .15]]);
  });
  t.label({ no: 5, name: 'InfraBay', line: phone ? 'Everything you need to build a house' : 'Everything you need to build a house', disc: '#ffffff', num: BLUE, ink: '#ffffff', soft: '#dfe5ff', x: phone ? 18 : 22, y: 18 });
  t.add('</g>');
  return t.svg();
}
