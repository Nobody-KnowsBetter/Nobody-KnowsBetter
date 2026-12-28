// 6. Memory. The bytes the server was holding when one of them, a zero, broke it.
import { tile, SLIM } from '../tile.js';
import { n } from '../draw.js';

const RED = '#e4212b', LIME = '#c8e04a', DARK = '#171d00', T = 11, COLS = 16, ROWS = 16, CW = 17.6, CH = 15.6;
// Real text from the bug report: the SQL that leaked, the request that caused it, and the fix.
const MEMORY = 'Failed query: select count(*) from "Template" where "author" = $1\ninvalid byte sequence for encoding "UTF8": 0x00GET /templates?author=a\0b defaultWhereClause: reject a string filter value containing NUL with InvalidQueryParameterError. pathIdentifierCondition: answer 400 INVALID_IDENTIFIER';
const FIVE = ['####', '#...', '#...', '#...', '####', '...#', '...#', '...#', '...#', '...#', '####'], FOUR = ['#..#', '#..#', '#..#', '#..#', '#..#', '####', '...#', '...#', '...#', '...#', '...#'], ZERO = ['####', '#..#', '#..#', '#..#', '#..#', '#..#', '#..#', '#..#', '#..#', '#..#', '####'];

export function accord(phone) {
  const t = tile({ w: SLIM, side: phone ? 'phone' : 'right', seconds: T, start: 3.3, alt: 'Accord Project, shown as a memory dump. A cursor reads the bytes, reaches a 00, and the bytes light up as error 500 on red. With the fix the same bytes read 400 on green.' }), { clock, type, w, h } = t;
  const gx = (w - COLS * CW) / 2, gy = h - 17 - ROWS * CH, bytes = [...MEMORY].slice(0, COLS * ROWS).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')), nul = MEMORY.indexOf('\0'), nr = Math.floor(nul / COLS), nc = nul % COLS;
  const cells = first => { const s = new Set(); [first, ZERO, ZERO].forEach((g, d) => g.forEach((row, r) => [...row].forEach((c, k) => { if (c === '#') s.add((r + 3) * COLS + d * 6 + k); }))); return s; };
  const word = (i, axes, attrs) => type.at(gx + (i % COLS + .5) * CW, gy + Math.floor(i / COLS) * CH + 11.6, 11.4, 'geist', axes, bytes[i], { anchor: 'middle', attrs });
  const block = list => list.map(i => `M${n(gx + (i % COLS) * CW)} ${n(gy + Math.floor(i / COLS) * CH)}h${CW}v${CH}h${-CW}z`).join('');
  const shape = `M6 0H${n(w / 2 - 12)}a12 12 0 0 0 24 0H${n(w - 6)}Q${w} 0 ${w} 6V${h - 6}Q${w} ${h} ${n(w - 6)} ${h}H6Q0 ${h} 0 ${h - 6}V6Q0 0 6 0Z`;
  const [ox, oy] = [gx + (nc + .5) * CW, gy + (nr + .5) * CH], reach = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 4;
  t.defs(`<clipPath id="chip"><path d="${shape}"/></clipPath><clipPath id="wipe"><circle class="grow" cx="${n(ox)}" cy="${n(oy)}" r="${n(reach)}"/></clipPath>`);
  t.css(`.grow{transform-origin:${n(ox)}px ${n(oy)}px;transform:scale(0)}.sql{opacity:.46}@media (prefers-reduced-motion:reduce){.scan{display:none}.ring,.zero0{opacity:1!important}}`);

  const five = cells(FIVE), four = cells(FOUR), all = bytes.map((_, i) => i).filter(i => i !== nul);
  const label = (disc, num, ink, soft) => t.label({ no: 6, name: 'Accord Project', line: ['One zero byte made it answer 500.', 'My fix, in review, answers 400.'], disc, num, ink, soft, x: 18, y: 16 });

  t.add(`<g clip-path="url(#chip)"><rect width="${w}" height="${h}" fill="${RED}"/><g class="sql" fill="#fff">${bytes.map((_, i) => i).map(i => word(i, { wght: 480 }, '')).join('')}</g>`);
  // The cursor reads left to right, row by row, and stops at the zero.
  const start = .4, row = .19, path = []; for (let r = 0; r <= nr; r++) { const last = r === nr ? nc : COLS - 1; path.push(`${clock.pct(start + r * row)}{transform:translate(0,${n(r * CH)}px);animation-timing-function:steps(${last})}`, `${clock.pct(start + r * row + row * .97 * last / (COLS - 1))}{transform:translate(${n(last * CW)}px,${n(r * CH)}px);animation-timing-function:step-end}`); }
  const found = start + nr * row + row * nc / COLS + .08; clock.raw('.scan', path.join('') + `to{transform:translate(${n(nc * CW)}px,${n(nr * CH)}px)}`, `${T}s infinite`).set('.scan', 'opacity', 0, [[start, 1], [found, 0]]).set('.zero0', 'opacity', 0, [[found, 1], [10.95, 0]]);
  t.add(`<rect class="scan" opacity="0" x="${n(gx)}" y="${n(gy)}" width="${CW}" height="${CH}" fill="#fff" fill-opacity=".85"/>`);
  // Error 500 spreads outwards from the zero.
  const rings = new Map(); for (const i of five) { if (i === nul) continue; const d = Math.round(Math.hypot((i % COLS - nc) * CW, (Math.floor(i / COLS) - nr) * CH) / 24); if (!rings.has(d)) rings.set(d, []); rings.get(d).push(i); }
  [...rings].sort((a, b) => a[0] - b[0]).forEach(([d, list]) => { t.add(`<g class="ring o${d}" opacity="0"><path fill="#fff" d="${block(list)}"/><g fill="${RED}">${list.map(i => word(i, { wght: 700 }, '')).join('')}</g></g>`); clock.set(`.o${d}`, 'opacity', 0, [[found + .3 + d * .055, 1], [10.95, 0]]); });
  const zero = c => `<path fill="${c}" d="M${n(ox - CW / 2 - 3)} ${n(oy - CH / 2 - 3)}h${CW + 6}v${CH + 6}h${-CW - 6}z"/>${type.at(ox, oy + 4.6, 13.4, 'geist', { wght: 800 }, '00', { anchor: 'middle', attrs: `fill="${c === DARK ? LIME : '#fff'}"` })}`;
  t.add(`<g class="zero0" opacity="0"><g class="zero">${zero('#1b0103')}</g></g>`); clock.move('.zero', v => `transform:scale(${n(v, 3)})`, .6, [[found, 1.4, 'lift'], [found + .5, 1, 'lift'], [10.95, .6, 'cut']]); t.css(`.zero{transform-origin:${n(ox)}px ${n(oy)}px}`);
  label('#ffffff', RED, '#ffffff', '#ffe1e2');

  // The fix spreads from the same byte: the server now answers 400.
  t.add(`<g clip-path="url(#wipe)"><rect width="${w}" height="${h}" fill="${LIME}"/><g fill="${DARK}"><g class="sql">${all.filter(i => !four.has(i)).map(i => word(i, { wght: 480 }, '')).join('')}</g><path d="${block([...four])}"/></g><g fill="${LIME}">${[...four].filter(i => i !== nul).map(i => word(i, { wght: 700 }, '')).join('')}</g>${zero(DARK)}`);
  label(DARK, LIME, DARK, '#323b06');
  t.add('</g></g>');
  clock.move('.grow', v => `transform:scale(${n(Math.max(0, v), 3)})`, 0, [[5.7, 1.02, 'soft'], [10.45, 0, .4]]);
  return t.svg();
}
