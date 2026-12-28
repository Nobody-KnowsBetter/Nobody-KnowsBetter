import { optimize } from 'svgo';
// Only shortens numbers and paths. Nothing that could disturb ids, styles or timing.
export const squeeze = s => optimize(s, { multipass: false, js2svg: { indent: 0, pretty: false }, plugins: [{ name: 'convertPathData', params: { floatPrecision: 1, transformPrecision: 5, applyTransforms: false, makeArcs: false, forceAbsolutePath: false, removeUseless: false } }] }).data.replace(/>\s+</g, '><');
