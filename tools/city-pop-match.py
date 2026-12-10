# Matches the game's cities (exported from a world game: id, name, lat, lon, cap, pop0, nat) to Natural Earth populated places (public
# domain, ne_10m_populated_places_simple.geojson) by name, else the biggest place within 120 km. For the population levels proposal
# (docs/POP-VP-PROPOSAL-1210.md). Run on the download with python3 -I: python3 -I tools/city-pop-match.py cities.json pp.geojson out.json
import json, math, sys, unicodedata
C = json.load(open(sys.argv[1])); F = json.load(open(sys.argv[2]))['features']
def norm(s): return ''.join(ch for ch in unicodedata.normalize('NFKD', s or '') if not unicodedata.combining(ch)).lower().replace("'", '').replace('-', ' ').strip()
PP = []
for f in F:
    pr = f['properties']; lon, lat = f['geometry']['coordinates'][:2]
    names = {norm(pr.get(k)) for k in ('name', 'nameascii', 'namealt', 'ls_name', 'name_en') if pr.get(k)}
    PP.append((names, lat, lon, max(pr.get('pop_max') or 0, 0)))
def km(a, b, c, d):
    p = math.radians; x = math.sin(p(c - a)/2)**2 + math.cos(p(a))*math.cos(p(c))*math.sin(p(d - b)/2)**2; return 12742*math.asin(math.sqrt(x))
out = []; miss = []
for c in C:
    n = norm(c['n']); best = None
    for names, lat, lon, pop in PP:
        d = km(c['lat'], c['lon'], lat, lon)
        if n in names and d < 450 and (best is None or d < best[0]): best = (d, pop, 'name')
    if best is None:   # the biggest place within 60 km
        near = [(pop, km(c['lat'], c['lon'], lat, lon)) for names, lat, lon, pop in PP if km(c['lat'], c['lon'], lat, lon) < 120]
        if near: p0 = max(near); best = (p0[1], p0[0], 'near')
    if best is None: miss.append(c['n']); best = (0, 0, 'none')
    c['real'] = best[1]; c['how'] = best[2]; out.append(c)
json.dump(out, open(sys.argv[3], 'w'))
print('matched by name', sum(1 for c in out if c['how'] == 'name'), 'near', sum(1 for c in out if c['how'] == 'near'), 'none', len(miss), miss[:20])
