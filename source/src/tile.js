// The frame every close-up shares: size, gutters, and the numbered label.
import { Type } from './type.js';
import { Clock } from './motion.js';
export const WIDE = 518.5, SLIM = 315.5, FULL = 846, TALL = 368, GAP = 12;
// Phone tiles that are not SLIM are drawn 340 wide, in the same proportions.
export const PHONE = +((TALL + GAP) / SLIM * 340 - GAP).toFixed(1);

// side: which edge touches the middle of the row. 'phone' and 'full' have no side gutter.
export function tile({ w, h = TALL, side, seconds, start = 0, alt }) {
  const type = new Type(), clock = new Clock(seconds, start), parts = { defs: [], css: [], body: [] };
  const box = side === 'left' ? [0, 0, w + GAP / 2, h + GAP] : side === 'right' ? [-GAP / 2, 0, w + GAP / 2, h + GAP] : [0, 0, w, h + GAP];
  // On a tablet two phone tiles share a row. These views of the same file add the gap between them.
  const gap = +(w * .018).toFixed(2), pair = side === 'phone' ? `<view id="l" viewBox="0 0 ${+(w + gap).toFixed(2)} ${h + GAP}"/><view id="r" viewBox="${-gap} 0 ${+(w + gap).toFixed(2)} ${h + GAP}"/>` : '';
  return {
    w, h, type, clock, T: seconds,
    defs: s => { parts.defs.push(s); return ''; }, css: s => { parts.css.push(s); return ''; }, add: s => { parts.body.push(s); return ''; },
    // The number matches the balloon on the machine.
    label({ no, name, line, disc, num, ink, soft, x = 20, y = 20 }) {
      const c = 13.5; parts.body.push(`<g class="label"><circle cx="${x + c}" cy="${y + c}" r="${c}" fill="${disc}"/>${type.at(x + c, y + c + 5.6, 16, 'host', { wght: 700 }, String(no), { anchor: 'middle', attrs: `fill="${num}"` })}${type.at(x + 37, y + 21, 22, 'host', { wght: 650 }, name, { attrs: `fill="${ink}"` })}${[line].flat().map((l, i) => type.at(x, y + 49 + i * 19, 14.5, 'host', { wght: 470 }, l, { attrs: `fill="${soft}"` })).join('')}</g>`);
    },
    svg() { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(v => +v.toFixed(2)).join(' ')}" role="img" aria-label="${alt}"><style>${parts.css.join('')}${clock.css()}</style><defs>${parts.defs.join('')}${type.defs.join('')}</defs>${parts.body.join('')}${pair}</svg>`; },
  };
}
