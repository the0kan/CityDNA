"""Choose three separated Street View search points on each local road network."""
import json
import math
from pathlib import Path

from pyproj import Transformer
from shapely import LineString, Point, Polygon, STRtree

ROOT = Path(__file__).resolve().parents[1]


def geometry(paths):
    for path in paths.split("M")[1:]:
        yield [tuple(map(int, pt.split(","))) for pt in path.strip("Z").split()]


def road_starts(place):
    source = (ROOT / "data" / (place["id"] + ".js")).read_text()
    layers = json.loads(source.split(" = ", 1)[1].strip().rstrip(";"))
    # Stay clear of buildings, including covered passages. Work in metres.
    buildings = STRtree([Polygon(points) for points in geometry(layers.get("buildings", ""))
                         if len(points) >= 3 and abs(points[0][0]) < 750 and abs(points[0][1]) < 750])
    candidates = []
    for layer in ("main", "streets"):
        for coords in geometry(layers.get(layer, "")):
            if len(coords) < 2:
                continue
            line = LineString(coords)
            if line.length < 14 or line.distance(Point(0, 0)) > 510:
                continue
            for i in range(math.ceil(line.length / 30)):
                offset = (i + .5) * line.length / math.ceil(line.length / 30)
                a, b = [line.interpolate(d) for d in (offset - 6, offset + 6)]
                if a.distance(b) < 11:
                    continue
                point = line.interpolate(offset)
                distance = math.hypot(point.x, point.y)
                if distance > 520:
                    continue
                nearest = buildings.nearest(point)
                gap = point.distance(buildings.geometries[nearest]) if nearest is not None else 15
                if gap < 4:
                    continue
                heading = round(math.degrees(math.atan2(b.x - a.x, a.y - b.y))) % 360
                # Favour continuous through-roads over pedestrian lanes by shops.
                cost = distance + (0 if layer == "main" else 115) - min(gap, 14) * 4
                candidates.append((cost, point.x, point.y, heading))
    candidates.sort()
    selected = []
    for separation in (165, 80, 35):
        for _, x, y, angle in candidates:
            if all(math.hypot(x - u, y - v) > separation for u, v, _ in selected):
                selected.append((x, y, angle))
                if len(selected) == 3:
                    break
        if len(selected) == 3:
            break
    if len(selected) != 3:
        raise ValueError(f"No suitable road starts for {place['id']}")
    transformer = Transformer.from_crs(
        f"+proj=aeqd +lat_0={place['lat']} +lon_0={place['lon']} +datum=WGS84", 4326, always_xy=True)
    starts = []
    for x, y, angle in selected:
        lon, lat = transformer.transform(x, -y)
        starts.append([round(lat, 6), round(lon, 6), angle])
    # The nearest panorama at Galata Tower is a standalone photo. Start on
    # the connected road instead, retaining the square as the last option.
    if place["id"] == "galata":
        starts.reverse()
    return starts


def generate(catalog):
    locations = {p["id"]: road_starts(p) for p in catalog}
    (ROOT / "data/roads.js").write_text("const roadStarts = " + json.dumps(locations, indent=None) + ";\n")


if __name__ == "__main__":
    catalog_js = (ROOT / "data/catalog.js").read_text(encoding="utf-8")
    generate(json.loads(catalog_js.split(" = ", 1)[1].strip().rstrip(";")))
