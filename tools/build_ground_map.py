"""Build the Travel page's direct routes. Run from the repo root with pyproj and shapely."""

from calendar import monthrange
import csv
import datetime as dt
import io
import json
import math
import re
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

from pyproj import Proj
from shapely.geometry import LineString, Point
from shapely.ops import substring

MONTH = dt.date(2027, 1, 1)
FEEDS = {
    "rail": "https://content.amtrak.com/content/gtfs/GTFS.zip",
    "flix": "https://gtfs.gis.flix.tech/gtfs_generic_us.zip",
    "trail": "https://s3.amazonaws.com/datatools-511ny/public/Adirondack_Trailways-ADT.zip",
}
# Use the same projection and map units as the flight map.
project = Proj(
    "+proj=lcc +lat_0=38 +lat_1=33 +lat_2=45 +lon_0=-91 +datum=WGS84 +units=km"
)


def xy(row, prefix="stop"):
    x, y = project(row[prefix + "_lon"], row[prefix + "_lat"])
    return (500 + x / 4, 300 - y / 4)


def minutes(t):
    h, m, _ = map(int, t.split(":"))
    return 60 * h + m


def city(feed, stop):
    code = stop["stop_code"]
    if feed == "rail":
        if code in {"CBN", "BBY", "BUF"}:
            return None  # border checkpoint or second station
        name = re.sub(r" (?:Amtrak|Union Station).*", "", stop["stop_name"])
        return {
            "NYP": "New York City",
            "ALB": "Albany",
            "NFL": "Niagara Falls, NY",
            "NFS": "Niagara Falls, ON",
            "SCA": "St. Catharines",
        }.get(code, name)
    if feed == "trail":
        if code in {"PABT", "ALBT", "NWK", "NFON", "TORN"}:
            return {
                "PABT": "New York City",
                "ALBT": "Albany",
                "NWK": "Newark",
                "NFON": "Niagara Falls, ON",
                "TORN": "Toronto",
            }[code]
        if (
            code
            in "RIDG SPRG GFS LKGR LKPD SARA PTD CTO GVR WRT PLK BING SCHN UTIC ADAM BUFF BTVA ROB CORT MNY".split()
        ):
            return stop["stop_name"]
        return None
    return {
        "6SR": "Scranton",
        "SCR6": "Scranton",
        "UTI6": "Utica",
        "SPM6": "Springfield",
        "CLD6": "Cleveland",
        "AMS6": "Amsterdam",
        "CRT6": "Cortland",
        "5CT": "Cortland",
        "NWK6": "Newark",
        "ROC6": "Rochester",
        "BUF": "Buffalo",
        "BGH6": "Binghamton",
        "6NF": "Niagara Falls, NY",
        "7NC": "Niagara Falls, ON",
        "7NF": "Niagara Falls, ON",
        "7FA": "Niagara Falls, ON",
        "6MT": "New York City",
        "NYD6": "New York City",
        "BTA6": "Batavia",
        "SCY6": "Schenectady",
        "6IT": "Ithaca",
        "BOS6": "Boston",
        "TOR6": "Toronto",
        "ALB6": "Albany",
    }.get(code)


def read_feed(feed, url, destinations):
    source = Path(".cache/ground") / (feed + ".zip")
    source.parent.mkdir(parents=True, exist_ok=True)
    if not source.exists():
        urllib.request.urlretrieve(url, source)
    archive = zipfile.ZipFile(source)

    def rows(table):
        return csv.DictReader(
            io.TextIOWrapper(archive.open(table + ".txt"), encoding="utf-8-sig")
        )

    stops = {s["stop_id"]: s for s in rows("stops")}
    routes = {r["route_id"]: r for r in rows("routes")}
    calendar = {c["service_id"]: c for c in rows("calendar")}
    exceptions = {}
    if "calendar_dates.txt" in archive.namelist():
        exceptions = {
            (e["service_id"], e["date"]): e["exception_type"] == "1"
            for e in rows("calendar_dates")
        }

    def operates(service, departure):
        # FlixBus publishes in UTC. Include trips starting the previous day.
        offset = (departure - (300 if feed == "flix" else 0)) // 1440
        c = calendar[service]
        for day in range(monthrange(MONTH.year, MONTH.month)[1]):
            date = MONTH + dt.timedelta(days=day - offset)
            d = date.strftime("%Y%m%d")
            weekday = (
                "monday tuesday wednesday thursday friday saturday sunday".split()[
                    date.weekday()
                ]
            )
            if exceptions.get(
                (service, d),
                c["start_date"] <= d <= c["end_date"] and c[weekday] == "1",
            ):
                return True
        return False

    times = defaultdict(list)
    for row in rows("stop_times"):
        times[row["trip_id"]].append(row)
    # VIA 98 continues Amtrak 63 over the border on the same Maple Leaf.
    # Its Canadian stops have separate times but use train 63's full shape.
    if feed == "rail":
        trips = list(rows("trips"))
        canada = next(
            times[t["trip_id"]] for t in trips if t["trip_short_name"] == "7098"
        )
        for t in trips:
            if t["trip_short_name"] == "63":
                times[t["trip_id"]] = [
                    r for r in times[t["trip_id"]] if r["stop_id"] != "TWO"
                ] + [
                    dict(r, stop_sequence=int(r["stop_sequence"]) + 18)
                    for r in canada
                    if r["stop_id"] != "CBN"
                ]
    candidates = {}
    corridors = defaultdict(set)
    west = None
    for trip in rows("trips"):
        seq = sorted(times[trip["trip_id"]], key=lambda r: int(r["stop_sequence"]))
        codes = [stops[r["stop_id"]]["stop_code"] for r in seq]
        if feed == "flix" and codes == ["BUF", "ERI6", "CLD6"]:
            west = trip["shape_id"]
        for i, start in enumerate(seq):
            origin = stops[start["stop_id"]]
            if (
                origin["stop_code"] != ("SYRA" if feed == "trail" else "SYR")
                or start["pickup_type"] == "1"
            ):
                continue
            dep = minutes(start["departure_time"])
            if not operates(trip["service_id"], dep):
                continue
            route = routes[trip["route_id"]]
            operator = {
                "rail": route["route_long_name"],
                "trail": "Trailways",
                "flix": (
                    "Greyhound" if route["agency_id"] == "GREYHOUND-us" else "FlixBus"
                ),
            }[feed]
            for end in seq[i + 1 :]:
                stop = stops[end["stop_id"]]
                name = city(feed, stop)
                if not name or end["drop_off_type"] == "1":
                    continue
                duration = minutes(end["arrival_time"]) - dep
                corridors[name].add(trip["shape_id"])
                key = (name, operator)
                if key not in candidates or candidates[key][0] > duration:
                    candidates[key] = duration, trip["shape_id"], xy(origin), xy(stop)
    if not candidates:
        raise ValueError(f"No schedules for {feed} in {MONTH}")
    shapes = {shape: [] for group in corridors.values() for shape in group}
    if west:
        shapes[west] = []
    for point in rows("shapes"):
        if point["shape_id"] in shapes:
            shapes[point["shape_id"]].append(
                (int(point["shape_pt_sequence"]), xy(point, "shape_pt"))
            )
    lines = {k: LineString([p for _, p in sorted(v)]) for k, v in shapes.items()}
    mode = "train" if feed == "rail" else "bus"
    for (name, operator), (duration, shape, a, b) in candidates.items():
        # Some through trips publish only part of the coach path. Use another
        # run serving both stops, or join the Buffalo–Cleveland continuation.
        line = lines[shape]
        if name == "Cleveland" and west:
            line = LineString([*line.coords, *lines[west].coords])
        elif line.distance(Point(b)) > 1:
            line = min(
                (lines[k] for k in sorted(corridors[name])),
                key=lambda l: l.distance(Point(a)) + l.distance(Point(b)),
            )
        segment = substring(line, line.project(Point(a)), line.project(Point(b)))
        if segment.distance(Point(b)) > 4 or segment.distance(Point(a)) > 1:
            raise ValueError(f"Incomplete shape to {name} on {operator}")
        path = "M" + " ".join(
            f"{x:.2f},{y:.2f}"
            for x, y in segment.simplify(0.30, preserve_topology=False).coords
        )
        dest = destinations.setdefault(name, {"point": [round(n, 2) for n in b]})
        info = dest.setdefault(mode, {"operators": []})
        info["operators"].append(operator)
        info["minutes"] = min(duration, info.get("minutes", 9999))
        # Prefer a complete published alignment over one with missing geometry.
        coords = list(segment.coords)
        gap = max(math.dist(u, v) for u, v in zip(coords, coords[1:]))
        score = (gap > 5, duration)
        if "score" not in info or score < info["score"]:
            info.update(score=score, path=path)


if __name__ == "__main__":
    data = {}
    for feed, url in FEEDS.items():
        read_feed(feed, url, data)
    for dest in data.values():
        for mode in ("train", "bus"):
            if mode in dest:
                del dest[mode]["score"]
    Path("src/_data/groundRoutes.json").write_text(
        json.dumps(data, indent=2, sort_keys=True) + "\n"
    )
