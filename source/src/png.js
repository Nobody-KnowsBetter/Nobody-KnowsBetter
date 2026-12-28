// One-colour PNG writer: 1 bit per dot, everything else see-through.
import { deflateSync } from 'node:zlib';
const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), len = Buffer.alloc(4), sum = Buffer.alloc(4); len.writeUInt32BE(data.length); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
export function bits(w, h, on, [r, g, b]) {
  const head = Buffer.alloc(13), row = Math.ceil(w / 8), raw = Buffer.alloc((row + 1) * h); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 1; head[9] = 3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) raw[y * (row + 1) + 1 + (x >> 3)] |= 128 >> (x & 7);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from([0, 0, 0, r, g, b])), chunk('tRNS', Buffer.from([0, 255])), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
