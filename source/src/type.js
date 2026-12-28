// Letters as reusable shapes. Each glyph is stored once, then placed with <use>,
// so a sentence costs a few bytes per letter and never depends on installed fonts.
import { face, str } from './draw.js';
export class Type {
  constructor(prefix = 'g') { this.p = prefix; this.ids = new Map(); this.defs = []; }
  glyph(key, f, g) {
    const k = key + ':' + g.id; if (this.ids.has(k)) return this.ids.get(k);
    const id = this.p + this.ids.size.toString(36), s = 1000 / f.unitsPerEm, cmds = [];
    for (const { command: c, args: a } of g.path.commands) { const P = i => [a[i] * s, -a[i + 1] * s]; cmds.push(c === 'moveTo' ? ['M', P(0)] : c === 'lineTo' ? ['L', P(0)] : c === 'quadraticCurveTo' ? ['Q', P(0), P(2)] : c === 'bezierCurveTo' ? ['C', P(0), P(2), P(4)] : ['Z']); }
    if (!cmds.length) { this.ids.set(k, null); return null; }
    this.ids.set(k, id); this.defs.push(`<path id="${id}" d="${str(cmds, p => p, 0)}"/>`); return id;
  }
  // Letters along a line in thousandths of the type size. Wrap in at() or a surface matrix to place them.
  run(name, axes, s, { anchor = 'start', track = 0 } = {}) {
    const f = face(name, axes), r = f.layout(s), k = 1000 / f.unitsPerEm, key = name + JSON.stringify(axes || {}); let w = 0;
    r.positions.forEach((p, i) => { w += p.xAdvance * k + (i < r.positions.length - 1 ? track : 0); });
    let pen = anchor === 'middle' ? -w / 2 : anchor === 'end' ? -w : 0, out = '';
    r.glyphs.forEach((g, i) => { const id = this.glyph(key, f, g); if (id) out += `<use href="#${id}"${Math.round(pen) ? ` x="${Math.round(pen)}"` : ''}/>`; pen += r.positions[i].xAdvance * k + track; });
    return { svg: out, width: w / 1000 };
  }
  at(x, y, size, name, axes, s, { attrs = '', ...o } = {}) { const r = this.run(name, axes, s, o), k = +(size / 1000).toFixed(5); return `<g${attrs && ' ' + attrs} transform="matrix(${k} 0 0 ${k} ${+x.toFixed(1)} ${+y.toFixed(1)})">${r.svg}</g>`; }
  // The same, lying on a surface of the machine.
  on(cam, x, y, z, size, name, axes, s, { attrs = '', ...o } = {}) { const r = this.run(name, axes, s, o); return `<g${attrs && ' ' + attrs} transform="matrix(${cam.matrix(x, y, z, size / 1000)})">${r.svg}</g>`; }
}
