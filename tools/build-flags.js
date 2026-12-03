// Builds the national flag atlas assets/art/flags.webp + flags-hi.webp (+ assets/art/flags.json and the FLAG table in index.html) at every flag's
// REAL proportions (owner, 2026-11-30, item 7: "rectangular (real proportions) everywhere, never square").
// Source: the svg-country-flags package (npm svg-country-flags 1.2.10, github.com/hjnilsson/country-flags; the Wikipedia/Wikimedia Commons SVGs
// with their official proportions; public domain, see docs/ART-CREDITS.md). The old source, flag-icons (MIT), only had 4:3 and 1:1 cells.
// usage: node tools/build-flags.js <dir with <iso2>.svg from svg-country-flags/svg> <work dir for the PNG renders>
//   then: python3 -I tools/pack-flags.py <work dir> assets/art --write index.html
// Every flag is rendered 384 px high and as wide as its own viewBox says (Nepal 0.82, the 3:2 and 2:1 majority, Qatar 2.55); Switzerland's square
// flag would be the one square flag, so it is its 3:2 civil and state ensign instead (the same cross on a wider red field: 'never square');
// index.json keeps each flag's ratio. Every country in world.js (Natural Earth names) is mapped to its ISO 3166-1 alpha-2 code below;
// Somaliland has no code, so its real flag (green-white-red, 1:2, the white Shahada on green and a black star on white) is drawn here as SVG;
// svg-country-flags has no Saint Helena flag (its sh.svg is the plain Union Jack), so its blue ensign (1:2) is put together here from the package's
// Union Jack and a simplified shield (gold chief, sea and cliffs).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ISO = {"Zimbabwe":"zw","Zambia":"zm","Yemen":"ye","W. Sahara":"eh","Vietnam":"vn","Venezuela":"ve","Vanuatu":"vu","Uzbekistan":"uz","Uruguay":"uy",
  "United States of America":"us","United States Virgin Islands":"vi","United States Minor Outlying Islands":"um","United Kingdom":"gb","United Arab Emirates":"ae",
  "Ukraine":"ua","Uganda":"ug","Turks and Caicos Islands":"tc","Turkmenistan":"tm","Turkey":"tr","Tunisia":"tn","Trinidad and Tobago":"tt","Tonga":"to","Togo":"tg",
  "Timor-Leste":"tl","Thailand":"th","Tanzania":"tz","Tajikistan":"tj","Taiwan":"tw","Syria":"sy","Switzerland":"ch","Sweden":"se","Suriname":"sr","Sudan":"sd",
  "Sri Lanka":"lk","Spain":"es","South Korea":"kr","South Georgia and the Islands":"gs","South Africa":"za","Somaliland":"SOMALILAND","Somalia":"so",
  "Solomon Islands":"sb","Slovenia":"si","Slovakia":"sk","Sierra Leone":"sl","Seychelles":"sc","Serbia":"rs","Senegal":"sn","Saudi Arabia":"sa","Samoa":"ws",
  "Saint Lucia":"lc","Saint Helena":"SAINTHELENA","S. Sudan":"ss","Rwanda":"rw","Russia":"ru","Romania":"ro","Qatar":"qa","Portugal":"pt","Poland":"pl","Philippines":"ph",
  "Peru":"pe","Paraguay":"py","Papua New Guinea":"pg","Panama":"pa","Palestine":"ps","Palau":"pw","Pakistan":"pk","Oman":"om","Norway":"no",
  "Northern Mariana Islands":"mp","North Korea":"kp","Nigeria":"ng","Niger":"ne","Nicaragua":"ni","New Zealand":"nz","New Caledonia":"nc","Netherlands":"nl",
  "Nepal":"np","Namibia":"na","Myanmar":"mm","Mozambique":"mz","Morocco":"ma","Montenegro":"me","Mongolia":"mn","Moldova":"md","Mexico":"mx","Mauritius":"mu",
  "Mauritania":"mr","Mali":"ml","Maldives":"mv","Malaysia":"my","Malawi":"mw","Madagascar":"mg","Macedonia":"mk","Lithuania":"lt","Libya":"ly","Liberia":"lr",
  "Lesotho":"ls","Lebanon":"lb","Latvia":"lv","Laos":"la","Kyrgyzstan":"kg","Kuwait":"kw","Kosovo":"xk","Kenya":"ke","Kazakhstan":"kz","Jordan":"jo","Japan":"jp",
  "Jamaica":"jm","Italy":"it","Israel":"il","Ireland":"ie","Iraq":"iq","Iran":"ir","Indonesia":"id","India":"in","Iceland":"is","Hungary":"hu","Honduras":"hn",
  "Haiti":"ht","Guyana":"gy","Guinea-Bissau":"gw","Guinea":"gn","Guatemala":"gt","Greenland":"gl","Greece":"gr","Ghana":"gh","Germany":"de","Georgia":"ge",
  "Gambia":"gm","Gabon":"ga","French Polynesia":"pf","France":"fr","Fr. S. Antarctic Lands":"tf","Finland":"fi","Fiji":"fj","Federated States of Micronesia":"fm",
  "Falkland Islands":"fk","Ethiopia":"et","Eswatini":"sz","Estonia":"ee","Eritrea":"er","Eq. Guinea":"gq","El Salvador":"sv","Egypt":"eg","Ecuador":"ec",
  "Dominican Rep.":"do","Djibouti":"dj","Denmark":"dk","Dem. Rep. Congo":"cd","Côte d'Ivoire":"ci","Czechia":"cz","Cyprus":"cy","Cuba":"cu","Croatia":"hr",
  "Costa Rica":"cr","Cook Islands":"ck","Congo":"cg","Comoros":"km","Colombia":"co","China":"cn","Chile":"cl","Chad":"td","Central African Rep.":"cf",
  "Cape Verde":"cv","Canada":"ca","Cameroon":"cm","Cambodia":"kh","Burundi":"bi","Burkina Faso":"bf","Bulgaria":"bg","Brazil":"br","Botswana":"bw",
  "Bosnia and Herz.":"ba","Bolivia":"bo","Bhutan":"bt","Benin":"bj","Belize":"bz","Belgium":"be","Belarus":"by","Bangladesh":"bd","Bahamas":"bs",
  "Azerbaijan":"az","Austria":"at","Australia":"au","Armenia":"am","Argentina":"ar","Antigua and Barbuda":"ag","Angola":"ao","American Samoa":"as",
  "Algeria":"dz","Albania":"al","Afghanistan":"af"};
const SOMALILAND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 480">
  <path fill="#009a44" d="M0 0h960v160H0z"/><path fill="#fff" d="M0 160h960v160H0z"/><path fill="#d21034" d="M0 320h960v160H0z"/>
  <text x="480" y="104" fill="#fff" font-family="DejaVu Sans, FreeSerif, sans-serif" font-size="46" font-weight="bold" text-anchor="middle" textLength="640" lengthAdjust="spacingAndGlyphs" direction="rtl">لا إله إلا الله محمد رسول الله</text>
  <path fill="#000" transform="translate(480 246)" d="M0-64 14.37-19.78 60.87-19.78 23.25 7.55 37.62 51.78 0 24.45-37.62 51.78-23.25 7.55-60.87-19.78-14.37-19.78z"/></svg>`;
// Saint Helena: the blue ensign with the Union Jack (the package's gb.svg) in the canton and a simplified shield on the fly
const saintHelena = gb => { const inner = gb.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><path fill="#012169" d="M0 0h1200v600H0z"/><svg x="0" y="0" width="600" height="300" viewBox="0 0 60 30">${inner}</svg>
  <g transform="translate(900 300)"><path d="M-120-150h240v150c0 95-60 140-120 160-60-20-120-65-120-160z" fill="#fff"/>
  <path d="M-108-138h216v128c0 82-52 122-108 140-56-18-108-58-108-140z" fill="#6fb8e6"/><path d="M-108-138h216v70h-216z" fill="#f7d417"/>
  <path d="M-108 40c40-14 70 10 108 0s68-14 108 0v18c-40-14-70 10-108 0s-68-14-108 0z" fill="#fff"/><path d="M-108-10 -60-50-30 30-108 60z" fill="#5d4a3a"/>
  <path d="M10 20h70l-10 16h-50z" fill="#2b2b2b"/><path d="M42 18v-70l30 62z" fill="#fff"/></g></svg>`; };
// Switzerland: its civil and state ensign (3:2), the package's square flag (ch.svg) in the middle of a red field 1.5 times as wide (owner 2026-11-30,
// item 7: flags 'rectangular (real proportions) everywhere, never square')
const swissEnsign = ch => { const inner = ch.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect fill="#D52B1E" width="480" height="320"/><svg x="80" y="0" width="320" height="320" viewBox="0 0 320 320">${inner}</svg></svg>`; };
const SRC = process.argv[2], OUT = process.argv[3], RH = 384;   // rendered 384 px high (twice the hi atlas row), downscaled with Lanczos by pack-flags.py
// the root <svg> tag: its proportions (width/height when both are given, else the viewBox) and the same tag sized to W x H px
function rootOf(svg){ const m = /<svg\b[^>]*>/.exec(svg); if (!m) throw new Error('no <svg> tag'); const t = m[0];
  const vb = /\sviewBox\s*=\s*["']([^"']+)["']/.exec(t), w = /\swidth\s*=\s*["']([\d.]+)(px)?["']/.exec(t), h = /\sheight\s*=\s*["']([\d.]+)(px)?["']/.exec(t);
  let r = null, box = null; if (vb){ const v = vb[1].trim().split(/[\s,]+/).map(Number); box = v; r = v[2]/v[3]; }
  if (w && h){ r = +w[1]/+h[1]; if (!box) box = [0, 0, +w[1], +h[1]]; }
  if (!r || !isFinite(r)) throw new Error('no size on the root <svg>');
  const sized = (W, H) => { let u = t.replace(/\s(width|height|preserveAspectRatio)\s*=\s*["'][^"']*["']/g, ''); if (!vb) u = u.replace(/^<svg\b/, `<svg viewBox="${box.join(' ')}"`);
    return svg.slice(0, m.index) + u.replace(/^<svg\b/, `<svg width="${W}" height="${H}" preserveAspectRatio="none"`) + svg.slice(m.index + t.length); };
  return {r, sized}; }
global.window = {}; eval(fs.readFileSync(path.join(__dirname, '..', 'world.js'), 'utf8'));
const names = window.WORLD.countries.slice().sort((a, b) => a.localeCompare(b, 'en'));
const miss = names.filter(n => !ISO[n]); if (miss.length) throw new Error('no ISO code for ' + miss.join(', '));
fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<canvas id=c></canvas>'); const idx = [];
  for (const [i, n] of names.entries()){ const code = ISO[n], svg = code === 'SOMALILAND' ? SOMALILAND : code === 'SAINTHELENA' ? saintHelena(fs.readFileSync(path.join(SRC, 'gb.svg'), 'utf8')) : code === 'ch' ? swissEnsign(fs.readFileSync(path.join(SRC, 'ch.svg'), 'utf8')) : fs.readFileSync(path.join(SRC, code + '.svg'), 'utf8');
    const R = rootOf(svg), r = Math.round(R.r*10000)/10000, W = Math.round(RH*r), src = R.sized(W, RH);
    const png = await p.evaluate(async ([svg, w, h]) => { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); await im.decode();
      const c = document.getElementById('c'); c.width = w; c.height = h; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); return c.toDataURL('image/png'); }, [src, W, RH]);
    fs.writeFileSync(path.join(OUT, String(i).padStart(3, '0') + '.png'), Buffer.from(png.split(',')[1], 'base64'));
    idx.push({name:n, iso:code === 'SOMALILAND' ? null : code === 'SAINTHELENA' ? 'sh' : code, r}); }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(idx));
  await b.close(); console.log(names.length + ' flags rendered'); })();
