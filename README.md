<h1 align="center">CityDNA</h1>

<p align="center">
  <strong>Where else in the world would you find a neighbourhood like yours?</strong><br>
  Compare the street patterns, buildings and green spaces of 329 neighbourhoods in 162 cities.
</p>

<p align="center">
  <a href="https://the0kan.github.io/CityDNA/?lang=en"><strong>Open the live demo ↗</strong></a>
  · <a href="https://the0kan.github.io/CityDNA/?lang=en#compare">Compare two places</a>
  · <a href="https://the0kan.github.io/CityDNA/?lang=en#3d/galata">Fly over Istanbul</a>
  · <a href="GUIDE.md">Field guide</a>
</p>

[![The CityDNA home page with a miniature of Galata and photographs of Barcelona, Tokyo, New York and Paris](docs/screenshots/home.png)](https://the0kan.github.io/CityDNA/?lang=en)

## What does a 91% match look like?

Start in **Kadıköy, Istanbul**. With equal weights, its closest match in another city is **Gràcia, Barcelona**. Inside the same 600 m radius, Kadıköy has 270 street junctions and Gràcia has 275. Their street plans look quite different. One bends around the waterfront, while the other follows a grid.

[![Kadıköy in blue and Gràcia in purple, with their six measurements and a ranked list of similar neighbourhoods](docs/screenshots/comparison.png)](https://the0kan.github.io/CityDNA/?lang=en#compare)

Green space tells a different story. It covers **5.8%** of the Kadıköy sample and **0.8%** of Gràcia.

**Try it yourself.** [Open Compare](https://the0kan.github.io/CityDNA/?lang=en#compare), choose **Weights**, move **Green space** from 1 to 5 and select **Apply**. The two maps stay in place, but the ranking changes.

| What matters most to you? | Top match for Kadıköy | Similarity |
| --- | --- | ---: |
| All six measures equally | Gràcia · Barcelona, Spain | 91.1% |
| Green space at 5× | Binnenstad · Groningen, Netherlands | 91.9% |
| Building coverage at 5× | Saint-Michel · Bordeaux, France | 92.1% |

Each row starts with the other weights set to 1. Select the new top result to see its map, or [open a sample PNG export](docs/screenshots/export.png).

## Two ways to see Istanbul in 3D

| [Fly over the Bosphorus ↗](https://the0kan.github.io/CityDNA/?lang=en#3d/galata) | [Explore Galata after dark ↗](GUIDE.md#local-model) |
| --- | --- |
| [![Aerial tour over the Bosphorus Bridge with the four route stops](docs/screenshots/aerial.png)](docs/screenshots/aerial.png) | [![Local 3D model of Galata with illuminated roads and traffic](docs/screenshots/tour.png)](docs/screenshots/tour.png) |
| Press **Play** to follow the four stops. Drag to leave the route, then press **0** to return. | Open **ⓘ → Local model** to orbit the buildings and switch between day and night. Heights and traffic are illustrative. |

The aerial view combines satellite imagery with terrain. The local model builds the scene from the same street and building outlines used in the comparison. Try the hills of [Göreme](https://the0kan.github.io/CityDNA/?lang=en#3d/goreme) or the streets of [Wola, Warsaw](https://the0kan.github.io/CityDNA/?lang=en#3d/wola).

## From the atlas to the street

<p align="center">
  <a href="https://the0kan.github.io/CityDNA/?lang=en#atlas"><img src="docs/screenshots/phone-atlas.png" width="31%" alt="Mobile atlas showing three neighbourhoods in Tokyo"></a>
  <a href="https://the0kan.github.io/CityDNA/?lang=en#compare"><img src="docs/screenshots/phone-compare.png" width="31%" alt="Stacked neighbourhood maps in DNA view on a phone"></a>
  <a href="docs/screenshots/phone-chart.png"><img src="docs/screenshots/phone-chart.png" width="31%" alt="Mobile radar chart comparing streets, junctions, buildings, greenery, dining and transit"></a>
</p>

- **[Atlas](https://the0kan.github.io/CityDNA/?lang=en#atlas)** covers 45 countries. Search by city or neighbourhood, filter by country and save favourites on your device.
- **[Compare](https://the0kan.github.io/CityDNA/?lang=en#compare)** keeps the two live maps at matching scales. Switch to **DNA view** for the measured street plans or **Radar chart** for a six-axis profile.
- **[Street walk](https://the0kan.github.io/CityDNA/?lang=en#walk)** opens side-by-side photo viewers. The demo has Mapillary starting images for 90 neighbourhoods and external Street View links. Photo dates and availability vary.

The interface supports English, Turkish, Polish, Spanish, French, Portuguese, Simplified Chinese, Hindi, Bengali and Indonesian.

## How the score works

Each sample covers approximately **1.13 km²**. The catalogue records street length per km², junction count, building coverage, green space, food and drink venues, and transit stops. Panning a map leaves the measurement circle in place.

For each measure, CityDNA divides the difference between the two places by the full catalogue range. A weight of zero excludes that measure.

```text
similarity = 100 × (1 − √(Σ(weight × gap²) / Σ(weight)))
```

A score of 100 means the selected measurements agree. Two places can still have different street layouts, cultures and daily rhythms. OpenStreetMap coverage also varies by city. See the [measurement rules and limitations](GUIDE.md#what-the-circles-measure).

## Run locally

[![CityDNA checks](https://github.com/the0kan/CityDNA/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/the0kan/CityDNA/actions/workflows/checks.yml)

[Download the ZIP](https://github.com/the0kan/CityDNA/archive/refs/heads/main.zip), extract it and open `index.html`. The bundled drawings, rankings and local 3D models work offline. For a local web server, run the following commands with Python 3.9 or later.

```sh
git clone https://github.com/the0kan/CityDNA.git
cd CityDNA
python3 tools/serve.py
```

[Open the local preview in English](http://127.0.0.1:8765/?lang=en). No build step or API key is required. The optional [Google 3D](GUIDE.md#optional-google-3d-viewer) and [Street View](GUIDE.md#optional-google-street-view) integrations use separate browser keys.

### Inside the project

| Component | Implementation |
| --- | --- |
| [Data pipeline](GUIDE.md#rebuild-or-extend-the-catalogue) | Python, pyosmium, Shapely and pyproj turn OpenStreetMap extracts into measurements and vector drawings. |
| [Matching](model.js) | JavaScript ranks the catalogue in the browser as you change the weights. |
| [Maps](maps.js) and [exports](export.js) | Canvas 2D draws the saved geometry. MapLibre GL JS renders the [interactive maps](live.js). |
| [Aerial tour](aerial.js) and [local model](city-model.js) | MapLibre renders terrain and imagery. Three.js renders the local geometry with WebGL 2. |
| [Tests and deployment](.github/workflows/checks.yml) | Run `node --test` with Node.js 22 or later. GitHub Actions checks every push and publishes passing changes from `main` to GitHub Pages. |

## Data and credits

Geographic data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Extracts by BBBike and Geofabrik. Live maps use OpenFreeMap and OpenMapTiles. Aerial imagery by Esri and its contributors, with Mapzen terrain on AWS.

City photographs come from Unsplash. The three homepage miniatures are AI-generated illustrations. [Full credits, photo sources and licences](GUIDE.md#data-and-credits).
