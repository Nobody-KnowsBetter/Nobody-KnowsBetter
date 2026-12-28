// 3. Keyboard. Eight keys spell the name, and every press prints one line of the review.
import { tile, SLIM } from '../tile.js';
import { n } from '../draw.js';

const ORANGE = '#ff5a1f', SHADE = '#cf3f0c', INK = '#1a0a03', PAPER = '#fffdf7', THERMAL = '#23201f', T = 10.6;
// Rows of the review: height, then what is printed. Taken from CodeSage's own sample.
const ROWS = [
  [24, [['codesage review', 0, 1.12]]],
  [19, [['auth.py', 0], ['gemma3', 'end']]],
  [12, 'rule'],
  [18.5, [['12', 0], ['JWT secret is hardcoded', 29]]],
  [18.5, [['34', 0], ['user_id is used before', 29]]],
  [18.5, [['the None check', 29]]],
  [12, 'rule'],
  [36, [['score', 0], ['5/10', 'end', 2.35]]],
];

export function codesage(phone) {
  const t = tile({ w: SLIM, side: phone ? 'phone' : 'left', seconds: T, start: 5, alt: 'CodeSage, shown as a keyboard that prints. Eight keys spell its name, and each press prints a line of a code review: a hardcoded secret on line 12, a variable used before its check on line 34, score 5 out of 10.' }), { clock, type, w, h } = t;
  const slot = 252, px = 27, pw = w - 54, pad = 15, total = ROWS.reduce((s, r) => s + r[0], 0) + 12;
  t.defs(`<clipPath id="cap"><rect width="${w}" height="${h}" rx="34"/></clipPath><linearGradient id="curl" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#6b4a3a" stop-opacity="0"/><stop offset="1" stop-color="#6b3a22" stop-opacity=".42"/></linearGradient><linearGradient id="key" x2="0" y2="1"><stop stop-color="#3b3533"/><stop offset="1" stop-color="#292423"/></linearGradient>`);
  t.add(`<g clip-path="url(#cap)"><rect width="${w}" height="${slot + 1}" fill="${ORANGE}"/>`);

  // The paper: torn along the top, printed before it leaves the slot.
  const teeth = 15, tw = pw / teeth, torn = `M${px} ${slot + 5}${Array.from({ length: teeth }, () => `l${n(tw / 2)} -5l${n(tw / 2)} 5`).join('')}V${n(slot + total + 14)}${Array.from({ length: teeth }, () => `l${n(-tw / 2)} -5l${n(-tw / 2)} 5`).join('')}Z`;
  let y = slot + 12; const feed = [], print = ROWS.map(([hgt, row]) => { feed.push(hgt); y += hgt; if (row === 'rule') return `<path stroke="${THERMAL}" stroke-width="1.2" stroke-dasharray="5 4" d="M${px + pad} ${y - 6}H${n(px + pw - pad)}"/>`; return row.map(([s, at, k = 1]) => type.at(at === 'end' ? px + pw - pad : px + pad + at, y - (k > 2 ? 7 : 5), 14.6 * k, 'tech', null, s, { anchor: at === 'end' ? 'end' : 'start', attrs: `fill="${THERMAL}"` })).join(''); }).join('');
  t.add(`<g class="fly"><g class="feed"><path fill="${SHADE}" d="${torn}" transform="translate(7 6)"/><path fill="${PAPER}" d="${torn}"/>${print}</g></g><rect x="${px}" y="${slot - 62}" width="${n(pw)}" height="62" fill="url(#curl)" class="curl"/>`);

  // Keys. A press goes down fast, the paper jumps a line, the key comes back up.
  const start = .5, pace = .36, word = 'CODESAGE', kx = 14, gap = 7, kw = (w - kx * 2 - gap * 3) / 4, kh = 45; let up = 0; const moves = [];
  t.add(`<path fill="#120a07" d="M0 ${slot}H${w}V${h}H0Z"/><path fill="#3a2a22" d="M0 ${slot}H${w}v2H0Z"/>`);
  [...word].forEach((ch, i) => {
    const x = kx + (i % 4) * (kw + gap), ky = slot + 12 + Math.floor(i / 4) * (kh + gap), at = start + i * pace; up += feed[i] + (i === 0 ? 12 : 0); moves.push([at + .06, -up, 'lift']);
    t.add(`<g><rect x="${n(x)}" y="${n(ky + 3)}" width="${n(kw)}" height="${kh}" rx="8" fill="#000"/><rect x="${n(x)}" y="${n(ky)}" width="${n(kw)}" height="${kh}" rx="8" fill="#1b1716"/><g class="k${i}"><rect x="${n(x + 4)}" y="${n(ky + 1.5)}" width="${n(kw - 8)}" height="${kh - 9}" rx="6" fill="url(#key)" class="t${i}"/>${type.at(x + 12, ky + 25, 21, 'host', { wght: 600 }, ch, { attrs: `fill="#fff6ef" class="c${i}"` })}</g></g>`);
    clock.y(`.k${i}`, 0, [[at, 3.2, 'key'], [at + .13, 0, 'key']]).set(`.t${i}`, 'fill', 'url(#key)', [[at, ORANGE], [at + .16, ORANGE], [9.2, 'url(#key)']]).set(`.c${i}`, 'fill', '#fff6ef', [[at, INK, .02], [9.2, '#fff6ef', .2]]);
  });
  clock.move('.feed', v => `transform:translateY(${n(v, 2)}px)`, 0, [...moves, [10, 0, 'cut']]);
  // Finished: someone pulls the page out.
  clock.move('.fly', v => `transform:translateY(${n(-v * 420)}px) rotate(${n(v * -9, 2)}deg)`, 0, [[9.1, -.03, 'lift'], [9.32, 1, 'soft'], [10, 0, 'cut']]).set('.fly', 'opacity', 1, [[9.95, 0], [10.05, 1]]).set('.curl', 'opacity', 0, [[start + .1, 1, .1], [9.34, 0, .05]]);
  t.css(`.fly{transform-origin:${n(w / 2)}px ${slot}px}.curl{opacity:0}@media (prefers-reduced-motion:reduce){.feed{transform:translateY(${-up}px)}.curl{opacity:1}}`);
  t.label({ no: 3, name: 'CodeSage', line: 'Reviews code on your own laptop', disc: INK, num: ORANGE, ink: INK, soft: '#431705', x: 20, y: 20 });
  t.add('</g>');
  return t.svg();
}
