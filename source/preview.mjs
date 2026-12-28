// npm run preview: shows ../README.md in a page laid out like a GitHub profile. Pictures get the same
// security header GitHub sends, so whatever works here works there.
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), port = +process.env.PORT || 4173, types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
http.createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)), file = join(root, path === '/' ? 'source/preview.html' : path);
  try { const body = await readFile(file), type = types[extname(file)] || 'application/octet-stream'; res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store', ...(type === 'image/svg+xml' ? { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}) }); res.end(body); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}  (add ?t=light for the light theme)`));
