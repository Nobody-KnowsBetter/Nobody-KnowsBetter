// The 468-point face that MediaPipe tracks, turned and flattened for drawing.
// Model: canonical_face_model.obj, google-ai-edge/mediapipe, Apache 2.0.
import { readFileSync } from 'node:fs';
const obj = readFileSync(new URL('../data/canonical_face_model.obj', import.meta.url), 'utf8').split('\n');
export const points = obj.filter(l => l.startsWith('v ')).map(l => l.trim().split(/\s+/).slice(1).map(Number));
export const faces = obj.filter(l => l.startsWith('f ')).map(l => l.trim().split(/\s+/).slice(1).map(t => +t.split('/')[0] - 1));
const mid = [0, 1, 2].map(k => (Math.max(...points.map(p => p[k])) + Math.min(...points.map(p => p[k]))) / 2);
export const RING = {
  oval: [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109],
  eyeR: [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], eyeL: [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398],
  lips: [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185], mouth: [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191],
  browR: [46, 53, 52, 65, 55, 107, 66, 105, 63, 70], browL: [276, 283, 282, 295, 285, 336, 296, 334, 293, 300],
};
// Turn left or right (yaw) and nod (pitch) about a point inside the head, with a little perspective.
export function pose(yaw, pitch, { scale, at: [cx, cy], far = 62 }) {
  const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180, back = -5;
  return ([X, Y, Z]) => { const x0 = X - mid[0], y0 = Y - mid[1], z0 = Z - mid[2] - back; const x1 = x0 * Math.cos(y) + z0 * Math.sin(y), z1 = z0 * Math.cos(y) - x0 * Math.sin(y); const y2 = y0 * Math.cos(p) - z1 * Math.sin(p), z2 = z1 * Math.cos(p) + y0 * Math.sin(p); const k = scale * far / (far - z2); return [cx + x1 * k, cy - y2 * k, z2]; };
}
// Every edge once, chained into long strokes so the path stays short.
const seen = new Map(); for (const f of faces) f.forEach((a, i) => { const b = f[(i + 1) % f.length], k = a < b ? a + ',' + b : b + ',' + a; if (!seen.has(k)) seen.set(k, a < b ? [a, b] : [b, a]); });
export const edges = [...seen.values()];
export function strokes(list) {
  const left = new Map(); const add = (a, b) => { if (!left.has(a)) left.set(a, new Set()); left.get(a).add(b); }; list.forEach(([a, b]) => { add(a, b); add(b, a); }); const out = [];
  for (;;) { const odd = [...left].filter(([, s]) => s.size % 2), from = (odd[0] || [...left].find(([, s]) => s.size))?.[0]; if (from === undefined || !left.get(from).size) break; let at = from; const run = [at]; while (left.get(at)?.size) { const dir = run.length > 1 ? [points[at][0] - points[run.at(-2)][0], points[at][1] - points[run.at(-2)][1]] : [1, 0]; const next = [...left.get(at)].sort((p, q) => score(q) - score(p))[0]; function score(v) { const dx = points[v][0] - points[at][0], dy = points[v][1] - points[at][1]; return (dx * dir[0] + dy * dir[1]) / (Math.hypot(dx, dy) * Math.hypot(...dir) || 1); } left.get(at).delete(next); left.get(next).delete(at); at = next; run.push(at); } out.push(run); if (![...left.values()].some(s => s.size)) break; }
  return out;
}
// Whole numbers in tenths of a pixel, relative steps: small, and every pose has the same shape of path.
export function draw(runs, to, close = false) { let out = '', px = 0, py = 0; for (const run of runs) run.forEach((i, k) => { const [x, y] = to(typeof i === 'number' ? points[i] : i).map(v => Math.round(v * 10)); out += (k ? (k === 1 ? 'l' : (x - px < 0 ? '' : ' ')) : out ? 'm' : 'M') + (x - px) + (y - py < 0 ? '' : ' ') + (y - py); px = x; py = y; if (close && k === run.length - 1) { out += 'z'; [px, py] = to(points[run[0]]).map(v => Math.round(v * 10)); } }); return out; }
export function dots(list, to) { let out = '', px = 0, py = 0; for (const i of list) { const [x, y] = to(points[i]).map(v => Math.round(v * 10)); out += (out ? 'm' : 'M') + (x - px) + (y - py < 0 ? '' : ' ') + (y - py) + 'h0'; px = x; py = y; } return out; }
