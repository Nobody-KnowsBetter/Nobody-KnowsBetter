// The opening picture: the laptop comes apart, types a name, and introduces its parts.
import { camera } from './space.js';
import { laptop, W, D } from './laptop.js';
import { Clock } from './motion.js';
import { n } from './draw.js';
import { Type } from './type.js';

export const PARTS = [
  { id: 'camera',    no: 1, part: 'Camera',    name: 'EngageIQ',   color: '#4cc9ff', line: 'EngageIQ notices drifting attention' },
  { id: 'screen',    no: 2, part: 'Screen',    name: 'HauntShell', color: '#ffb000', line: 'HauntShell: a ghost in your shell' },
  { id: 'keyboard',  no: 3, part: 'Keyboard',  name: 'CodeSage',   color: '#ff5a1f', line: 'CodeSage reviews your code offline' },
  { id: 'processor', no: 4, part: 'Processor', name: 'DocGuard',   color: '#19c37d', line: 'DocGuard finds the docs you broke' },
  { id: 'graphics',  no: 5, part: 'Graphics',  name: 'InfraBay',   color: '#4c7dff', line: 'InfraBay helps you build a house' },
  { id: 'memory',    no: 6, part: 'Memory',    name: 'Accord',     color: '#b9d44a', line: 'Accord: my fix for a one-byte bug' },
  { id: 'antenna',   no: 7, part: 'Antenna',   name: 'WorldQuant', color: '#ff4a63', line: 'WorldQuant: finding signal in noise' },
];

export function hero(theme) {
  const small = theme === 'phone', cam = camera({ turn: 28, tilt: 33, scale: 1.2 }), type = new Type(), L = laptop(cam, small ? 'dark' : theme, type), M = L.M, up = cam.up, T = 19;
  const dark = theme !== 'light', ink = dark ? '#f0f6fc' : '#1f2328', soft = dark ? '#9198a1' : '#59636e', hair = small ? '#8b949e' : dark ? '#6e7681' : '#818b98', paper = small ? '#262d37' : dark ? '#0d1117' : '#ffffff';
  const clock = new Clock(T), at = id => PARTS.find(p => p.id === id);

  // Heights of case, board, deck and display. Assembled, open, and open at each layer.
  const A = [205, 209, 222, 231], E = [0, 158, 316, 470], K = [0, 80, 160, 470], B = [0, 84, 388, 470], C = [0, 300, 385, 470];
  const call = { camera: 4.7, screen: 6.1, keyboard: 7.6, processor: 9.6, graphics: 11.2, memory: 12.7, antenna: 14.5 }, next = { camera: 6.1, screen: 7.5, keyboard: 9.4, processor: 11.2, graphics: 12.7, memory: 14.3, antenna: 16.2 };
  const plan = i => [[.5 + [.06, .03, .03, 0][i], E[i]], [7.4, K[i]], [9.3, B[i]], [14.2, C[i]], [16.3, E[i]], [18, A[i], 'soft']];
  ['case', 'board', 'deck', 'display'].forEach((id, i) => clock.y('.' + id, -A[i] * up, plan(i).map(([t, z, k]) => [t, -z * up, k])));

  // Parts light up in their own colour and rise out of the machine.
  const rise = { camera: 24, processor: 66, graphics: 66, memory: 62, antenna: 58 };
  for (const [id, h] of Object.entries(rise)) clock.y(`.${id}`, 0, [[call[id], -h, 'lift'], [next[id], 0, 'lift']]);
  clock.set('.camwrap', 'opacity', 0, [[.62, 1, .15], [18.02, 0, .1]]);
  for (const p of PARTS) {
    const on = call[p.id], off = next[p.id];
    if (rise[p.id]) { clock.set(`.${p.id} .lit`, 'fill', L.P.chip, [[on, p.color, .12], [off, L.P.chip, .25]]).set(`.${p.id} .etch`, 'fill', L.P.etch, [[on, '#0b0f14', .12], [off, L.P.etch, .25]]); }
    clock.set(`.b${p.no} circle`, 'fill', paper, [[on, p.color, .12], [off, paper, .3]]).set(`.b${p.no} circle`, 'stroke', hair, [[on, p.color, .12], [off, hair, .3]]).set(`.b${p.no} .no`, 'fill', ink, [[on, '#0b0f14', .12], [off, ink, .3]]).set(`.b${p.no} .lead`, 'stroke', hair, [[on, p.color, .12], [off, hair, .3]]);
    clock.move(`.b${p.no} .disc`, v => `transform:scale(${v})`, 1, [[on, 1.28, 'lift'], [off, 1, 'lift']]);
  }
  clock.set('.calls', 'opacity', 0, [[1.1, 1, .5], [17.8, 0, .25]]).set('.axis', 'opacity', 0, [[1.1, 1, .5], [17.8, 0, .2]]);

  // Typing. Each key goes down, sends a pulse up to the display, and its letter lands.
  // Later the same keyboard types codesage, and those keys stay lit.
  const start = 1.55, step = .155, word = 'HIMANKKAUSHIK', times = [...word].map((_, i) => start + i * step + (i > 5 ? .22 : 0));
  const keys = L.keys.map((k, i) => {
    const hits = times.filter((_, j) => word[j] === k.ch), runs = [...'CODESAGE'].flatMap((ch, j) => ch === k.ch ? [call.keyboard + .42 + j * .12] : []), back = next.keyboard;
    clock.y(`.key${i}`, 0, [...hits, ...runs].flatMap(t => [[t, 3.4, 'key'], [t + .09, 0, 'key']])).set(`.key${i} .cap`, 'fill', M.key, [...hits.flatMap(t => [[t, '#f0f6fc', .02], [t + .1, M.key, .2]]), ...(runs.length ? [[runs[0], '#ff5a1f', .04], [back, M.key, .25]] : [])]).set(`.key${i} .leg`, 'fill', M.legend, [...hits.flatMap(t => [[t, '#0b0f14', .02], [t + .1, M.legend, .2]]), ...(runs.length ? [[runs[0], '#ffffff', .04], [back, M.legend, .25]] : [])]);
    return `<g>${k.svg}<g class="key${i}">${k.cap}</g></g>`;
  }).join('');
  const reach = (E[3] - E[2]) * up;
  const pulses = times.map((t, i) => { const k = L.keys.find(q => q.ch === word[i]); clock.raw(`.u${i}`, `0%,${clock.pct(t)}{transform:none;opacity:0}${clock.pct(t + .01)}{opacity:1}${clock.pct(t + .2)}{transform:translateY(${n(-reach)}px);opacity:1}${clock.pct(t + .21)},to{transform:translateY(${n(-reach)}px);opacity:0}`, `${T}s linear infinite`); return `<path class="u u${i}" d="M${n(k.at[0])} ${n(k.at[1])}v-26"/>`; }).join('');
  const letters = L.letters.map((l, i) => { clock.set(`.l${i}`, 'opacity', 0, [[times[i] + .19, 1], [18.05 + (i % 6) * .02, 0, .08]]); return `<path class="l${i}" d="${l.d}"/>`; }).join('');
  const cursors = L.letters.map((l, i) => { const from = i ? times[i - 1] + .19 : 1.25; clock.set(`.c${i}`, 'opacity', 0, [[from, 1], [times[i] + .19, 0]]); return `<path class="c${i}" opacity="0" d="${l.cursor}"/>`; }).join('');

  // The bottom line of the display says what the lit part does.
  const says = PARTS.map(p => { clock.set(`.s${p.no}`, 'opacity', 0, [[call[p.id], 1, .06], [next[p.id], 0, .06]]); return L.say(p.line, 44, `class="s${p.no}" opacity="0" fill="${p.color}"`); }).join('');
  clock.set('.role', 'opacity', 0, [[3.95, 1, .2], [call.camera, 0, .06], [next.antenna, 1, .1], [18, 0, .1]]).set('.hello', 'opacity', 0, [[1.2, 1, .1], [18, 0, .1]]);
  clock.set('.name', 'fill', '#f4f8fc', [[call.screen, '#ffb000', .12], [next.screen, '#f4f8fc', .3]]);

  // Numbered callouts, tied to the layer their part belongs to.
  const callout = (p, path, bx, by, dir) => {
    const tx = bx + dir * 28, anchor = dir > 0 ? 'start' : 'end', [, px, py] = path.match(/^M(-?[\d.]+) (-?[\d.]+)/);
    return `<g class="b${p.no}"><path class="lead" fill="none" stroke="${hair}" stroke-width="1.6" d="${path}"/><circle class="tip" r="3.4" cx="${px}" cy="${py}" stroke="none" fill="${hair}"/>
      <g class="disc" style="transform-origin:${n(bx)}px ${n(by)}px"><circle cx="${n(bx)}" cy="${n(by)}" r="18" fill="${paper}" stroke="${hair}" stroke-width="1.6"/>${type.at(bx, by + 7.4, 21, 'host', { wght: 700 }, String(p.no), { anchor: 'middle', attrs: `class="no" fill="${ink}"` })}</g>
      ${small ? '' : `<g class="words">${type.at(tx, by + 1, 27, 'host', { wght: 650 }, p.name, { anchor, attrs: `fill="${ink}"` })}${type.at(tx, by + 24, 20, 'host', { wght: 450 }, p.part, { anchor, attrs: `fill="${soft}"` })}</g>`}</g>`;
  };
  const X = 634, s = L.spots, pt = p => `${n(p[0])} ${n(p[1])}`;
  const right = (p, y, bend) => { const from = s[p.id]; return callout(p, `M${pt(from)}H${n(bend - Math.abs(y - from[1]))}L${n(bend)} ${n(y)}H${X - 18}`, X, y, 1); };
  const calls = {
    camera: callout(at('camera'), `M${n(s.camera[0] - 20)} ${n(s.camera[1] + 6)}H${n(s.camera[0] - 116)}`, s.camera[0] - 134, s.camera[1] + 6, -1),
    display: right(at('screen'), s.screen[1] - 92, 604),
    deck: callout(at('keyboard'), `M${n(s.keyboard[0] + 16)} ${n(s.keyboard[1])}H-222`, -240, s.keyboard[1], -1),
    memory: right(at('memory'), s.memory[1] - 26, 560), graphics: right(at('graphics'), s.graphics[1] + 6, 520), processor: right(at('processor'), s.processor[1] + 40, 480),
    antenna: right(at('antenna'), s.antenna[1] + 34, 604),
  };

  // On a phone the names are too small to read, so one large name at a time takes over.
  const phone = small ? PARTS.map(p => { clock.set(`.p${p.no}`, 'opacity', 0, [[call[p.id], 1, .1], [next[p.id], 0, .1]]); const wide = type.run('host', { wght: 650 }, p.name).width * 54; return `<g class="p${p.no}" opacity="0"><rect x="-268" y="-34" width="${n(wide + 112)}" height="80" rx="40" fill="${p.color}"/><circle cx="-228" cy="6" r="29" fill="#0b0f14"/>${type.at(-228, 20, 38, 'host', { wght: 700 }, String(p.no), { anchor: 'middle', attrs: `fill="${p.color}"` })}${type.at(-184, 25, 54, 'host', { wght: 650 }, p.name, { attrs: 'fill="#0b0f14"' })}</g>`; }).join('') : '';

  const c = s.corners, x0 = c[0][0], x1 = c[1][0], fr = (c[2][0] - x0) / (x1 - x0);
  const defs = `<defs><linearGradient id="wall" gradientUnits="userSpaceOnUse" x1="${n(x0)}" x2="${n(x1)}"><stop stop-color="${M.left}"/><stop offset="${n(fr - .03, 3)}" stop-color="${M.left}"/><stop offset="${n(fr + .01, 3)}" stop-color="${M.edge}"/><stop offset="${n(fr + .05, 3)}" stop-color="${M.front}"/><stop offset="1" stop-color="${M.front}"/></linearGradient>
    <linearGradient id="top" gradientUnits="userSpaceOnUse" x1="${n(x0)}" y1="-380" x2="${n(x1)}" y2="0"><stop stop-color="${M.top0}"/><stop offset="1" stop-color="${M.top1}"/></linearGradient>
    <linearGradient id="screen" gradientUnits="userSpaceOnUse" x1="${n(x0)}" y1="-400" x2="${n(x1 * .6)}" y2="0"><stop stop-color="#1f2935"/><stop offset=".5" stop-color="#0b0f14"/></linearGradient>
    ${PARTS.filter(p => rise[p.id] && p.id !== 'camera').map(p => `<radialGradient id="glow${p.no}"><stop stop-color="${p.color}" stop-opacity=".55"/><stop offset="1" stop-color="${p.color}" stop-opacity="0"/></radialGradient>`).join('')}
    <clipPath id="tray"><path d="${L.tray}"/></clipPath>@@GLYPHS@@</defs>`;
  const piece = id => { const p = at(id), h = rise[id], m = { processor: [280, 276], graphics: [390, 274], memory: [482, 274], antenna: [445, 53] }[id], g = cam.to(m[0], m[1], 3); clock.set(`.w${p.no}`, 'opacity', 0, [[call[id] + .02, 1, .2], [next[id], 0, .12]]);
    return `${L.sockets[id] || ''}<g class="w${p.no}" opacity="0"><ellipse${id === 'antenna' ? ' clip-path="url(#tray)"' : ''} cx="${n(g[0])}" cy="${n(g[1])}" rx="150" ry="84" fill="url(#glow${p.no})"/><path fill="none" stroke="${p.color}" stroke-width="1.4" stroke-dasharray="4 4" d="${L.lifts[id](h)}"/></g><g class="${id}">${L[id]}</g>`; };
  const pieces = { antenna: piece('antenna'), memory: piece('memory'), graphics: piece('graphics'), processor: piece('processor') };
  const axis = [c[0], c[1], c[2]].map(([x, y]) => `M${n(x + (x < 0 ? 5 : x > 300 ? -5 : 0))} ${n(y - 6)}V${n(y - E[3] * up)}`).join('');
  const rest = [E[0], E[1], E[2], E[3]].map(z => `transform:translateY(${n(-z * up)}px)`);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${small ? '-276 -912 950 966' : '-408 -912 1232 952'}" role="img" aria-label="An exploded view of a laptop. The keyboard types Himank Kaushik onto the display, then seven numbered parts light up in turn: camera, screen, keyboard, processor, graphics, memory and antenna.">
<style>.u{fill:none;stroke:${small ? '#8cc4ff' : dark ? '#f0f6fc' : '#0969da'};stroke-width:3;stroke-linecap:round;opacity:0}.case{${rest[0]}}.board{${rest[1]}}.deck{${rest[2]}}.display{${rest[3]}}.fan{transform-box:fill-box;transform-origin:center}
${small ? '.disc{scale:1.6}.lead{stroke-width:2.6px}.tip{r:5px}' : ''}
${clock.css()}</style>${defs}
<path class="axis" fill="none" stroke="${M.axis}" stroke-width="1.4" stroke-dasharray="9 5 2 5" d="${axis}"/>
<g class="case">${L.case}${pieces.antenna}<g class="calls">${calls.antenna}</g></g>
<g class="board">${L.board}${pieces.memory}${pieces.graphics}${pieces.processor}<g class="calls">${calls.memory}${calls.graphics}${calls.processor}</g></g>
<g class="deck">${L.deck}${keys}<g class="calls">${calls.deck}</g>${pulses}</g>
<g class="display">${L.display}${L.say('Hello, I’m', 316, 'class="hello" fill="#9fb0c0"')}${L.say('Full-stack developer in Delhi', 44, 'class="role" fill="#9fb0c0"')}${says}<g class="name" fill="#f4f8fc">${letters}</g><g fill="#f4f8fc">${cursors}</g><g class="calls">${calls.display}</g>
<g transform="translate(0 ${n(-46 * up)})"><g class="camwrap"><g class="calls">${calls.camera}</g><g class="camera">${L.camera}</g></g></g></g>
${phone}</svg>`;
  return svg.replace('@@GLYPHS@@', type.defs.join(''));
}
