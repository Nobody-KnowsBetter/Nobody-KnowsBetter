// A camera without perspective. x runs along the front edge, y towards the hinge, z up.
export function camera({ turn = 28, tilt = 33, scale = 1.2, at = [0, 0] } = {}) {
  const a = turn * Math.PI / 180, e = tilt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), se = Math.sin(e), ce = Math.cos(e);
  const to = (x, y, z = 0) => [at[0] + scale * (x * ca - y * sa), at[1] - scale * ((x * sa + y * ca) * se + z * ce)];
  const matrix = (x, y, z, k) => [scale * ca * k, -scale * sa * se * k, scale * sa * k, scale * ca * se * k].map(v => +v.toFixed(5)).concat(to(x, y, z).map(v => +v.toFixed(1))).join(' ');
  return { to, matrix, up: scale * ce, plane: z => ([x, y]) => to(x, y, z), depth: (x, y) => x * sa + y * ca };
}
