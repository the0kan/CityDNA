"""Build the static metric catalog and the local vector drawings."""
import argparse
import json
from collections import defaultdict
from pathlib import Path

from pyproj import Transformer
from shapely import LineString, Point, Polygon, box, union_all
from shapely.ops import polygonize

from extract import ROOT, places
from starts import generate

RADIUS = 600
LIMIT = 1280
DISK = Point(0, 0).buffer(RADIUS, quad_segs=96)
FRAME = box(-LIMIT, -LIMIT, LIMIT, LIMIT)
MAIN = {"trunk", "primary", "secondary", "tertiary", "motorway"}
STREETS = MAIN | {"residential", "living_street", "pedestrian", "unclassified"}
FOOD = {"restaurant", "fast_food", "cafe", "bar", "pub", "ice_cream"}


def pieces(geometry):
    if geometry.is_empty:
        return
    if hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from pieces(part)
    elif geometry.geom_type in {"Polygon", "LineString"}:
        yield geometry


def path(geometry):
    # Canvas uses downward-positive Y. Quantize only after computing metrics.
    commands = []
    for part in pieces(geometry.simplify(1.1)):
        polygon = part.geom_type == "Polygon"
        rings = [part.exterior, *part.interiors] if polygon else [part]
        for ring in rings:
            points = list(ring.coords)
            if polygon:
                points.pop()
            commands.append("M" + " ".join(f"{round(x)},{-round(y)}" for x, y in points)
                            + ("Z" if polygon else ""))
    return "".join(commands)


def sea(coasts):
    # OSM coastlines have land on the left. Classify each polygon using
    # a probe immediately to the right of a directed coastline segment.
    probes = []
    for coast in coasts:
        for line in pieces(coast):
            for (x, y), (u, v) in zip(line.coords, list(line.coords)[1:]):
                probes.append(Point((x + u) / 2 + (v - y) * .001,
                                    (y + v) / 2 - (u - x) * .001))
    for region in polygonize(union_all([FRAME.boundary, *coasts])):
        if any(region.contains(probe) for probe in probes):
            yield region


def land_type(tags):
    if tags.get("natural") == "water" or tags.get("waterway") == "riverbank":
        return "water"
    if (tags.get("leisure") in {"park", "garden"} or
            tags.get("landuse") in {"forest", "grass", "recreation_ground"} or
            tags.get("natural") in {"wood", "grassland"}):
        return "green"
    if tags.get("building", "no") != "no":
        return "buildings"


def write_js(file, key, value):
    body = json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    (ROOT / "data" / file).write_text(f"{key} = {body};\n", encoding="utf-8")


def measure(site, records):
    lon, lat = site["lon"], site["lat"]
    project = Transformer.from_crs(4326, f"+proj=aeqd +lat_0={lat} +lon_0={lon} +datum=WGS84",
                                   always_xy=True).transform
    drawing = defaultdict(list)
    surfaces = defaultdict(list)
    neighbors = defaultdict(set)
    coasts = []
    length = food = transit = 0

    for tags, nodes in records:
        x, y, _ = nodes[0]
        if abs(x - lon) > .05 or abs(y - lat) > .033:
            if tags.get("natural") != "coastline":
                continue
        coords = [project(x, y) for x, y, _ in nodes]
        if (all(x > LIMIT for x, y in coords) or all(x < -LIMIT for x, y in coords)
                or all(y > LIMIT for x, y in coords) or all(y < -LIMIT for x, y in coords)):
            continue
        road = tags.get("highway")
        closed = len(coords) >= 4 and coords[0] == coords[-1]
        is_food = tags.get("amenity") in FOOD
        is_stop = (road == "bus_stop" or tags.get("railway") in {"tram_stop", "station", "halt"}
                   or tags.get("public_transport") == "platform")
        if is_food or is_stop:
            center = Polygon(coords).centroid if closed else Point(coords[0])
            if DISK.covers(center):
                food += int(is_food)
                transit += int(is_stop)
        if len(coords) == 1:
            continue
        layer = land_type(tags)
        if layer and closed:
            area = Polygon(coords).buffer(0).intersection(FRAME)
            drawing[layer].append(path(area))
            if layer != "water":
                surfaces[layer].append(area)
        if tags.get("natural") == "coastline":
            coasts.append(LineString(coords).intersection(FRAME))
        if not road or tags.get("area") == "yes":
            continue
        line = LineString(coords).intersection(FRAME)
        if road in STREETS:
            length += line.intersection(DISK).length
            for i, (x, y) in enumerate(coords):
                if x*x + y*y <= RADIUS**2:
                    adjacent = neighbors[nodes[i][2]]
                    if i:
                        adjacent.add(nodes[i-1][2])
                    if i+1 < len(nodes):
                        adjacent.add(nodes[i+1][2])
        layer = "main" if road in MAIN else "streets" if road in STREETS else "paths"
        drawing[layer].append(path(line))

    drawing["water"].extend(path(area) for area in sea(coasts))
    write_js(site["id"] + ".js", f'window.drawings["{site["id"]}"]',
             {layer: "".join(paths) for layer, paths in drawing.items()})

    def percent(layer):
        return round(union_all(surfaces[layer]).intersection(DISK).area / DISK.area * 100, 1)

    return [round(length * 1000 / DISK.area, 1),
            sum(len(links) >= 3 for links in neighbors.values()),
            percent("buildings"), percent("green"), food, transit]


def build(folder):
    catalog = []
    previous = None
    # Validate the entire input before overwriting any of the bundled drawings.
    sites = list(places())
    for site in sites:
        city = site.pop("extract")
        if previous != city:
            date, records = json.loads((folder / f"{city}.json").read_text())
            previous = city
        metrics = measure(site, records)
        print(site["name"], metrics, flush=True)
        if not metrics[0] or not metrics[2]:
            raise ValueError(f"Missing streets or buildings at {site['name']}")
        catalog.append({**site, "date": date, "values": metrics})
    generate(catalog)
    write_js("catalog.js", "window.catalog", catalog)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    build(parser.parse_args().folder)
