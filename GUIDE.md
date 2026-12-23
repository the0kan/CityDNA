# CityDNA field guide

[Open CityDNA](https://the0kan.github.io/CityDNA/?lang=en) · [Project overview](README.md) · [Method](#what-the-circles-measure) · [Data pipeline](#rebuild-or-extend-the-catalogue) · [Credits](#data-and-credits)

## Explore the atlas

Use the [live demo](https://the0kan.github.io/CityDNA/?lang=en) or download and extract the repository, then open `index.html`. The basic experience needs no build or API key. The demo links suggest English on the first visit. A saved language choice takes precedence.

**Explore** opens the neighbourhood picker, a gallery of eight cities and three pairs computed with your current metric weights. The arrows below the miniature switch between Galata, Asakusa and Jordaan. Select a model to open a match or a city photograph to browse its neighbourhoods. Open [the atlas](https://the0kan.github.io/CityDNA/?lang=en#atlas) to see all 162 cities or [Compare](https://the0kan.github.io/CityDNA/?lang=en#compare) to go straight to the maps.

## 3D tour

The aerial view streams imagery and elevation tiles. Start [over the Bosphorus](https://the0kan.github.io/CityDNA/?lang=en#3d/galata) or try [Wola](https://the0kan.github.io/CityDNA/?lang=en#3d/wola) and [Göreme](https://the0kan.github.io/CityDNA/?lang=en#3d/goreme). The Istanbul route visits Galata, Kız Kulesi, the Bosphorus Bridge and Rumeli Hisarı. Select a stop to fly there, or press Play for the route. Other cities orbit the selected neighbourhood. Select the title to search the catalogue or shuffle for another city. Favourites and comparisons stay tied to the selected neighbourhood while you fly.

Drag to pan and right-drag to rotate and tilt. Use two fingers on a touchscreen. Scroll or pinch to zoom. WASD moves the camera and Q/E turns it. Space toggles playback when the map has focus. Press 0 to return to the start. Manual movement pauses the tour. Reduced motion starts paused.

[MapLibre GL JS](https://maplibre.org/) renders [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) over [Mapzen elevation tiles on AWS](https://registry.opendata.aws/terrain-tiles/) with 1.15× relief. Shorelines and building footprints come from [OpenFreeMap](https://openfreemap.org/), OpenMapTiles and OpenStreetMap contributors. The renderer triangulates nearby roofs with [Earcut](vendor/earcut-LICENSE.txt) and samples their colour from the current aerial frame. Imagery has capture dates and coverage varies. Façades are generated, some heights are estimated and four Istanbul landmarks are modelled by hand. The default aerial view leaves generated façades off. Enable **Building models** in the information panel and zoom in to see them. The two Istanbul bridges remain visible in either mode. The measurements still use the original 600 m radius.

Your browser requests tiles from external services when the tour or homepage preview is visible. The app loads imagery at runtime. The public deployment contains no Google credentials. Review each provider’s usage rights, including the [Esri service terms](https://www.esri.com/en-us/legal/terms/web-site-service), before hosting or distributing a live version.

### Optional Google 3D viewer

The public demo links out to Google Earth. Use the local preview below for the embedded Google scene.

Select **Google 3D** in the aerial view to open the neighbourhood in [Google Earth](https://earth.google.com/web/) or use the integrated [Maps JavaScript API 3D viewer](https://developers.google.com/maps/documentation/javascript/3d/overview). Google renders its own satellite scene in a separate frame. The orbit and recenter controls affect that scene. Close the viewer to return to CityDNA.

[Photorealistic coverage](https://developers.google.com/maps/documentation/javascript/3d/coverage) varies within countries. Outside the highlighted areas Google can show imagery over terrain with no scanned buildings. For Türkiye the menu offers street photos and the Earth link instead of requesting the 3D SDK. The country check follows [Google’s coverage table](https://developers.google.com/maps/coverage) and may need updating if coverage changes.

The integrated viewer requires a billing-enabled project with **Maps JavaScript API** enabled. Review [Immersive Maps pricing](https://developers.google.com/maps/billing-and-pricing/pricing) before using it. In the local preview, use a separate browser key restricted to Maps JavaScript API and the exact displayed referrer, such as `http://127.0.0.1:8765/*`. The form keeps it in memory only until reload. Maps Embed API keys for Street View are separate. For an HTTPS deployment, inject a domain-restricted browser key into a `citydna-maps-js-key` meta tag at deployment time. Browser keys are visible to visitors. Never put unrestricted credentials in this project. The Google SDK is only requested when a configured viewer is opened.

### Local model

Open the information panel and choose **Local model**. CityDNA also uses this renderer when the aerial service is unavailable. [Three.js](vendor/three-LICENSE.txt) renders the bundled 1.52 km sample with illustrative lighting, traffic and heights. Drag to orbit, hold Shift and drag to pan, and use the sun or moon to change the lighting. Devices without WebGL 2 show the local street drawing.

![Galata at night with traffic and the main streets illuminated](docs/screenshots/tour.png)

## Compare two neighbourhoods

**Live map** displays two interactive maps. Drag each independently, zoom either to change both scales, or use the crosshair to return to its sample. The coloured circles stay at the measured locations. Panning explores the surrounding area. Pick another neighbourhood to change the score.

**Street walk** opens two independent [Mapillary viewers](https://help.mapillary.com/hc/en-us/articles/115001778705-How-to-embedding-a-Mapillary-capture-into-your-own-app) by default. Google Street View is available with the optional setup below. Use the arrows to move where connected images exist. Drag to look around a panorama. Some cameras capture only the view ahead. Each panel has restart and full-screen controls. Choose a different second neighbourhood to keep your place in the first. You can also open `index.html#walk` directly.

The images are recordings with capture dates and contributor credits in the viewer. Starting photos are near the sample centres. Routes can leave the 600 m circles and the score stays tied to the original samples. The [Google Street View link](https://developers.google.com/maps/documentation/urls/get-started#street-view-action) in each panel opens Google Maps near the sample centre in a new tab. If the embedded viewer is blocked, use the Mapillary or Google Street View link below the photo. Coverage and dates vary by provider. Exports contain the local maps and measurements.

**DNA view** renders the bundled street drawings. It opens automatically if the device is offline, WebGL is unavailable or the tile service fails. For offline use, download and extract the whole project first. Scores, previews and PNG exports always use the local data snapshot. Live street maps load over the network and can show newer features.

Use the language menu to select Turkish, Polish, English, Simplified Chinese, Hindi, Spanish, French, Bengali, Portuguese or Indonesian. CityDNA remembers the selection when local storage is available. Map labels depend on translations in the map tiles.

- Select the first neighbourhood name or open the atlas to pick a reference. The highest-ranked eligible match opens beside it.
- Select the second neighbourhood name or use the ranked list to inspect another neighbourhood. The list initially covers other cities. Choose **All cities** to include the reference city.
- In **Weights**, set each metric from 0 to 5. Zero removes it from the score. The current pair stays visible as the ranking changes.
- Zoom both maps in sync or expand a single map. **Save image** exports the pair, measurements, weights and attribution as a PNG.

## Optional Google Street View

The public site uses Mapillary where a starting image is available. You can also follow the external Google Street View link. To use the embedded Google viewer on your own machine, follow these steps.

1. Follow [Google’s setup instructions](https://developers.google.com/maps/documentation/embed/get-api-key) to enable **Maps Embed API** on a project with billing enabled. [Embed usage is free](https://developers.google.com/maps/documentation/embed/usage-and-billing). Restrict the browser key to **Maps Embed API** and the website `http://127.0.0.1:8765/*`.
2. Run `CityDNA.command` on macOS, or run `python3 tools/serve.py` from this folder with Python 3.9 or later. This opens [CityDNA](http://127.0.0.1:8765/) on your computer. Choose [Street walk](http://127.0.0.1:8765/#walk) in the top navigation. Direct file URLs lack the website referrer needed for the restricted key.
3. Select **Google Street View**, enter the restricted key and apply. The page holds it in memory until reload. Use the sliders beside the provider names to replace it. Stop the local preview with Ctrl+C in its terminal.

The two [Street View embeds](https://developers.google.com/maps/documentation/embed/embedding-map#streetview_mode) request outdoor panoramas within 35 m of points on mapped roads. [The generator](tools/starts.py) selects three separated locations per neighbourhood, favouring through-roads and avoiding mapped building footprints. It aims the camera along each road. **Another street** changes only one side. The selected photograph depends on Google’s coverage and classification. Coverage, dates and navigation vary. Switch back to Mapillary or try the external links if a panorama is unavailable.

For an HTTPS deployment, inject a `meta` element named `citydna-maps-embed-key` into the HTML head during deployment. Its `content` is a separate browser key restricted to your deployed website and Maps Embed API. This enables Google by default. Browser keys are visible to visitors in the iframe URL. Keep real keys out of version control and never use a server credential. Manual key entry is only available on the local preview.

## What the circles measure

This edition covers **329 samples in 162 cities across 45 countries**. Use the atlas country filter and search together to narrow the results. Türkiye includes 39 cities and Poland includes 14. New locations include Mardin, Sopot, Gdynia, Sarajevo, Cusco, Ottawa and Ho Chi Minh City. Other sample cities include İstanbul, London, Paris, Barcelona, Tokyo, Seoul, Singapore, New York, Toronto, Buenos Aires and Sydney.

The [centre coordinates](tools/places.csv) define a 600 m disk (roughly 1.13 km²) in a local azimuthal equidistant projection. The sample includes water. Moving the centre or changing the catalogue can change the ranking.

| Metric | Measurement |
| --- | --- |
| Street density | Kilometres of selected street centre lines within the disk per km². Includes pedestrian streets and motorways. Excludes service roads, paths and area features. |
| Junctions | Distinct OpenStreetMap nodes inside the disk with at least three neighbouring node IDs on those ways. |
| Building coverage | Share of the disk covered by the union of closed building ways. |
| Green space | Share covered by mapped parks, gardens, grass, recreation grounds, forests, woods and grassland. |
| Food & drink | Mapped cafés, restaurants, fast food, bars, pubs and ice cream venues. |
| Stops & stations | Mapped bus stops, platforms, tram stops, rail stations and halts. |

The last two metrics count tagged objects. Closed ways use their centroid and open ways use their first node. Multiple platforms can represent one station. Mapping completeness varies between cities. The extractor reads nodes and ways, skips relation-only geometry and prefilters most ways by their first node, so large polygons and long ways may be missing. The drawings simplify geometry after measurement.

### Scoring

The model computes a weighted root mean square distance using the full catalogue range of each metric. For metric *i*, the gap is the absolute difference divided by the observed maximum minus minimum.

```text
similarity = 100 × (1 − sqrt(sum(weight × gap²) / sum(weight)))
```

All six weights start at 1. Constant columns are skipped. The list sorts by the unrounded score. Filtering cities preserves the reference ranges. The radar shows each measurement divided by its catalogue maximum, with zero at the centre. The score describes similarity on these six mapped features. Street density and junctions are correlated, and neither captures the experience of walking a route.

## GitHub Pages

[CityDNA checks](.github/workflows/checks.yml) tests the site on pushes and pull requests. After the tests pass on `main`, the workflow copies the browser files, map data, fonts, assets and vendor libraries into `_site/`. GitHub Pages serves this directory under `/CityDNA/`. Screenshots, Python tools and test scripts stay in the repository.

To publish a fork, select **GitHub Actions** under **Settings → Pages → Build and deployment**, then run the workflow on `main`. Update the demo links to use the address shown by the deployment.

## Tests

Run `node --test` from the project directory with Node.js 22 or later. No package installation, network access or API keys are needed. The tests check scores across every neighbourhood pair, catalogue measurements, local drawing files, street starting points, translation keys and map loading after a failed download.

## Rebuild or extend the catalogue

The bundled [catalogue](data/catalog.js) uses BBBike city extracts and the Geofabrik Türkiye extract. Snapshot dates are 2026-12-05 and 2026-12-12. The interface displays each pair’s dates. Each map is a local script containing metre-based paths for the canvas renderer. Python is only needed to regenerate these files.

From the project directory, with Python 3.13 and at least 25 GB of free disk space, run

```sh
python3.13 -m venv .venv
.venv/bin/python -m pip install -r tools/requirements.txt
.venv/bin/python tools/extract.py .cache
.venv/bin/python tools/build.py .cache
node --test
```

Add a row to [places.csv](tools/places.csv) with a unique lowercase, URL-safe slug and an extract name from the [BBBike directory](https://download.bbbike.org/osm/bbbike/). Keep cities grouped. Run both Python commands again. The extractor reuses local PBFs. Use an empty cache folder to download a new snapshot. Upstream files change over time, so measurements from a fresh download can differ.

## Data and credits

The geographic database and derived map data in `data/` are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Extracts provided by [BBBike](https://download.bbbike.org/osm/bbbike/) and [Geofabrik](https://download.geofabrik.de/europe/turkey.html).

Live maps use [MapLibre GL JS](vendor/maplibre-LICENSE.txt) and the [OpenFreeMap](https://openfreemap.org/) Positron style with [OpenMapTiles](https://openmaptiles.org/) and [OpenStreetMap](https://www.openstreetmap.org/copyright) data. Opening Live map requests styles, map tiles and fonts from OpenFreeMap.

Street walk uses Google Street View with a configured browser key. Mapillary has saved starting images for 90 neighbourhoods. Other locations link to the public Mapillary map and Google Street View directly. The project stores [starting image IDs](data/streets.js). To update a route, choose an image in Mapillary, open Share, and copy the image key from the embed code into the entry for that neighbourhood. Store the key as a string.

[Lucide icons](lucide-LICENSE.txt) · [DM Sans](fonts/dm-sans-LICENSE.txt) · [IBM Plex Mono](fonts/ibm-plex-mono-LICENSE.txt) · [Barlow Condensed](fonts/barlow-condensed-LICENSE.txt)

The three architectural miniatures are AI-generated illustrations. The map drawings and scores use the geographic data above. City gallery photographs from [Unsplash](https://unsplash.com/license) are bundled locally.

[Paris](https://images.unsplash.com/photo-1502602898657-3e91760cbb34) · [Tokyo](https://images.unsplash.com/photo-1540959733332-eab4deabeeaf) · [New York](https://images.unsplash.com/photo-1485871981521-5b1fd3805eee) · [London](https://images.unsplash.com/photo-1513635269975-59663e0ac1ad) · [Barcelona](https://images.unsplash.com/photo-1583422409516-2895a77efded) · [Amsterdam](https://images.unsplash.com/photo-1534351590666-13e3e96b5017) · [Porto](https://images.unsplash.com/photo-1555881400-74d7acaacd8b) · [Istanbul](https://images.unsplash.com/photo-1524231757912-21f4fe3a7200)
