// Minimal static server for dist/, used by screenshots and e2e. Maps /zh/ /en/ /fr/ /es/ to their index files.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
const root = new URL('../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain' };
export function serve(port = 4183) {
  const srv = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = join(root, p);
    try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); } catch { f = join(root, p.split('/')[1] || '', 'index.html'); }
    try { const b = await readFile(f); res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); res.end(b); }
    catch { try { res.writeHead(200, { 'content-type': types['.html'] }); res.end(await readFile(join(root, 'index.html'))); } catch { res.writeHead(404); res.end('not found'); } }
  });
  return new Promise((r) => srv.listen(port, () => r(srv)));
}
if (import.meta.url === `file://${process.argv[1]}`) serve(Number(process.argv[2]) || 4183).then(() => console.log('serving dist'));
