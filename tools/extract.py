"""Download BBBike extracts and cache nearby OSM ways and tagged nodes."""
import argparse
import csv
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.request import urlretrieve

import osmium

ROOT = Path(__file__).resolve().parents[1]
KEYS = ("building", "highway", "natural", "waterway", "landuse", "leisure",
        "railway", "amenity", "public_transport", "water", "area")


def places():
    seen = {"catalog", "roads", "streets"}
    with (ROOT / "tools/places.csv").open(encoding="utf-8") as file:
        for line, row in enumerate(csv.DictReader(file), start=2):
            slug = row["id"]
            if slug in seen or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
                raise ValueError(f"Invalid, duplicate or reserved id on line {line}: {slug}")
            seen.add(slug)
            if not re.fullmatch(r"[a-zA-Z0-9_-]+", row["extract"]):
                raise ValueError(f"Invalid extract name on line {line}")
            row["lon"], row["lat"] = float(row["lon"]), float(row["lat"])
            if not (-180 <= row["lon"] <= 180 and -85.051129 <= row["lat"] <= 85.051129):
                raise ValueError(f"Coordinates outside the Web Mercator map on line {line}")
            yield row


def extract(folder, city, sites):
    source = folder / f"{city}.osm.pbf"
    if not source.exists():
        temp = source.with_suffix(".part")
        url = ("https://download.geofabrik.de/europe/turkey-latest.osm.pbf" if city == "Turkey"
               else f"https://download.bbbike.org/osm/bbbike/{city}/{source.name}")
        urlretrieve(url, temp)
        temp.replace(source)

    with osmium.io.Reader(str(source)) as reader:
        date = reader.header().get("osmosis_replication_timestamp")[:10]

    # A generous envelope around each site keeps the projection stage small.
    west = min(p["lon"] for p in sites) - .055
    east = max(p["lon"] for p in sites) + .055
    south = min(p["lat"] for p in sites) - .035
    north = max(p["lat"] for p in sites) + .035
    records = []
    # Keep only cells near a sample when several cities share one regional file.
    cells = defaultdict(list)
    if city == "Turkey":
        for p in sites:
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    cells[int(p["lon"] * 10) + i, int(p["lat"] * 10) + j].append(p)
    objects = osmium.FileProcessor(str(source), osmium.osm.NODE | osmium.osm.WAY)
    objects.with_locations().with_filter(osmium.filter.KeyFilter(*KEYS))
    for obj in objects:
        if obj.is_node():
            if not ("amenity" in obj.tags or "public_transport" in obj.tags or
                    obj.tags.get("highway") == "bus_stop" or "railway" in obj.tags):
                continue
            loc = obj.location
        else:
            if len(obj.nodes) < 2:
                continue
            loc = obj.nodes[0].location
        if not loc.valid():
            continue
        if cells:
            nearby = cells.get((int(loc.lon * 10), int(loc.lat * 10)))
            if not nearby or not any(abs(loc.lon - p["lon"]) < .032 and
                                     abs(loc.lat - p["lat"]) < .024 for p in nearby):
                continue
        if not (west < loc.lon < east and south < loc.lat < north):
            if obj.tags.get("natural") != "coastline":
                continue
        tags = {t.k: t.v for t in obj.tags if t.k in KEYS}
        if obj.is_node():
            points = [(loc.lon, loc.lat, obj.id)]
        else:
            points = [(n.lon, n.lat, n.ref) for n in obj.nodes if n.location.valid()]
            if len(points) != len(obj.nodes):
                continue
        records.append([tags, points])

    cache = folder / f"{city}.json"
    temp = cache.with_suffix(".tmp")
    with temp.open("w") as file:
        json.dump([date, records], file, separators=(",", ":"))
    temp.replace(cache)
    print(city, date, len(records), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("cities", nargs="*")
    args = parser.parse_args()
    args.folder.mkdir(exist_ok=True, parents=True)
    by_city = defaultdict(list)
    for site in places():
        by_city[site["extract"]].append(site)
    for city in args.cities:
        if city not in by_city:
            parser.error(f"No matching extract in places.csv: {city}")
    for city in args.cities or by_city:
        extract(args.folder, city, by_city[city])
