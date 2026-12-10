// A small static file server for the tests, with HTTP byte ranges (Range: bytes=a-b -> 206), as a real host serves them: the full world
// texture's pages are fetched one by one from their pack files (index.html mtxLoad), and this exercises that path (file:// cannot).
//   node tools/serve-range.js [root] [port]      (default .test, 8765); prints the URL; logs nothing per request
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..', '.test')), PORT = +(process.argv[3] || 8765);
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.json':'application/json', '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.css':'text/css'};
const stats = {full:0, range:0, bytes:0};
http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/__stats'){ s.end(JSON.stringify(stats)); return; }
  const f = path.join(ROOT, path.normalize(u === '/' ? '/index.html' : u)); if (!f.startsWith(ROOT)){ s.writeHead(403); s.end(); return; }
  fs.stat(f, (e, st) => { if (e || !st.isFile()){ s.writeHead(404); s.end(); return; }
    const h = {'Content-Type':TYPES[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges':'bytes'}, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    if (m){ const a = +m[1], b = Math.min(st.size - 1, m[2] ? +m[2] : st.size - 1); if (a > b){ s.writeHead(416); s.end(); return; }
      s.writeHead(206, Object.assign(h, {'Content-Range':`bytes ${a}-${b}/${st.size}`, 'Content-Length':b - a + 1})); stats.range++; stats.bytes += b - a + 1; fs.createReadStream(f, {start:a, end:b}).pipe(s); }
    else { s.writeHead(200, Object.assign(h, {'Content-Length':st.size})); stats.full++; stats.bytes += st.size; fs.createReadStream(f).pipe(s); } }); })
  .listen(PORT, () => console.log(`http://localhost:${PORT}/`));
