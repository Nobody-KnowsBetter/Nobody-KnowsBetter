// npm run build               draws every picture into ../assets and writes ../README.md
// npm run build -- docguard   draws one picture
import { mkdirSync, writeFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { squeeze } from './src/squeeze.js'; import { hero } from './src/hero.js'; import { model } from './src/model.js'; import { readme } from './src/readme.js';

const OUT = fileURLToPath(new URL('..', import.meta.url)), TILES = ['engageiq', 'hauntshell', 'codesage', 'docguard', 'infrabay', 'accord', 'worldquant'];
const pick = process.argv.slice(2), want = name => !pick.length || pick.includes(name), kb = b => `${Math.round(b / 1024)} KB`; let total = 0;
const save = (name, svg) => { const s = squeeze(svg), sent = gzipSync(s).length; total += sent; writeFileSync(`${OUT}assets/${name}.svg`, s); console.log(`${name.padEnd(18)}${kb(s.length).padStart(7)}, ${kb(sent)} compressed`); };

mkdirSync(`${OUT}assets`, { recursive: true });
if (want('machine')) for (const version of ['dark', 'light', 'phone']) save(`machine-${version}`, hero(version));
for (const name of TILES) if (want(name)) { const file = await import(`./src/tiles/${name}.js`); save(name, file[name](false)); save(`${name}-phone`, file[name](true)); }
const solid = model(); writeFileSync(`${OUT}README.md`, readme({ model: solid.text }));
console.log(`README.md with a 3D model of ${solid.triangles} triangles, ${kb(solid.text.length)}. Pictures: ${kb(total)} compressed.`);
