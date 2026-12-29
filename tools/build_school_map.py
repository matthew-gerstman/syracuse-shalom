"""Build the district preview from Census TIGER and NCES EDGE. Requires pyshp and shapely."""
import csv
import io
import json
import math
import re
from pathlib import Path
from urllib.request import urlretrieve
from zipfile import ZipFile

import shapefile
from shapely.geometry import shape
from shapely.ops import polylabel

def download(url, path):
    if not path.exists():
        urlretrieve(url, path)
    return path

def project(lon, lat):
    def north(y):
        return math.asinh(math.tan(math.radians(y)))
    k = 6378137 * math.cos(math.radians(43.04))
    return [round(k * math.radians(lon + 76.12)), round(k * (north(lat) - north(43.04)))]

def encode(coords):
    x = y = 0
    result = []
    for lon, lat in coords:
        a, b = project(lon, lat)
        result.extend([a - x, b - y])
        x, y = a, b
    return result

cache = Path('/tmp/sdistrict')
cache.mkdir(exist_ok=True)
districts = download('https://www2.census.gov/geo/tiger/TIGER2025/UNSD/tl_2025_36_unsd.zip', cache / 'district.zip')
locations = download('https://nces.ed.gov/programs/edge/data/EDGE_GEOCODE_PUBLICSCH_2425.zip', cache / 'schools.zip')
with ZipFile(locations) as z:
    rows = [r for r in csv.reader(io.TextIOWrapper(z.open('EDGE_GEOCODE_PUBLICSCH_2425.TXT'),encoding='latin1'), delimiter='|') if r[6]=='NY']
local = {r[1] for r in rows if r[9]=='36067'}
regions = []
for rec in shapefile.Reader(str(districts)).iterShapeRecords():
    code = rec.record.GEOID
    if code not in local:
        continue
    name = re.sub(' (Central|Union Free|City) School District$', '', rec.record.NAME)
    if name == 'Syracuse':
        name = 'Syracuse City'
    geom = shape(rec.shape.__geo_interface__).simplify(.00008)
    parts = list(geom.geoms) if geom.geom_type=='MultiPolygon' else [geom]
    label = polylabel(max(parts,key=lambda p:p.area),tolerance=.0005)
    rings = [encode(r.coords) for p in parts for r in [p.exterior,*p.interiors]]
    schools = []
    for r in rows:
        # The sheriff's education program is not a public school campus.
        if r[1]!=code or r[0]=='362859006467':
            continue
        title = r[2].title().replace('Dewitt','DeWitt').replace('Lafayette','LaFayette').replace('Mckinley','McKinley')
        title = title.replace('Institute Of Technology At', 'Institute of Technology at').replace('Steam At', 'STEAM at').replace('Stem At', 'STEM at').replace('Academy At', 'Academy at')
        schools.append(dict(name=title, address=r[4].title()+', '+r[5].title().replace('Dewitt','DeWitt')+' NY '+r[7],point=project(float(r[13]),float(r[12]))))
    # STEAM opened after the 2024–25 NCES release. Use the historic building's
    # Warren Street marker. https://www.wgpfoundation.org/historic-markers/lincoln-hall/
    if code == '3628590' and not any('STEAM HIGH' in s['name'].upper() for s in schools):
        schools.append(dict(name='Syracuse STEAM High School',
                            address='701 S Warren St, Syracuse NY 13202',
                            point=project(-76.150733, 43.042630),
                            url='https://steam.syracusecityschools.com/'))
    regions.append(dict(name=name, rings=rings, center=project(label.x,label.y), schools=sorted(schools,key=lambda s:s['name'])))
regions.sort(key=lambda d:d['name'])
out=Path(__file__).resolve().parents[1]/'src/_data/schoolMap.json'
out.write_text(json.dumps(regions,separators=(',',':'))+'\n')
