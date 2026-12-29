"""Rebuild the homepage map with Python, pyshp 3, shapely 2.1, numpy and Pillow.

Sources, all public:
  streets, water, streams, towns   US Census Bureau TIGER/Line 2025
  city neighborhoods               City of Syracuse, June 4, 2026
  parks                            USGS PAD-US 4.1
  relief                           USGS 3DEP elevation
  eruv                             hand traced along streets from the Syracuse
                                   Eruv Committee's map. For orientation only.

Everything is stored in whole metres from a point in the city, on a Mercator
projection scaled to be true at that latitude. Streets are split at each
intersection so the browser can find routes as well as draw them.
"""
import base64
import collections
import heapq
import json
import math
import os
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlretrieve

import numpy as np
import shapefile
import shapely
from PIL import Image, ImageFilter
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import polylabel, unary_union

OUT = Path(__file__).resolve().parents[1] / 'src/public/maps'
CACHE = Path(os.environ.get('HOME_MAP_CACHE', Path(tempfile.gettempdir()) / 'syracuse-home-map'))
CACHE.mkdir(exist_ok=True)
WEST, SOUTH, EAST, NORTH = EXTENT = (-76.50, 42.84, -75.80, 43.26)
LON0, LAT0 = -76.12, 43.04
K = 6378137 * math.cos(math.radians(LAT0))


def mercator(lat):
    return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def metres(lon, lat, *_):
    return K * math.radians(lon - LON0), K * (mercator(lat) - mercator(LAT0))


def project(geom):
    return shapely.transform(geom, lambda c: np.array([metres(*p) for p in c]))


FRAME = box(*metres(WEST, SOUTH), *metres(EAST, NORTH))
STREETS = box(*metres(-76.46, 42.87), *metres(-75.86, 43.22))
TIGER = 'https://www2.census.gov/geo/tiger/TIGER2025/'
ARCGIS = 'https://services{}/arcgis/rest/services/'
SOURCES = {
    f'tl_2025_{county}_{layer}.zip': f'{TIGER}{layer.upper()}/tl_2025_{county}_{layer}.zip'
    for layer, counties in {
        'roads': ('36067', '36053', '36075', '36011'),
        'areawater': ('36067', '36053', '36075', '36011'),
        'linearwater': ('36067',),
        'cousub': ('36',),
        'place': ('36',),
    }.items()
    for county in counties
}
SOURCES['neighborhoods.geojson'] = (
    ARCGIS.format('6.arcgis.com/bdPqSfflsdgFRVVM')
    + 'Syracuse_Neighborhoods_20260604_view/FeatureServer/0/query?'
    + urlencode(dict(where='1=1', outFields='NAME', outSR=4326, f='geojson')))
SOURCES['parks.geojson'] = (
    ARCGIS.format('.arcgis.com/v01gqwM5QqNysAAi') + 'PADUS_Public_Access/FeatureServer/0/query?'
    + urlencode(dict(where='1=1', geometry=','.join(map(str, EXTENT)), outFields='*', inSR=4326,
                     geometryType='esriGeometryEnvelope', outSR=4326, f='geojson')))
corners = [K / math.cos(math.radians(LAT0)) * v for v in (
    math.radians(WEST), mercator(SOUTH), math.radians(EAST), mercator(NORTH))]
SOURCES['dem.tif'] = (
    'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?'
    + urlencode(dict(bbox=','.join(f'{c:.1f}' for c in corners), bboxSR=3857, imageSR=3857, size='2000,1645',
                     format='tiff', pixelType='F32', interpolation='RSP_BilinearInterpolation', f='image')))


def fetch(item):
    name, url = item
    if not (CACHE / name).exists():
        urlretrieve(url, CACHE / (name + '.part'))
        (CACHE / (name + '.part')).rename(CACHE / name)


with ThreadPoolExecutor(6) as pool:
    list(pool.map(fetch, SOURCES.items()))


def records(layer):
    for path in sorted(CACHE.glob(f'tl_2025_*_{layer}.zip')):
        with shapefile.Reader(str(path)) as reader:
            for item in reader.iterShapeRecords(bbox=EXTENT):
                yield item.record, item.shape


def polygons(geom, smallest=0):
    for part in getattr(geom, 'geoms', [geom]):
        if hasattr(part, 'geoms'):
            yield from polygons(part, smallest)
        elif part.geom_type == 'Polygon' and part.area >= smallest:
            yield part


def ring(coords):
    """Flat list: a start, then steps. Small numbers compress well."""
    out, last = [], (0, 0)
    for x, y in coords:
        p = round(x), round(y)
        if out and p == last:
            continue
        out += [p[0] - last[0], p[1] - last[1]]
        last = p
    return out


def rings(geom, smallest=0):
    return [ring(r.coords) for p in polygons(geom, smallest)
            for r in (p.exterior, *p.interiors)]


# ---- Streets -------------------------------------------------------------
# Street classes. Freeways sit on their own level, reached only by ramps, so a
# route cannot leave an overpass. Ramps are the third level.
CLASSES = {'S1400': 0, 'S1640': 0, 'S1740': 0, 'S1200': 1, 'S1100': 2, 'S1630': 3}
names, name_ids = [''], {'': 0}
links = collections.defaultdict(dict)


def link(a, b, kind):
    if a != b:
        links[a][b] = links[b][a] = kind


for record, item in records('roads'):
    tier = CLASSES.get(record.MTFCC)
    if tier is None:
        continue
    name = record.FULLNAME or ''
    if name not in name_ids:
        name_ids[name] = len(names)
        names.append(name)
    cuts = [*item.parts, len(item.points)]
    for start, end in zip(cuts, cuts[1:]):
        line = [tuple(round(v) for v in metres(*p)) for p in item.points[start:end]]
        level = {2: 1, 3: 2}.get(tier, 0)
        chain = [(x, y, level) for x, y in line]
        for a, b in zip(chain, chain[1:]):
            link(a, b, (tier, name_ids[name]))
        if tier == 3:
            for x, y, _ in (chain[0], chain[-1]):
                link((x, y, 2), (x, y, 0), (4, 0))
                link((x, y, 2), (x, y, 1), (4, 0))

# Joins that lead nowhere: the ramp meets only one of the two levels.
for node in [n for n, near in links.items() if n[2] < 2 and len(near) == 1
             and next(iter(near.values()))[0] == 4]:
    other = next(iter(links.pop(node)))
    del links[other][node]

x0, y0, x1, y1 = FRAME.bounds
corner = {n for n, near in links.items()
          if len(near) != 2 or len(set(near.values())) > 1}
edges = []
done = set()
for start in sorted(corner):
    for step, kind in links[start].items():
        if (start, step) in done:
            continue
        path = [start, step]
        while path[-1] not in corner:
            path.append(next(n for n in links[path[-1]] if n != path[-2]))
        done.add((start, step))
        done.add((path[-1], path[-2]))
        line = LineString([p[:2] for p in path])
        if not line.intersects(STREETS):
            continue
        # Sharper near the places people will look at closely.
        away = line.distance(Point(2500, 0))
        coords = [(round(x), round(y)) for x, y in line.simplify(3 if away < 6000 else 9).coords]
        if away > 17000 and not kind[0]:
            kind = 0, 0
        if kind[0] != 4 and path[0] == path[-1] and line.length < 60:
            continue
        edges.append((path[0], path[-1], *kind, coords))

used = sorted({e[i] for e in edges for i in (0, 1)}, key=lambda n: (n[0] // 900, n[1], n[0], n[2]))
index = {n: i for i, n in enumerate(used)}
edges = sorted(((index[a], index[b], t, n, c) if index[a] <= index[b] else (index[b], index[a], t, n, c[::-1])
                for a, b, t, n, c in edges), key=lambda e: e[:2])
kept = {}
for e in edges:
    kept.setdefault(e[3], len(kept))
names = [names[i] for i in kept]

stream = bytearray()


def put(value):
    value = value << 1 if value >= 0 else (-value << 1) - 1
    while value > 127:
        stream.append(value & 127 | 128)
        value >>= 7
    stream.append(value)


last = (0, 0)
for x, y, _ in used:
    put(x - last[0])
    put(y - last[1])
    last = x, y
before = 0
for a, b, tier, name, coords in edges:
    put(a - before)
    put(b - a)
    put(kept[name] * 5 + tier)
    put(len(coords) - 2)
    x, y = coords[0]
    for u, v in coords[1:-1]:
        put(u - x)
        put(v - y)
        x, y = u, v
    before = a
streets = dict(nodes=len(used), edges=len(edges), names=names, data=base64.b64encode(bytes(stream)).decode())

# ---- Land and water ------------------------------------------------------
water = unary_union([project(shape(i.__geo_interface__)).buffer(0) for r, i in records('areawater') if r.AWATER > 9000])
water = water.intersection(FRAME).simplify(6)
streams = []
for record, item in records('linearwater'):
    if record.FULLNAME.split(' ')[-1] in ('Crk', 'Brk', 'Riv', 'Cnl', 'Outlet'):
        line = project(shape(item.__geo_interface__)).simplify(9).difference(water)
        streams += [ring(p.coords) for p in getattr(line, 'geoms', [line]) if p.length > 250]

SKIP = ('Easement', 'Wetland', 'Program', 'Reservation', 'Erie Canal', 'Fairground', 'School', 'Church', 'Housing',
        'Fishing', 'Highway', 'Rte', 'Marine Corps', 'WEP', 'Farm', 'Lumber', 'Airport', 'Unclassi', 'Watershed')
parks = []
for feature in json.loads((CACHE / 'parks.geojson').read_text())['features']:
    if any(word in feature['properties']['Unit_Nm'] for word in SKIP):
        continue
    parks.append(project(shape(feature['geometry'])).buffer(0))
parks = unary_union(parks).buffer(8).buffer(-8).intersection(FRAME).difference(water).simplify(9)

# ---- Borders -------------------------------------------------------------
regions = []


def region(kind, name, geom, tolerance=0):
    geom = geom.intersection(FRAME)
    if geom.is_empty:
        return
    largest = max(polygons(geom), key=lambda p: p.area)
    spot = polylabel(largest, tolerance=20)
    regions.append(dict(kind=kind, name=name, at=[round(spot.x), round(spot.y)], rings=rings(geom, 4000)))


towns, villages, city = [], [], None
for record, item in records('cousub'):
    if record.COUNTYFP in ('067', '053', '075', '011'):
        geom = project(shape(item.__geo_interface__)).buffer(0)
        towns.append((record.NAME, geom))
for record, item in records('place'):
    geom = project(shape(item.__geo_interface__)).buffer(0)
    if record.NAMELSAD.endswith(' village'):
        villages.append((record.NAME, geom))
    if record.NAME == 'Syracuse':
        city = geom
shared = shapely.coverage_simplify([g for _, g in towns], 14)
for (name, _), geom in zip(towns, shared):
    if name != 'Syracuse':
        region('town', name.replace(' Reservation', ''), geom)
for name, geom in villages:
    region('village', name, geom.simplify(8))
hoods = [(f['properties']['NAME'], project(shape(f['geometry'])).buffer(0))
         for f in json.loads((CACHE / 'neighborhoods.geojson').read_text())['features']]
assert len(hoods) == 32
for (name, _), geom in zip(hoods, shapely.coverage_simplify([g for _, g in hoods], 5)):
    region('hood', name.replace('Park Ave.', 'Park Avenue'), geom)

# Neighbors get different tints. The largest areas choose first.
shapes = [unary_union([Polygon(np.cumsum(np.array(r).reshape(-1, 2), axis=0)).buffer(12) for r in area['rings'][:1]])
          for area in regions]
for i in sorted(range(len(regions)), key=lambda i: -shapes[i].area):
    taken = {regions[j].get('tint') for j in range(len(regions))
             if j != i and regions[j]['kind'] == regions[i]['kind'] and shapes[i].intersects(shapes[j])}
    regions[i]['tint'] = next(t for t in (i % 6, *range(6)) if t not in taken)

# ---- The eruv ------------------------------------------------------------
# Corners read from the committee's map, clockwise from University Avenue. A name
# means the line follows that street from here to the next corner. None is a
# straight run, as on the open stretch beside I-481.
CORNERS = [
    (-1158, 1015, 'E Washington St'),
    (-965, 1027, 'Walnut Ave'),
    (-970, 1185, 'Erie Blvd E'),
    (4405, -560, None),
    (4554, -650, None),
    (4237, -1685, 'Andrews Rd'),
    (4040, -1690, None),
    (3966, -1939, None),
    (3819, -1950, 'Jamesville Rd'),
    (3651, -2940, 'Nottingham Rd'),
    (677, -1032, 'Broad St'),
    (131, -1066, 'Westcott St'),
    (87, -355, 'Euclid Ave'),
    (-560, -400, 'Livingston Ave'),
    (-548, -650, 'Stratford St'),
    (-650, -660, 'Ostrom Ave'),
    (-712, 291, 'E Adams St'),
    (-1173, 294, 'University Ave'),
]
home = box(-2500, -4200, 5600, 2600)
grid = {}
for record, item in records('roads'):
    cuts = [*item.parts, len(item.points)]
    for start, end in zip(cuts, cuts[1:]):
        line = [metres(*p) for p in item.points[start:end]]
        if not LineString(line).intersects(home):
            continue
        near = grid.setdefault(record.FULLNAME, collections.defaultdict(list))
        for a, b in zip(line, line[1:]):
            near[a].append(b)
            near[b].append(a)


def along(street, start, end):
    near = grid[street]
    a, b = (min(near, key=lambda n: math.dist(n, p)) for p in (start, end))
    queue, came = [(0, a, None)], {}
    while queue and b not in came:
        cost, node, prev = heapq.heappop(queue)
        if node not in came:
            came[node] = prev
            for n in near[node]:
                heapq.heappush(queue, (cost + math.dist(n, node), n, node))
    assert b in came, (street, a, b)
    path = [b]
    while came[path[-1]]:
        path.append(came[path[-1]])
    return path[::-1]


trace = []
for (x, y, street), (u, v, _) in zip(CORNERS, CORNERS[1:] + CORNERS[:1]):
    trace += along(street, (x, y), (u, v)) if street else [(x, y), (u, v)]
eruv = Polygon(trace).buffer(0).simplify(3)
assert eruv.geom_type == 'Polygon'
# Each of these is named as inside the eruv on the committee's page.
for name, lat, lon in [
    ("Sha'arei Torah", 43.03571, -76.06984), ('Kimber Road campus', 43.03523, -76.09325),
    ('Beth Sholom-Chevra Shas', 43.02335, -76.07361), ('Chabad House', 43.03576, -76.12804),
    ('JCC', 43.0445, -76.074), ('Hillel', 43.04363, -76.13288),
]:
    spot = Point(metres(lon, lat))
    assert eruv.contains(spot), name
    print(f'{name}: {eruv.exterior.distance(spot):.0f} m inside the line')

payload = dict(
    origin=[LON0, LAT0], frame=[round(v) for v in FRAME.bounds], streets=streets,
    water=rings(water, 6000), streams=streams, parks=rings(parks, 12000),
    regions=regions, eruv=ring(eruv.exterior.coords))
text = 'window.syracuseHome=' + json.dumps(payload, separators=(',', ':')) + ';\n'
(OUT / 'syracuse-home.js').write_text(text)
print(f'{len(text) / 1e3:.0f} KB, {len(used)} nodes, {len(edges)} streets, {len(regions)} areas')

# ---- Relief --------------------------------------------------------------
# Soft light from the northwest. Averaging a few directions keeps the drumlins
# north and east of the city readable without harsh shadows.
Image.MAX_IMAGE_PIXELS = None
height = np.array(Image.open(CACHE / 'dem.tif'), dtype='float32')
height[height < -500] = np.median(height)
dy, dx = np.gradient(height, (y1 - y0) / height.shape[0], (x1 - x0) / height.shape[1])
steep = 5.5
norm = np.sqrt(1 + (steep * dx) ** 2 + (steep * dy) ** 2)
shade = np.zeros_like(height)
for angle, weight in ((315, .55), (270, .2), (0, .25)):
    a = math.radians(angle)
    sun = math.sin(a) * math.cos(math.radians(45)), math.cos(a) * math.cos(math.radians(45)), math.sin(math.radians(45))
    shade += weight * (-steep * dx * sun[0] + steep * dy * sun[1] + sun[2]) / norm
flat = math.sin(math.radians(45))
tone = np.clip(.95 + (shade - flat) * .66, .3, 1)
relief = Image.fromarray((tone * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
relief.save(OUT / 'syracuse-relief.webp', quality=58, method=6)
print(f"{(OUT / 'syracuse-relief.webp').stat().st_size / 1e3:.0f} KB relief")
