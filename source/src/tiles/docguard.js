// 4. Processor. The change in the code is a signal, the board carries it to every sentence it breaks.
import { tile, WIDE, PHONE } from '../tile.js';
import { n, rrect, str } from '../draw.js';

const MASK = '#0b4a35', POUR = '#0f5a41', DEEP = '#083827', GOLD = '#e0b354', SILK = '#f3f7f1', DIM = '#a9cdbd', RED = '#ff5340', GO = '#38f0a0', BODY = '#14171a', T = 12;
const SEG = { a: 'M3 0h12l-2.6 3h-6.8z', b: 'M16 1.2v13l-3-2.4V4z', c: 'M16 16v13l-3-2.8v-7.8z', d: 'M3 30.2h12l-2.6-3h-6.8z', e: 'M2 16v13l3-2.8v-7.8z', f: 'M2 1.2v13l3-2.4V4z', g: 'M3.6 15.1l2-1.6h6.8l2 1.6-2 1.6H5.6z' };
const LIT = { 0: 'abcdef', 3: 'abcdg', 9: 'abcdfg' };

export function docguard(phone) {
  const t = tile({ w: phone ? 340 : WIDE, h: phone ? PHONE : undefined, side: phone ? 'phone' : 'right', seconds: T, start: .4, alt: 'DocGuard, shown as a circuit board. A timeout setting changes from 30 to 90. The signal runs along gold traces: one sentence is caught by a rule, a reworded one is caught by a small language model, and an unrelated one is left alone.' }), { clock, type, w, h } = t;
  const silk = (x, y, size, s, o = {}) => type.at(x, y, size, o.font || 'geist', o.font ? null : { wght: o.wght || 500 }, s, { anchor: o.anchor, attrs: `fill="${o.fill || SILK}"${o.attrs ? ' ' + o.attrs : ''}` });
  const hole = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}"/><circle cx="${x}" cy="${y}" r="${n(r * .52)}" fill="#0a0f0d"/>`, via = pts => `<path stroke="${GOLD}" stroke-width="5" stroke-linecap="round" d="${pts.map(p => `M${n(p[0])} ${n(p[1])}h0`).join('')}"/><path stroke="${DEEP}" stroke-width="2" stroke-linecap="round" d="${pts.map(p => `M${n(p[0])} ${n(p[1])}h0`).join('')}"/>`;

  // The board: rounded corners, a notch, and gold fingers along the bottom edge.
  const foot = h - 17, key = w * .69, board = `M10 0H${n(w - 10)}Q${n(w)} 0 ${n(w)} 10V${foot - 10}Q${n(w)} ${foot} ${n(w - 10)} ${foot}H${n(w - 22)}V${h}H${n(key + 8)}V${foot + 4}Q${n(key + 8)} ${foot - 4} ${n(key)} ${foot - 4}T${n(key - 8)} ${foot + 4}V${h}H22V${foot}H10Q0 ${foot} 0 ${foot - 10}V10Q0 0 10 0Z`;
  const fingers = []; for (let x = 28; x < w - 30; x += 11.5) if (Math.abs(x + 3.5 - key) > 14) fingers.push(`M${n(x)} ${foot + 2}h7v14h-7z`);
  t.defs(`<clipPath id="pcb"><path d="${board}"/></clipPath><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#f3d38a"/><stop offset="1" stop-color="#c08e2e"/></linearGradient><linearGradient id="lid" x2="1" y2="1"><stop stop-color="#2b3035"/><stop offset=".5" stop-color="#171b1f"/><stop offset="1" stop-color="#101316"/></linearGradient>`);
  t.add(`<path fill="${MASK}" d="${board}"/><g clip-path="url(#pcb)">`);

  // Places. The setting is on the left, the three sentences on the right.
  const S = phone ? { set: [18, 88], chip: [212, 100], say: [[18, 206], [18, 256], [18, 306]], sw: 304, sh: 40, one: true } : { set: [22, 104], chip: [182, 196], say: [[303, 92], [303, 178], [303, 264]], sw: 198, sh: 62 };
  const chip = phone ? 74 : 82, [cx, cy] = S.chip, [sx, sy] = S.set, sw = phone ? 156 : 128, sh = phone ? 86 : 92;
  const R = S.say.map(([x, y]) => [x, y + S.sh / 2]), rule = phone ? null : [232, 123];
  // Traces. Straight, then 45 degrees, then straight.
  const wires = phone ? {
    one: `M44 ${sy + sh}V${S.say[0][1]}`, feed: `M${sx + sw} ${cy + 30}H${cx}`, two: `M${cx + 20} ${cy + chip}V${S.say[0][1] - 14}L${cx + 34} ${S.say[0][1] - 4}V${S.say[1][1]}`, three: `M${cx + 52} ${cy + chip}V${S.say[0][1] - 18}L${cx + 66} ${S.say[0][1] - 6}V${S.say[2][1]}`,
  } : {
    one: `M${sx + sw} ${R[0][1]}H${R[0][0]}`, feed: `M${sx + 92} ${sy + sh}V${cy + 22}L${sx + 112} ${cy + 42}H${cx}`, two: `M${cx + chip} ${R[1][1]}H${R[1][0]}`, three: `M${cx + chip} ${cy + 60}H${cx + chip + 12}L${n(cx + chip + 12 + (R[2][1] - cy - 60))} ${n(R[2][1])}H${R[2][0]}`,
  };
  const extra = phone ? '' : `M${sx + 104} ${sy + sh}V${cy + 14}L${sx + 116} ${cy + 26}H${cx}M${sx + 80} ${sy + sh}V${cy + 30}L${sx + 108} ${cy + 58}H${cx}M${cx + chip} ${cy + 12}H${cx + chip + 10}L${cx + chip + 24} ${cy - 2}V${R[0][1] + 14}M${cx + 24} ${cy}V${cy - 20}L${cx + 10} ${cy - 34}V${R[0][1] + 6}M${cx + 40} ${cy + chip}V${cy + chip + 16}L${cx + 58} ${cy + chip + 34}H${w}M${cx + 26} ${cy + chip}V${cy + chip + 22}L${cx + 46} ${cy + chip + 42}H${w}M${cx + 12} ${cy + chip}V${h}M${cx} ${cy + 70}H${sx + 60}L${sx + 30} ${cy + 100}V${h}M${cx} ${cy + 58}H${sx + 84}`;
  t.add(`<path fill="none" stroke="${POUR}" stroke-width="1.6" d="${Array.from({ length: phone ? 9 : 13 }, (_, i) => `M${-40 + i * 52} ${h}V${n(h * .72 - (i % 4) * 22)}l24-24V-4`).join('')}"/><path fill="none" stroke="${POUR}" stroke-width="3" d="${extra}"/>`);
  t.add(`<path fill="${MASK}" d="M22 ${foot}H${n(w - 22)}v17H22z"/><path fill="url(#gold)" d="${fingers.join('')}"/>`);
  const order = ['one', 'feed', 'two', 'three']; t.add(order.map(k => `<path fill="none" stroke="${DEEP}" stroke-width="7" d="${wires[k]}"/><path fill="none" stroke="${GOLD}" stroke-width="3" d="${wires[k]}"/>`).join(''));
  t.add(via(phone ? [[150, 196], [306, 92], [200, 88], [318, 196]] : [[298, 236], [170, 88], [150, 300], [60, 232], [40, 252], [296, 330], [420, 344], [204, 316]]));

  // The setting, as a display module: 30 becomes 90.
  const flip = 1.6, digit = (x, y, from, to, id) => `<g transform="translate(${x} ${y})">${Object.entries(SEG).map(([s, d]) => { const a = LIT[from].includes(s), b = LIT[to].includes(s); if (a !== b) clock.set(`.${id}${s}`, 'fill', a ? RED : '#3a1512', [[flip, b ? RED : '#3a1512'], [11.6, a ? RED : '#3a1512']]); return `<path class="${id}${s}" fill="${a ? RED : '#3a1512'}" d="${d}"/>`; }).join('')}</g>`;
  t.add(`<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="3" fill="none" stroke="${SILK}" stroke-width="1.3"/>${silk(sx + 9, sy + 17, phone ? 11 : 11, 'src/config.py', { fill: DIM })}${silk(sx + 9, sy + 34, phone ? 13 : 12, 'TIMEOUT_SECONDS')}<g class="shake"><rect x="${sx + 9}" y="${sy + 43}" width="54" height="40" rx="2" fill="#120807"/>${digit(sx + 16, sy + 48, 3, 9, 'd')}${digit(sx + 38, sy + 48, 0, 0, 'e')}</g>`);
  clock.move('.shake', v => `transform:translateY(${n(v)}px)`, 0, [[flip, -3, 'key'], [flip + .12, 0, 'lift']]);

  // The processor: a small language model that reads for meaning.
  const pins = []; for (let i = 0; i < 10; i++) { const p = 6 + i * (chip - 12) / 9; pins.push(`M${n(cx + p)} ${cy - 5}v${chip + 10}`, `M${cx - 5} ${n(cy + p)}h${chip + 10}`); }
  t.defs(`<radialGradient id="hot"><stop offset=".38" stop-color="${GO}" stop-opacity=".75"/><stop offset="1" stop-color="${GO}" stop-opacity="0"/></radialGradient>`);
  t.add(`<circle class="hot" cx="${cx + chip / 2}" cy="${cy + chip / 2}" r="${n(chip * 1.05)}" fill="url(#hot)" opacity="0"/><path stroke-width="3.6" stroke="${GOLD}" d="${pins.join('')}"/><rect x="${cx}" y="${cy}" width="${chip}" height="${chip}" rx="3" fill="url(#lid)"/><circle cx="${cx + 9}" cy="${cy + 9}" r="2.4" fill="#05070a"/>${['QWEN 2.5', 'CODER', '3B'].map((s, i) => type.at(cx + chip / 2, cy + chip / 2 - 8 + i * 15, 11.5, 'b612b', null, s, { anchor: 'middle', attrs: 'fill="#c9d3dc" class="etch"' })).join('')}`);
  clock.set('.etch', 'fill', '#c9d3dc', [[2.25, GO, .1], [3.7, '#c9d3dc', .4]]);
  if (rule) t.add(`<path stroke="${GOLD}" stroke-width="4" d="M${rule[0] - 11} ${rule[1]}h22"/><rect x="${rule[0] - 7}" y="${rule[1] - 6.5}" width="14" height="13" rx="1" fill="${BODY}"/>${silk(rule[0], rule[1] - 12, 11, 'rule', { anchor: 'middle' })}`);

  // Pulses travel the traces. The reworded sentence takes longer, because the model has to read it.
  const run = (k, from, dur, c) => { t.add(`<path class="p${k}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="14 200" stroke-dashoffset="15" d="${wires[k]}"/>`); clock.raw(`.p${k}`, `0%,${clock.pct(from)}{stroke-dashoffset:15}${clock.pct(from + dur)},to{stroke-dashoffset:-101}`, `${T}s ease-in-out infinite`); };
  run('one', 1.75, .5, '#fff3cf'); run('feed', 1.75, .5, '#fff3cf'); run('two', 3.3, .45, '#fff3cf'); run('three', 3.3, .55, '#fff3cf');
  clock.set('.hot', 'opacity', 0, [[2.25, 1, .12], [2.6, .45, .2], [2.85, 1, .15], [3.3, 0, .5]]);

  // The sentences, printed on the board. Each has a light: red for wrong, green for right.
  const text = phone ? [['The request timeout is ', '30', ' seconds.'], ['Requests give up after ', '30', ' seconds.'], ['A failed call is tried 3 more times.']] : [['The request timeout', 'is ', '30', ' seconds.'], ['Requests give up', 'after ', '30', ' seconds.'], ['A failed call is', 'tried 3 more times.']];
  const hit = [2.25, 3.75, 3.85], fix = [6.2, 6.7], fs = phone ? 12.4 : 14, adv = .6 * fs;
  S.say.forEach(([x, y], i) => {
    const parts = text[i], tx = x + (phone ? 11 : 14), by = phone ? y + 25 : y + 27, lines = [];
    const chars = (s, X, Y, a) => silk(X, Y, fs, s, { attrs: a });
    if (i < 2) { const last = phone ? parts : parts.slice(1), yy = phone ? by : by + 21, x1 = tx + last[0].length * adv, x2 = x1 + 2 * adv; if (!phone) lines.push(chars(parts[0], tx, by)); lines.push(chars(last[0], tx, yy), chars(last[2], x2, yy)); lines.push(`<rect class="m${i}" opacity="0" x="${n(x1 - 2.5)}" y="${n(yy - 13.5)}" width="${n(2 * adv + 5)}" height="18" rx="2" fill="${RED}"/>`, chars('30', x1, yy, `class="o${i}"`), chars('90', x1, yy, `class="w${i}" opacity="0"`)); clock.set(`.m${i}`, 'opacity', 0, [[hit[i], 1], [fix[i], 0, .1], [11.5, 0]]).set(`.o${i}`, 'opacity', 1, [[fix[i], 0], [11.6, 1]]).set(`.w${i}`, 'opacity', 0, [[fix[i], 1], [11.6, 0]]); }
    else lines.push(...parts.map((s, k) => chars(s, tx, by + k * 21)));
    const lx = x + S.sw - 13, ly = y + 12; t.add(`<rect x="${x}" y="${y}" width="${S.sw}" height="${S.sh}" rx="3" fill="${MASK}" stroke="${SILK}" stroke-width="1.3"/>${lines.join('')}<circle class="h${i}" cx="${lx}" cy="${ly}" r="11" fill="${RED}" opacity="0"/><circle class="l${i}" cx="${lx}" cy="${ly}" r="4.2" fill="#f4f1e6"/>`);
    clock.set(`.l${i}`, 'fill', '#f4f1e6', i < 2 ? [[hit[i], RED], [fix[i], GO], [11.5, '#f4f1e6', .1]] : [[hit[i], GO], [11.5, '#f4f1e6', .1]]).set(`.h${i}`, 'opacity', 0, [[hit[i], .42], [11.5, 0, .1]]).set(`.h${i}`, 'fill', RED, i < 2 ? [[fix[i], GO], [11.55, RED]] : [[.01, GO]]);
  });
  // Without motion: the moment both sentences are caught.
  t.css(`@media (prefers-reduced-motion:reduce){.m0,.m1{opacity:1}.l0,.l1{fill:${RED}}.l2{fill:${GO}}.h0,.h1{opacity:.42}.h2{opacity:.42;fill:${GO}}${Object.keys(SEG).map(s => `.d${s}{fill:${LIT[9].includes(s) ? RED : '#3a1512'}}`).join('')}}`);
  t.add(`${hole(w - 14, 14)}${phone ? '' : hole(14, foot - 14)}</g>`);
  t.label({ no: 4, name: 'DocGuard', line: phone ? 'Finds the docs your change made wrong' : 'Finds the sentences your change made wrong', disc: '#19c37d', num: '#04160e', ink: '#ffffff', soft: '#c5e2d6', x: phone ? 18 : 22, y: 18 });
  return t.svg();
}
