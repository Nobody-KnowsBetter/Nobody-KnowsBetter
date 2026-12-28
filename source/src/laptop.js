// The laptop, drawn in millimetre-like units: 560 wide, 390 deep. Every layer is
// drawn at its own z = 0 so it can be lifted by moving it straight up the picture.
import { face, text, str, rrect, circle, line, flat, n } from './draw.js';
import { Type } from './type.js';

export const W = 560, D = 390;

export const METAL = {
  dark:  { top0: '#4b5563', top1: '#2a313a', front: '#1e242c', left: '#12161b', edge: '#8a95a3', rim: '#6e7a88', inner: '#0e1216', floor: '#1b2027', floorLine: '#3a434e', post: '#4a5460', seam: '#12161b',
           well: '#0b0e12', key: '#2c333c', keyWall: '#07090c', legend: '#c4ccd5', pad: '#2f3741', padLine: '#4a545f', dots: '#0d1014', axis: '#4a545f' },
  light: { top0: '#ffffff', top1: '#e3e7ec', front: '#c3cad2', left: '#a2acb7', edge: '#7d8894', rim: '#8b96a2', inner: '#8d97a2', floor: '#cfd5dc', floorLine: '#a9b2bc', post: '#eef1f4', seam: '#8d97a2',
           well: '#1c2128', key: '#30373f', keyWall: '#0a0d10', legend: '#e6ebf0', pad: '#eceff3', padLine: '#9aa5b0', dots: '#7d8894', axis: '#8b96a2' },
};
const PART = { pcb: '#14251d', pcbWall: '#0a130f', pcbEdge: '#35564a', trace: '#2a4a3c', gold: '#c9a45c', chip: '#1b1f24', chipWall: '#0a0c0f', chipEdge: '#59636f', etch: '#aab4be', copper: '#b8734a', copperHi: '#e3a27a', cell: '#22272e', cellWall: '#0e1115', cellEdge: '#4a545f', fan: '#1a1e24', blade: '#39424c', glass: '#06080b', glassWall: '#171b20' };

export function laptop(cam, theme, type = new Type()) {
  const M = METAL[theme], P = PART, { to, plane, up } = cam;
  const on = (cmds, z = 0, d = 1) => str(cmds, plane(z), d);
  const fill = (cmds, z, color, extra = '') => `<path fill="${color}"${extra} d="${on(cmds, z)}"/>`;
  const stroke = (cmds, z, color, w = 1, extra = '') => `<path fill="none" stroke="${color}" stroke-width="${w}"${extra} d="${on(cmds, z)}"/>`;

  // The visible side of an upright shape: the front half of its outline, pulled down by its height.
  const side = (cmds, z0, z1, steps = 5) => {
    const ring = flat(cmds, steps).map(([x, y]) => to(x, y, z1)); let lo = 0, hi = 0;
    ring.forEach((p, i) => { if (p[0] < ring[lo][0]) lo = i; if (p[0] > ring[hi][0]) hi = i; });
    const walk = (a, b, s) => { const out = []; for (let i = a; ; i = (i + s + ring.length) % ring.length) { out.push(ring[i]); if (i === b) break; } return out; };
    const A = walk(lo, hi, 1), B = walk(lo, hi, -1), mean = q => q.reduce((s, p) => s + p[1], 0) / q.length, near = mean(A) > mean(B) ? A : B, h = (z1 - z0) * up;
    return `M${near.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}L${[...near].reverse().map(p => `${n(p[0])} ${n(p[1] + h)}`).join('L')}Z`;
  };
  // A box whose left and front walls take different light.
  const box = (x0, y0, x1, y1, z0, z1) => ({
    top: on(rrect(x0, y0, x1, y1), z1),
    front: `M${[to(x0, y0, z1), to(x1, y0, z1), to(x1, y0, z0), to(x0, y0, z0)].map(p => p.map(v => n(v)).join(' ')).join('L')}Z`,
    left: `M${[to(x0, y0, z1), to(x0, y1, z1), to(x0, y1, z0), to(x0, y0, z0)].map(p => p.map(v => n(v)).join(' ')).join('L')}Z`,
  });
  // Text lying on a surface, reading along x.
  const lay = (cmds, x, y, z) => str(cmds, ([tx, ty]) => to(x + tx, y - ty, z));

  const slab = (cmds, z0, z1, id) => `<path fill="url(#wall)" d="${side(cmds, z0, z1)}"/><path fill="${id}" stroke="${M.edge}" stroke-width="1" d="${on(cmds, z1)}"/>`;
  const body = rrect(0, 0, W, D, 26);

  // Bottom case, an open tray.
  const inner = rrect(8, 8, W - 8, D - 8, 19), H = 17;
  const slots = Array.from({ length: 26 }, (_, i) => line([[150 + i * 10, 352], [150 + i * 10, 372]])).flat();
  const posts = [[34, 34], [W - 34, 34], [34, D - 34], [W - 34, D - 34], [W / 2, 30], [W / 2, 196]];
  const caseLayer = `<path fill="url(#wall)" d="${side(body, 0, H)}"/>${fill(inner, H, M.inner)}<g clip-path="url(#tray)">${fill(inner, 3, M.floor)}
    ${stroke(rrect(46, 52, 206, 172, 6), 3, M.floorLine)}${stroke(rrect(214, 52, 346, 172, 6), 3, M.floorLine)}${stroke(rrect(46, 196, W - 46, 336, 10), 3, M.floorLine)}${stroke(slots, 3, M.seam, 3, ' stroke-linecap="round"')}
    ${type.on(cam, 62, 262, 3, 25, 'host', { wght: 600 }, 'Designed in Delhi', { attrs: `fill="${M.floorLine}"` })}
    ${posts.map(([x, y]) => `<path fill="${M.seam}" d="${side(circle(x, y, 8), 3, 11)}"/>${fill(circle(x, y, 8), 11, M.post)}${fill(circle(x, y, 3), 11, M.seam)}`).join('')}</g>
    <path fill="url(#top)" fill-rule="evenodd" stroke="${M.edge}" stroke-width="1" d="${on(body, H)}${on(inner, H)}"/>`;
  const tray = on(inner, H);

  // Antenna, a folded line on a thin strip.
  const meander = []; for (let i = 0; i < 13; i++) { const x = 372 + i * 11; meander.push([x, i % 2 ? 62 : 44], [x + 11, i % 2 ? 62 : 44]); }
  const strip = box(362, 36, 528, 70, 3, 9);
  const antenna = `<path fill="${P.chipWall}" d="${strip.front}${strip.left}"/><path class="lit" fill="${P.chip}" stroke="${P.chipEdge}" d="${strip.top}"/><path fill="none" stroke="${P.gold}" stroke-width="2.4" stroke-linejoin="round" d="${on(line(meander), 9)}"/>`;

  // Logic board: outline with cut-outs for the fan and the hinge.
  const pcb = [['M', [186, 192]], ['L', [536, 192]], ['L', [542, 198]], ['L', [542, 350]], ['L', [524, 368]], ['L', [330, 368]], ['L', [318, 356]], ['L', [200, 356]], ['L', [186, 342]], ['Z']];
  const tracks = [], vias = [];
  const run = (...p) => tracks.push(...line(p));
  for (let i = 0; i < 9; i++) { const y = 243 + i * 7.4; run([318, y], [330 + (i % 3) * 3, y], [340, y + (i < 5 ? 3 : -3)], [360, y + (i < 5 ? 3 : -3)]); }
  for (let i = 0; i < 8; i++) { const y = 247 + i * 6.6; run([420, y], [432, y], [438, y + 4], [448, y + 4]); }
  for (let i = 0; i < 9; i++) { const x = 246 + i * 8; run([x, 236], [x, 226 - i * 1.6], [x + 9, 217 - i * 1.6], [x + 9, 201]); vias.push([x + 9, 200]); }
  for (let i = 0; i < 8; i++) { const x = 246 + i * 8; run([x, 312], [x, 322 + (i % 4) * 3], [x + 8, 330 + (i % 4) * 3], [x + 40 + i * 3, 330 + (i % 4) * 3]); vias.push([x + 42 + i * 3, 330 + (i % 4) * 3]); }
  for (let i = 0; i < 7; i++) { const x = 366 + i * 8; run([x, 244], [x, 222 - i * 2], [x + 8, 214 - i * 2], [x + 44, 214 - i * 2]); vias.push([x + 46, 214 - i * 2]); }
  for (let i = 0; i < 7; i++) { const y = 246 + i * 9; run([240, y], [226 - i, y], [216 - i, y + 8], [200, y + 8]); vias.push([199, y + 8]); }
  for (let i = 0; i < 6; i++) { const x = 452 + i * 12; run([x, 304], [x, 318 + i * 2], [x - 10, 328 + i * 2], [x - 50, 328 + i * 2]); vias.push([x - 52, 328 + i * 2]); }
  const small = []; const add = (x, y, w, d) => small.push([x, y, w, d]);
  for (let i = 0; i < 7; i++) { add(226, 226 + i * 13, 5, 8); add(336, 226 + i * 13, 5, 8); }
  for (let i = 0; i < 6; i++) add(246 + i * 13, 322, 8, 5);
  for (let i = 0; i < 9; i++) add(354 + i * 9.4, 318, 5, 7);
  for (let i = 0; i < 5; i++) add(500 + (i % 2) * 14, 206 + i * 6, 8, 4);
  for (let i = 0; i < 4; i++) add(204 + i * 9, 300 + (i % 2) * 9, 6, 6);
  small.sort((a, b) => cam.depth(b[0], b[1]) - cam.depth(a[0], a[1]));
  const bits = small.map(([x, y, w, d]) => box(x, y, x + w, y + d, 3, 7));
  const port = [box(520, 214, 548, 236, 3, 12), box(520, 250, 548, 272, 3, 12)];

  const fan = [104, 280], fanBox = rrect(26, 204, 182, 358, 30), blades = [];
  for (let i = 0; i < 23; i++) { const a = i / 23 * 2 * Math.PI, b = a + 0.42; blades.push(...line([[fan[0] + 24 * Math.cos(a), fan[1] + 24 * Math.sin(a)], [fan[0] + 42 * Math.cos(a + 0.12), fan[1] + 42 * Math.sin(a + 0.12)], [fan[0] + 60 * Math.cos(b), fan[1] + 60 * Math.sin(b)]])); }
  const cells = [[26, 22, 192, 176], [202, 22, 358, 176], [368, 22, 534, 176]].sort((a, b) => cam.depth(b[0], b[1]) - cam.depth(a[0], a[1]));
  const boardLayer = `
    ${cells.map(c => { const s = rrect(...c, 12); return `<path fill="${P.cellWall}" d="${side(s, 0, 8)}"/><path fill="${P.cell}" stroke="${P.cellEdge}" d="${on(s, 8)}"/>${stroke(rrect(c[0] + 9, c[1] + 9, c[2] - 9, c[3] - 9, 7), 8, P.cellEdge, 1, ' opacity=".5"')}`; }).join('')}
    <path fill="${P.chipWall}" d="${side(fanBox, 0, 12)}"/><path fill="${P.fan}" stroke="${P.cellEdge}" d="${on(fanBox, 12)}"/>${fill(circle(...fan, 64), 12, P.glass)}<g class="fan">${stroke(blades, 12, P.blade, 3.2)}</g>${fill(circle(...fan, 22), 12, P.blade)}${stroke(circle(...fan, 64), 12, P.cellEdge)}${stroke(circle(...fan, 12), 12, P.fan, 2)}
    <path fill="${P.pcbWall}" d="${side(pcb, 0, 3)}"/><path fill="${P.pcb}" stroke="${P.pcbEdge}" d="${on(pcb, 3)}"/>
    ${stroke(tracks, 3, P.trace, 1.5, ' stroke-linejoin="round"')}<path fill="none" stroke="${P.gold}" stroke-width="3.4" stroke-linecap="round" d="${vias.map(([x, y]) => { const p = to(x, y, 3); return `M${n(p[0])} ${n(p[1])}h0`; }).join('')}"/>
    <path fill="none" stroke="${P.copper}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" d="${on(line([[168, 342], [312, 342], [326, 336], [430, 336]]), 9)}"/><path fill="none" stroke="${P.copperHi}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" d="${on(line([[168, 344], [312, 344], [326, 338], [430, 338]]), 11)}"/>
    <path fill="${P.chipWall}" d="${bits.map(b => b.front + b.left).join('')}"/><path fill="${P.gold}" d="${bits.map(b => b.top).join('')}"/>
    ${port.map(b => `<path fill="${M.left}" d="${b.left}"/><path fill="${M.front}" d="${b.front}"/><path fill="${M.top1}" stroke="${M.edge}" stroke-width=".8" d="${b.top}"/>`).join('')}
    ${[[194, 200], [532, 340], [350, 202]].map(([x, y]) => fill(circle(x, y, 6), 3, P.gold) + fill(circle(x, y, 2.6), 3, P.pcbWall)).join('')}`;

  // A chip: package, raised lid and laser marking.
  const chip = (x0, y0, x1, y1, inset, words, size) => {
    const a = box(x0, y0, x1, y1, 3, 7), b = box(x0 + inset, y0 + inset, x1 - inset, y1 - inset, 7, 12), pads = [];
    for (let i = 0; i < Math.round((x1 - x0) / 7); i++) { const x = x0 + 5 + i * 7; if (x < x1 - 2) pads.push(...line([[x, y0 + 3], [x, y0 + inset - 3]]), ...line([[x, y1 - inset + 3], [x, y1 - 3]])); }
    const rows = words.map((w, i) => type.on(cam, (x0 + x1) / 2, (y0 + y1) / 2 + (words.length - 1) * size * .62 - i * size * 1.24 - size * .36, 12, size, 'b612b', null, w, { anchor: 'middle' })).join('');
    return `<path fill="${P.pcbWall}" d="${a.front}${a.left}"/><path fill="#1c3329" stroke="${P.pcbEdge}" stroke-width=".8" d="${a.top}"/>${stroke(pads, 7, P.gold, 1.8)}
      <path class="litwall" fill="${P.chipWall}" d="${b.front}${b.left}"/><path class="lit" fill="${P.chip}" stroke="${P.chipEdge}" d="${b.top}"/><g class="etch" fill="${P.etch}">${rows}</g>`;
  };
  const socket = (x0, y0, x1, y1, step) => { const at = []; for (let x = x0 + step; x < x1 - 1; x += step) for (let yy = y0 + step; yy < y1 - 1; yy += step) { const p = to(x, yy, 3); at.push(`M${n(p[0])} ${n(p[1])}h0`); } return `<path fill="${P.pcbWall}" d="${on(rrect(x0, y0, x1, y1), 3)}"/><path fill="none" stroke="${P.gold}" stroke-width="2.4" stroke-linecap="round" d="${at.join('')}"/>`; };
  const lift = (x0, y0, x1, y1, h) => [[x0, y1], [x0, y0], [x1, y0]].map(([x, yy]) => { const p = to(x, yy, 3); return `M${n(p[0])} ${n(p[1])}v${-h}`; }).join('');
  const processor = chip(238, 234, 322, 318, 13, ['QWEN', '2.5', '3B'], 13);
  const graphics = chip(360, 244, 420, 304, 9, ['GPU'], 13);
  const memory = chip(446, 244, 478, 304, 6, ['0x', '00'], 9) + chip(486, 244, 518, 304, 6, ['0x', '00'], 9);

  // Keyboard deck.
  const U = 31, kx = (W - 14.5 * U) / 2, ky = D - 30, gap = 3.6;
  const rows = [
    [.62, [['esc', 1.25], ...Array.from({ length: 12 }, () => ['', 1.0208]), ['', 1]]],
    [1, [...'`1234567890-='].map(c => [c, 1]).concat([['del', 1.5]])],
    [1, [['tab', 1.5], ...[...'QWERTYUIOP[]\\'].map(c => [c, 1])]],
    [1, [['caps', 1.75], ...[..."ASDFGHJKL;'"].map(c => [c, 1]), ['ret', 1.75]]],
    [1, [['shift', 2.25], ...[...'ZXCVBNM,./'].map(c => [c, 1]), ['shift', 2.25]]],
    [1, [['', 1], ['', 1], ['', 1], ['', 1.25], [' ', 5], ['', 1.25], ['', 1], ['', 1], ['', 1], ['', 1]]],
  ];
  const keys = []; let y = ky;
  for (const [h, list] of rows) { let x = kx; for (const [ch, w] of list) { keys.push({ ch, x0: x + gap / 2, x1: x + w * U - gap / 2, y0: y - h * U + gap / 2, y1: y - gap / 2 }); x += w * U; } y -= h * U; }
  const keyTop = 12.5, deckTop = 9, live = new Set('HIMANKUSCODEG');
  const legend = k => k.ch.length === 1 && k.ch !== ' ' ? type.on(cam, (k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2 - 5, keyTop, 14, 'host', { wght: 600 }, k.ch, { anchor: 'middle' }) : k.ch.length > 1 ? type.on(cam, k.x0 + 5, k.y0 + 6, keyTop, 8.4, 'host', { wght: 600 }, k.ch) : '';
  const still = keys.filter(k => !live.has(k.ch)), top = k => on(rrect(k.x0, k.y0, k.x1, k.y1, 4), keyTop), wall = k => side(rrect(k.x0, k.y0, k.x1, k.y1, 4), deckTop - 1, keyTop, 2);
  const well = rrect(kx - 5, y - 4, W - kx + 5, ky + 4, 9), pad = rrect(165, 16, 395, 158, 10), dots = [];
  for (const x0 of [16, W - 48]) for (let i = 0; i < 5; i++) for (let j = 0; j < 24; j++) dots.push([x0 + 2 + i * 7, 176 + j * 7.8]);
  const plug = (y0, y1) => `<path fill="${M.dots}" d="M${[to(0, y0, 3), to(0, y1, 3), to(0, y1, 6.6), to(0, y0, 6.6)].map(p => p.map(v => n(v)).join(' ')).join('L')}Z"/>`;
  const deckLayer = `${slab(body, 0, deckTop, 'url(#top)')}${plug(300, 322)}${plug(262, 284)}
    ${fill(well, deckTop, M.well)}<path fill="none" stroke="${M.dots}" stroke-width="2.6" stroke-linecap="round" d="${dots.map(([a, b]) => { const p = to(a, b, deckTop); return `M${n(p[0])} ${n(p[1])}h0`; }).join('')}"/>
    <path fill="${M.pad}" stroke="${M.padLine}" d="${on(pad, deckTop)}"/>
    <path fill="${M.keyWall}" d="${still.map(wall).join('')}"/><path fill="${M.key}" d="${still.map(top).join('')}"/><g fill="${M.legend}">${still.map(legend).join('')}</g>`;
  const liveKeys = keys.filter(k => live.has(k.ch)).map(k => ({ ch: k.ch, at: to((k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, keyTop), wall: wall(k), svg: `<path fill="${M.keyWall}" d="${wall(k)}"/>`, cap: `<path class="cap" fill="${M.key}" d="${top(k)}"/><g class="leg" fill="${M.legend}">${legend(k)}</g>`, x: k.x0 }));

  // Display.
  const glassTop = 7, screen = rrect(14, 14, W - 14, D - 26, 14), S = 118;
  const fit = (word, width) => { let lo = 75, hi = 112.5; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; text(face('martian', { wght: 800, wdth: +m.toFixed(2) }), word, S).width < width ? lo = m : hi = m; } return text(face('martian', { wght: 800, wdth: +lo.toFixed(2) }), word, S); };
  const wide = 486, one = fit('HIMANK', wide), two = fit('KAUSHIK', wide), cap = S * .8;
  const x0 = (W - wide) / 2, y1 = 290, y2 = y1 - cap - 22;
  const letters = [...one.letters.map(l => ({ ...l, d: lay(l.cmds, x0, y1 - cap, glassTop) })), ...two.letters.map(l => ({ ...l, d: lay(l.cmds, x0, y2 - cap, glassTop) }))].map((l, i) => { const base = i < 6 ? y1 : y2; return { ch: l.ch, d: l.d, cursor: on(rrect(x0 + l.x + 5, base - cap, x0 + l.x + l.w - 5, base), glassTop) }; });
  const say = (s, yy, attrs) => type.on(cam, x0 + 5, yy, glassTop, 21, 'martian', { wght: 500, wdth: 87.5 }, s, { attrs });
  const displayLayer = `<path fill="url(#wall)" d="${side(body, 0, glassTop)}"/><path fill="${P.glass}" stroke="${M.rim}" stroke-width="1.6" d="${on(body, glassTop)}"/><path fill="url(#screen)" d="${on(screen, glassTop)}"/>${fill(circle(W / 2, D - 13, 5), glassTop, '#1a2028')}`;

  // Camera module, floating on its own axis above the display.
  const cam0 = box(W / 2 - 30, D - 22, W / 2 + 30, D - 4, 0, 4), lens = circle(W / 2, D - 13, 8.5);
  const cameraPart = `<path fill="${P.pcbWall}" d="${cam0.front}${cam0.left}"/><path fill="${P.pcb}" stroke="${P.pcbEdge}" d="${cam0.top}"/><path fill="none" stroke="${P.gold}" stroke-width="3" stroke-linecap="round" d="${[-24, -18, 18, 24].map(o => { const p = to(W / 2 + o, D - 13, 4); return `M${n(p[0])} ${n(p[1])}h0`; }).join('')}"/><path class="litwall" fill="${P.chipWall}" d="${side(lens, 4, 15)}"/><path class="lit" fill="${P.chip}" stroke="${P.chipEdge}" d="${on(lens, 15)}"/>${fill(circle(W / 2, D - 13, 4.6), 15, '#05070a')}${fill(circle(W / 2 - 1.6, D - 11.6, 1.5), 15, '#9fc4ff')}`;

  return { case: caseLayer, tray, antenna, board: boardLayer, processor, graphics, memory, deck: deckLayer, keys: liveKeys, display: displayLayer, letters, say, camera: cameraPart, sockets: { processor: socket(251, 247, 309, 305, 8), graphics: socket(369, 253, 411, 295, 7), memory: socket(452, 250, 472, 298, 6) + socket(492, 250, 512, 298, 6) }, lifts: { processor: h => lift(238, 234, 322, 318, h), graphics: h => lift(360, 244, 420, 304, h), memory: h => lift(446, 244, 518, 304, h), antenna: h => lift(362, 36, 528, 70, h) }, M, P, to, spots: {
    camera: to(W / 2, D - 13, 15), screen: to(W - 26, 196, glassTop), keyboard: to(kx, ky - 3.6 * U, keyTop), processor: to(322, 276, 12), graphics: to(420, 274, 12), memory: to(518, 274, 12), antenna: to(528, 53, 9), corners: [[0, D], [W, 0], [0, 0], [W, D]].map(([x, yy]) => to(x, yy, 0)) } };
}
