#!/usr/bin/env node
// Builds the two versions of the game from the same source (no dependencies):
//   dist/test/    the test build: every @DEV and @TEST block kept (developer mode, window.__im test hooks), only the marker comments removed
//   dist/public/  the public build: every @DEV and @TEST block removed. This is the one to publish.
// Each holds index.html (the page to publish), play.html (the same page wrapped in a full document, to open locally), the five map/model
// scripts, the rules files (rules/*.js, the ones the page loads) and assets/.
// Markers (see BUILD.md):  JS / CSS  /*@DEV*/ ... /*@ENDDEV*/   /*@TEST*/ ... /*@ENDTEST*/
//                          HTML      <!--@DEV--> ... <!--@ENDDEV-->   <!--@TEST--> ... <!--@ENDTEST-->
// Then it verifies the public build and exits non-zero on any failure.
// Usage: node tools/build.js [--quiet] [--cloudflare]
//   --cloudflare  the build for the Cloudflare Dev Build (Workers static assets, wrangler.jsonc): index.html is a whole document (no host
//                 adds the skeleton there), the world texture packs are cut into one file a page (that host answers a byte range with the
//                 whole file; MTX_SPLIT in index.html), and the limits are that host's: 20,000 files a version, 25 MiB a file (Free plan)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist');
const BASE_SCRIPTS = ['world.js', 'nations.js', 'lines.js', 'coast.js', 'coast-hi.js', 'borders.js', 'borders-hi.js', 'units3d.js', 'fx.js', 'lobby-data.js', 'rank-insignia.js', 'xp.js'];
let SCRIPTS = BASE_SCRIPTS;   // main() adds the rules files the page loads (<script src="rules/x.js">)
const QUIET = process.argv.includes('--quiet'), CF = process.argv.includes('--cloudflare');
const SKIP_ASSETS = new Set(['art-src', 'maptex-src']);   // source art (tools/prep-art.py; maptex-src: the ground swatches of tools/map-tex-test.py): never loaded by the game, so left out of both builds
// Files kept in the repository but left out of both builds (the artifact host holds at most 511 files per version, so FILE_LIMIT below stops a build with more than 500):
//   ula-int-*, ri-u_int   pictures of a unit that left the game (the Interceptor, anti-air job 2)
//   ri-*                  the research pictures one by one: the page draws them from the packed sheets assets/art/ria-*.webp (tools/riatlas.py; the check in main() fails the build when a file is not in the table)
//   rk-NN, rk-NN@2x      the painted rank insignia: rank-insignia.js has ART = false and nothing turns it on (the Dev Build's switch says "not in this build"); the page never asks for them
//   cb-<kind>            the city look's 36 building pictures one by one: the page draws them from the packed sheet cb-atlas.webp (tools/cb-atlas.py)
//   res-<name>, @2x      the old resource icons (electronics iron manpower materials money oil rare-materials): the page's RES_PIC asks only for the .g2 ones, res-storage and res-gold-x.g2
const SKIP_FILES = /^(ula-int-(pic|scene)|ri-.+|rk-\d\d(@2x)?|res-(electronics|iron|manpower|materials|money|oil|rare-materials)(@2x)?|cb-(?!atlas\.)[a-z0-9]+)\.webp$/;
const FILE_LIMIT = CF ? 20000 : 500;   // the most files one build folder may hold (the artifact host refuses more than 511; Cloudflare Workers Free 20,000)
const FILE_MAX = CF ? 25*1048576 : Infinity;   // the largest one file may be (Cloudflare Workers static assets: 25 MiB)
// names that exist only in developer mode or the test hooks: none of them may survive in the public build
const DEV_NAMES = ['DEV', 'DEV_KEY', 'DEV_FILL', 'DEV_SPEEDS', 'DEV_TOG', 'DEVUI', 'devSave', 'devFill', 'devDone', 'devHour', 'devResearchAll', 'devSpawn', 'devSpawnOk',
  'devPanel', 'devPanelHTML', 'devRender', 'devSync', 'devTap', 'devKey', 'devbadge', 'devpanel', 'devsp', 'devpick', 'devb', 'devp', 'iron-meridian-dev', 'sp5', 'sp6', 'sp7',
  '__im', '__xp', 'devFlag', 'im-dev-goldreel', 'im-dev-rkart', 'Victory gold reel', 'Rank insignia, new art', '__glog', '__dbgAll', '__dbgBoxes', 'tagDbg', 'pnDbg', 'labDbg', 'TMDBG', 'PGHOST', 'LAYEV', 'devCfx', 'DEV_CFX', '__BAKE', 'artall', 'PLAY_MS', 'PLAY_N', 'DBGBOX', 'Developer mode', 'Membership (your nation)', 'War Cabinet (Dev Build)', 'devSub', 'devPeople', 'DEV_PEOPLE', 'devPerson', 'devWrite', 'devOffer', 'devAnswer', 'devDiplo', 'devDiploHTML', 'devdp', '@DEV', '@ENDDEV', '@TEST', '@ENDTEST'];
// window.__<name> globals are test / debug switches by convention: the public build may not read or set any of them (this list stays empty
// unless a real game global with that prefix is ever added)
const PUBLIC_GLOBALS_OK = [];

// a marker token: [kind, isEnd, start, end]
const TOKEN = /\/\*@(END)?(DEV|TEST)\*\/|<!--@(END)?(DEV|TEST)-->/g;
function tokens(src){ const out = []; let m; TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(src))) out.push({kind:m[2] || m[4], end:!!(m[1] || m[3]), html:!!m[4], i:m.index, j:m.index + m[0].length, text:m[0]});
  return out; }
const lineOf = (src, i) => src.slice(0, i).split('\n').length;
// pair the markers: every block opens and closes with the same kind and syntax, and blocks never nest
function blocks(src){ const T = tokens(src), B = [];
  for (let k = 0; k < T.length; k += 2){ const a = T[k], b = T[k + 1];
    if (a.end) throw new Error(`line ${lineOf(src, a.i)}: ${a.text} without an opening marker`);
    if (!b) throw new Error(`line ${lineOf(src, a.i)}: ${a.text} is never closed`);
    if (!b.end) throw new Error(`line ${lineOf(src, b.i)}: ${b.text} opens inside the block opened at line ${lineOf(src, a.i)} (blocks may not nest)`);
    if (a.kind !== b.kind || a.html !== b.html) throw new Error(`line ${lineOf(src, b.i)}: ${b.text} closes ${a.text} (line ${lineOf(src, a.i)})`);
    B.push({kind:a.kind, a, b, lines:lineOf(src, b.j) - lineOf(src, a.i) + 1}); }
  return B; }
// widen a cut to whole lines when the marker stands alone on its line (no blank lines left behind)
function lineSpan(src, i, j){ let s = i, e = j;
  while (s > 0 && (src[s - 1] === ' ' || src[s - 1] === '\t')) s--;
  while (e < src.length && (src[e] === ' ' || src[e] === '\t')) e++;
  if ((s === 0 || src[s - 1] === '\n') && (e === src.length || src[e] === '\n')) return [s, Math.min(src.length, e + 1)];
  return [i, j]; }
// keep(kind) true: drop only the two markers; false: drop the whole block
function strip(src, keep){ const B = blocks(src), cuts = [];
  for (const blk of B){
    if (keep(blk.kind)){ cuts.push(lineSpan(src, blk.a.i, blk.a.j), lineSpan(src, blk.b.i, blk.b.j)); }
    else { const [s] = lineSpan(src, blk.a.i, blk.a.j), [, e] = lineSpan(src, blk.b.i, blk.b.j);
      const whole = (s === 0 || src[s - 1] === '\n') && (e === src.length || src[e - 1] === '\n');
      cuts.push(whole ? [s, e] : [blk.a.i, blk.b.j]); } }
  cuts.sort((x, y) => x[0] - y[0]); let out = '', at = 0;
  for (const [s, e] of cuts){ if (s < at) throw new Error('overlapping cuts'); out += src.slice(at, s); at = e; }
  return {html:out + src.slice(at), B}; }
function inlineScripts(html){ const out = [], re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(html))) if (!/\bsrc\s*=/.test(m[1] || '')) out.push({code:m[2], line:lineOf(html, m.index)});
  return out; }
function parseErrors(html){ const errs = [];
  for (const s of inlineScripts(html)){ try { new vm.Script(s.code, {filename:'inline-script-line-' + s.line}); } catch (e) { errs.push(`inline <script> at line ${s.line}: ${e.message}`); } }
  return errs; }
// copy a tree: hard links where the file system allows (no extra disk), copies otherwise
function linkTree(from, to, top = true){ let n = 0, bytes = 0; fs.mkdirSync(to, {recursive:true});
  for (const e of fs.readdirSync(from, {withFileTypes:true})){ const a = path.join(from, e.name), b = path.join(to, e.name);
    if (top && SKIP_ASSETS.has(e.name)) continue;
    if (e.isDirectory()){ const r = linkTree(a, b, false); n += r.n; bytes += r.bytes; continue; }
    if (!e.isFile() || SKIP_FILES.test(e.name)) continue;
    try { fs.linkSync(a, b); } catch (err) { fs.copyFileSync(a, b); }
    n++; bytes += fs.statSync(b).size; }
  return {n, bytes}; }
function writeBuild(name, html, js){ const dir = path.join(DIST, name); fs.rmSync(dir, {recursive:true, force:true}); fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(path.join(dir, 'index.html'), CF ? SKELETON[0] + html + SKELETON[1] : html);   // the page as published (a fragment: the Artifact host adds the document skeleton; Cloudflare serves it as it is, so a whole document there)
  fs.writeFileSync(path.join(dir, 'play.html'), SKELETON[0] + html + SKELETON[1]);   // the same page as a whole document, for opening locally (not for publishing)
  for (const f of SCRIPTS){ const a = path.join(ROOT, f), b = path.join(dir, f); fs.mkdirSync(path.dirname(b), {recursive:true});
    if (js[f] !== undefined){ fs.writeFileSync(b, js[f]); continue; }   // a script with markers: its stripped text
    try { fs.linkSync(a, b); } catch (e) { fs.copyFileSync(a, b); } }
  const as = fs.existsSync(path.join(ROOT, 'assets')) ? linkTree(path.join(ROOT, 'assets'), path.join(dir, 'assets')) : {n:0, bytes:0};
  if (CF) splitMaptex(html, path.join(dir, 'assets', 'maptex'));
  return {dir, assets:as}; }
// the Cloudflare build: each world texture pack (MTX_W in the page: per level its pack files and, per pack, every page's byte length in order)
// becomes a folder of one file a page, named by the page's offset in the pack, and the pack itself is left out
function splitMaptex(html, dir){ const m = /\/\*MTXW\*\/([\s\S]*?)\/\*MTXW\*\//.exec(html); if (!m || !fs.existsSync(dir)) return;
  const W = JSON.parse(m[1]);
  for (const [, packs, idx] of W.L) packs.forEach((f, k) => { const a = path.join(dir, f); if (!fs.existsSync(a)) return; const buf = fs.readFileSync(a), out = path.join(dir, f.replace(/\.webp$/, ''));
    fs.mkdirSync(out, {recursive:true}); let off = 0; const L = idx[k];
    for (let n = 0; n < L.length; n += 3){ fs.writeFileSync(path.join(out, off + '.webp'), buf.subarray(off, off + L[n + 2])); off += L[n + 2]; }
    if (off !== buf.length) throw new Error(`assets/maptex/${f}: the page table covers ${off} bytes, the pack holds ${buf.length}`);
    fs.unlinkSync(a); }); }
// the document skeleton the Artifact host adds at publish time (the same one tools/mkpage.sh adds for the tests)
const SKELETON = ['<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n', '\n</body></html>\n'];
const kb = n => (n/1024).toFixed(1) + ' KB';
const countFiles = d => fs.readdirSync(d, {withFileTypes:true}).reduce((n, e) => n + (e.isDirectory() ? countFiles(path.join(d, e.name)) : 1), 0);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// the unit look atlases that exist (assets/art/ula-*.webp) are described in the page's table (UL_MAN in index.html, from assets/art-src/ul-atlas): the page asks only for those,
// so new pictures need no code change and a missing atlas is never requested (tools/mkpage.sh does the same for the test page)
const ulFiles = src => require('./ul-manifest').inject(src, ROOT);

function main(){
  const src = ulFiles(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
  const src1 = CF ? src.replace('/*MTXSPLIT*/false/*MTXSPLIT*/', '/*MTXSPLIT*/true/*MTXSPLIT*/') : src;
  if (CF && src1 === src) throw new Error('index.html has no /*MTXSPLIT*/false/*MTXSPLIT*/ marker');
  const test = strip(src1, () => true), pub = strip(src1, () => false);
  const fails = [];
  // the rules files: every <script src="rules/x.js"> of the page, in load order; a file in rules/ that the page does not load is an error
  const RULES = [...src.matchAll(/<script\s[^>]*\bsrc\s*=\s*"(rules\/[^"]+\.js)"/g)].map(m => m[1]);
  SCRIPTS = BASE_SCRIPTS.concat(RULES);
  const onDisk = fs.existsSync(path.join(ROOT, 'rules')) ? fs.readdirSync(path.join(ROOT, 'rules')).filter(f => /\.js$/.test(f)).map(f => 'rules/' + f) : [];
  for (const f of onDisk) if (!RULES.includes(f)) fails.push(`${f} is not loaded by index.html (add its <script> tag or remove the file)`);
  for (const f of RULES) if (!pub.html.includes(`<script src="${f}"></script>`)) fails.push(`public build: the <script> tag of ${f} is missing`);
  // the map/model/effects scripts: the ones with markers (units3d.js, fx.js) are stripped the same way, the rest are linked as they are
  const jsT = {}, jsP = {}, jsSrc = {};
  for (const f of SCRIPTS){ const a = path.join(ROOT, f); if (!fs.existsSync(a)) throw new Error('missing ' + f);
    const code = fs.readFileSync(a, 'utf8'); jsSrc[f] = code;
    const isRule = RULES.includes(f);   // rules files are always written out and parse-checked, markers or not
    if (!tokens(code).length && !isRule) continue;
    let t, p; try { t = strip(code, () => true); p = strip(code, () => false); } catch (e) { throw new Error(f + ': ' + e.message); }
    jsT[f] = t.html; jsP[f] = p.html; test.B.push(...t.B.map(b => Object.assign({}, b, {file:f})));
    for (const [nm, c] of [['test', t.html], ['public', p.html]]){ try { new vm.Script(c, {filename:f}); } catch (e) { fails.push(`${nm} build: ${f} does not parse: ${e.message}`); } } }
  const pubFiles = [['index.html', pub.html], ...SCRIPTS.map(f => [f, jsP[f] !== undefined ? jsP[f] : jsSrc[f]])];
  // the test build: no markers left, scripts parse
  if (tokens(test.html).length) fails.push('test build: marker text left');
  for (const e of parseErrors(test.html)) fails.push('test build: ' + e);
  // the public build: no markers, no developer or test names, scripts parse, smaller than the test build
  for (const [f, code] of pubFiles){
    if (tokens(code).length || /@(END)?(DEV|TEST)\b/.test(code)) fails.push(`public build: marker text left in ${f}`);
    for (const n of DEV_NAMES){ const re = /^[A-Za-z_$]/.test(n) && /[A-Za-z0-9_$]$/.test(n) ? new RegExp('(^|[^A-Za-z0-9_$-])' + escRe(n) + '(?![A-Za-z0-9_$-])') : new RegExp(escRe(n));
      const m = re.exec(code); if (m) fails.push(`public build: developer/test name "${n}" left in ${f} (line ${lineOf(code, m.index)})`); }
    // generic: no window.__x / window['__x'] debug globals at all
    const G = /\bwindow\s*(?:\.\s*|\[\s*['"`])(__[A-Za-z0-9_$]+)/g; let m;
    while ((m = G.exec(code))) if (!PUBLIC_GLOBALS_OK.includes(m[1])) fails.push(`public build: debug global window.${m[1]} left in ${f} (line ${lineOf(code, m.index)})`); }
  for (const e of parseErrors(pub.html)) fails.push('public build: ' + e);
  if (!(pub.html.length < test.html.length)) fails.push('public build is not smaller than the test build');
  // every research picture the builds leave out as a single file must be in the sheets' table, and its sheet must exist (else the page would ask for a file that is not there)
  { const art = path.join(ROOT, 'assets', 'art'), mf = path.join(ROOT, 'assets', 'art-src', 'ri-atlas.json'), M = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {}, have = new Set();
    for (const [n, [, , C]] of Object.entries(M)){ if (!fs.existsSync(path.join(art, n + '.webp'))) fails.push(`research sheet assets/art/${n}.webp is missing (python3 -I tools/riatlas.py)`); for (const k of Object.keys(C)) have.add(k); }
    for (const f of fs.existsSync(art) ? fs.readdirSync(art) : []){ const m = /^ri-(.+)\.webp$/.exec(f); if (m && m[1] !== 'u_int' && !have.has(m[1])) fails.push(`assets/art/${f} is not in the research sheets' table (run python3 -I tools/riatlas.py)`); } }
  const T = writeBuild('test', test.html, jsT), P = writeBuild('public', pub.html, jsP);
  const nT = countFiles(T.dir), nP = countFiles(P.dir);
  const big = d => fs.readdirSync(d, {withFileTypes:true}).flatMap(e => e.isDirectory() ? big(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size > FILE_MAX ? [path.relative(DIST, path.join(d, e.name))] : []);
  for (const f of [...big(T.dir), ...big(P.dir)]) fails.push(`${f} is over ${FILE_MAX/1048576} MiB, the largest file Cloudflare serves`);
  const filesLine = `  files      dist/test ${nT}, dist/public ${nP} (limit ${FILE_LIMIT}; ${CF ? 'Cloudflare Workers Free: 20,000 a version, 25 MiB a file' : 'the artifact host refuses more than 511 a version'})`;
  for (const [nm, c] of [['dist/test', nT], ['dist/public', nP]]) if (c > FILE_LIMIT) fails.push(`${nm} holds ${c} files, over the limit of ${FILE_LIMIT} (the artifact host refuses more than 511 a version): leave more files out of the build (SKIP_FILES) or pack them`);
  const n = k => test.B.filter(b => b.kind === k).length, nl = k => test.B.filter(b => b.kind === k).reduce((s, b) => s + b.lines, 0);
  if (!QUIET || fails.length){
    console.log(`Iron Meridian build (${new Date().toISOString().slice(0, 19)}Z)`);
    console.log(`  source     index.html ${kb(Buffer.byteLength(src))}${Object.keys(jsT).length ? ' + ' + Object.keys(jsT).join(' ') : ''}: ${n('DEV')} @DEV blocks (${nl('DEV')} lines), ${n('TEST')} @TEST blocks (${nl('TEST')} lines)`);
    console.log(`  test       ${path.relative(ROOT, T.dir)}/index.html ${kb(Buffer.byteLength(test.html))}  (developer mode + test hooks)`);
    console.log(`  public     ${path.relative(ROOT, P.dir)}/index.html ${kb(Buffer.byteLength(pub.html))}  (${test.B.length} blocks stripped, ${kb(Buffer.byteLength(test.html) - Buffer.byteLength(pub.html))} smaller)`);
    console.log(`  each build + play.html (local run) + ${BASE_SCRIPTS.join(' ')} + ${RULES.length} rules file${RULES.length === 1 ? '' : 's'} (${RULES.join(' ') || 'none'}) + assets/ without art-src (${T.assets.n} files, ${(T.assets.bytes/1048576).toFixed(1)} MB, hard-linked where possible)`);
    console.log(filesLine);
    console.log(fails.length ? 'VERIFY FAILED\n  ' + fails.join('\n  ') : `  verify     public build OK: no markers, none of ${DEV_NAMES.length} developer/test names, ${inlineScripts(pub.html).length} inline scripts and ${Object.keys(jsP).join(' ') || 'no'} stripped scripts parse, no window.__ debug globals, smaller than test`);
    console.log('  publish    dist/public'); }
  else console.log(filesLine.trim());
  if (fails.length){ fs.rmSync(P.dir, {recursive:true, force:true}); console.log('  dist/public removed: fix the source and build again'); process.exit(1); }   // never leave a failed public build to publish
}
try { main(); } catch (e) { console.error('BUILD FAILED: ' + e.message); process.exit(1); }
