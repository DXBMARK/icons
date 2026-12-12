// Minimal static file server for tests and local previews. No dependencies, so nothing to pin or audit.
// node scripts/serve.mjs <dir> <port> [basePath]   e.g. node scripts/serve.mjs site 4301 /icons/
// Serves files inside <dir> only, on 127.0.0.1 only.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const [dir = 'site', port = '4301', base = '/'] = process.argv.slice(2);
const ROOT = path.resolve(dir);
const BASE = base.endsWith('/') ? base : base + '/';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};
const send = (res, code, body) => {
  if (!res.headersSent) res.writeHead(code);
  res.end(body);
};

http
  .createServer((req, res) => {
    let url;
    try {
      url = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch {
      return send(res, 400, 'Bad request');
    }
    if (url === BASE.slice(0, -1)) {
      res.writeHead(301, { Location: BASE });
      return res.end();
    }
    if (!url.startsWith(BASE)) return send(res, 404, 'Not found');
    let file = path.join(ROOT, url.slice(BASE.length));
    const rel = path.relative(ROOT, file);
    if (rel.startsWith('..') || path.isAbsolute(rel)) return send(res, 403, 'Forbidden');
    try {
      if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.statSync(file).isFile()) return send(res, 404, 'Not found');
    } catch {
      return send(res, 404, 'Not found');
    }
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    // Compress text the way GitHub Pages does, so local Lighthouse runs measure the bytes visitors receive.
    const gzip =
      process.env.SERVE_GZIP !== '0' &&
      /^(text\/|application\/(json|xml)|image\/svg)/.test(type) &&
      /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const stream = fs.createReadStream(file);
    stream.on('error', () => send(res, 500, 'Server error'));
    stream.once('open', () => {
      res.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': 'no-store',
        Vary: 'Accept-Encoding',
        ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
      });
      if (gzip) stream.pipe(zlib.createGzip()).pipe(res);
      else stream.pipe(res);
    });
  })
  .listen(Number(port), '127.0.0.1', () => console.log(`serving ${ROOT} at http://127.0.0.1:${port}${BASE}`));
