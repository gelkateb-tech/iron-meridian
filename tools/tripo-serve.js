// A tiny static server for the Tripo renders: / is the repository, /three/ is a three.js r128 package
// (npm i three@0.128.0; its folder in THREE_DIR). Returns {url, close}. Used by tools/tripo-render.js.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg' };
module.exports = function serve(threeDir) {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]);
      const base = u.startsWith('/three/') ? threeDir : ROOT, rel = u.startsWith('/three/') ? u.slice(7) : u.slice(1);
      const f = path.resolve(base, rel);
      if (!f.startsWith(path.resolve(base)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => res({ url: 'http://127.0.0.1:' + srv.address().port, close: () => srv.close() }));
  });
};
