// The road tools' loader (tools/road-audit.js, tools/roadfix.js, tools/road-rules-eq.js): world.js, nations.js, a lines.js and the rules files
// in plain Node, and the page's drawing of the movement network (index.html netDraw: the road graph cut into chains, each made natural) taken
// from index.html as it is, so the tools see the roads exactly as the page draws them.
//   const L = require('./road-load.js')({root, lines})   root: the checkout (default this one); lines: a LINES object to use instead of root's
//   L.R: the rules' map helpers {mapOf, MAP_NEW, netOf, worldToCell, cellCenter, nbr, HS, OX, OY, W, H, SQ3, GS}
//   L.draw(G): the page's netDraw(G) for map G (chains with their drawn points and zoom bands, the centre dots by band; L.draw.dpLine the
//   page's thinning of a line far out), L.LINES, L.WORLD, L.html
'use strict';
const fs = require('fs'), path = require('path');
// a top-level function's source in a script (from "function name(" to its closing brace; strings, regexes and comments skipped)
function fnSource(src, name){ const m = new RegExp('^function ' + name + '\\(', 'm').exec(src); if (!m) throw new Error('no function ' + name);
  let i = src.indexOf('{', m.index), d = 0;
  for (; i < src.length; i++){ const c = src[i];
    if (c === '"' || c === "'" || c === '`'){ const q = c; for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\') i++; continue; }
    if (c === '/' && src[i + 1] === '/'){ while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*'){ i = src.indexOf('*/', i + 2) + 1; continue; }
    if (c === '{') d++; else if (c === '}' && --d === 0) return src.slice(m.index, i + 1); }
  throw new Error('unclosed function ' + name); }
module.exports = function load({root = path.join(__dirname, '..'), lines = null} = {}){
  const win = {}; new Function('window', fs.readFileSync(path.join(root, 'world.js'), 'utf8'))(win);
  if (lines) win.LINES = lines; else new Function('window', fs.readFileSync(path.join(root, 'lines.js'), 'utf8'))(win);
  globalThis.window = globalThis; globalThis.WORLD = win.WORLD; globalThis.LINES = win.LINES;
  new Function('window', fs.readFileSync(path.join(root, 'nations.js'), 'utf8'))(globalThis);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), FILES = [...html.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
  const R = new Function("'use strict';\n" + FILES.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n') +
    '\nreturn {mapOf, MAP_NEW, netOf, worldToCell, cellCenter, nbr, HS, OX, OY, W, H, SQ3, GS, IM};')();
  // the page's drawing of the network: netDraw and what it uses, from index.html (S: no game, the sea lanes' cache only)
  const names = ['vnoise', 'meander', 'dpLine', 'roundJoints', 'netDraw'];
  const draw = new Function('R', `'use strict'; const {netOf, worldToCell, HS, OX, OY, SQ3} = R; let NETD = null; const S = null; const LINES = R.LINES;
    ${names.map(n => fnSource(html, n)).join('\n')}
    const f = g => { NETD = null; return netDraw(g); }; f.dpLine = dpLine; return f;`)({...R, LINES:win.LINES});
  return {R, draw, LINES:win.LINES, WORLD:win.WORLD, html, fnSource}; };
module.exports.fnSource = fnSource;
