// Both map canvases use the same metres per pixel at their sample latitudes.
const liveMaps = new Map();
const worldMetres = 40075016.686;
const metresPerWorld = (place) => worldMetres * Math.cos((place.lat * Math.PI) / 180);
function fittedZoom(container, place) {
  const face = container.querySelector(".live-map");
  const size = Math.min(face.clientWidth, face.clientHeight);
  return Math.log2((metresPerWorld(place) * size) / (512 * 1580));
}

function styleMap(style) {
  const fills = {
    water: "#86ceff",
    building: "#dedfe7",
    park: "#afe3ac",
    landcover_wood: "#a2dbac",
    landuse_residential: "#f3f2f8",
  };
  for (const layer of style.layers) {
    if (Object.hasOwn(fills, layer.id)) layer.paint["fill-color"] = fills[layer.id];
    if (layer.id === "building") layer.paint["fill-outline-color"] = "#d6d7dc";
    if (layer.id === "highway_minor") layer.paint["line-color"] = "#fff";
    if (layer.id === "highway-name-minor") layer.minzoom = 13.6;
    if (layer.id === "highway_motorway_inner") layer.paint["line-color"] = "#ffe09d";
    if (layer.id === "background") layer.paint["background-color"] = "#f3f3f7";
    if (layer.id === "waterway") layer.paint["line-color"] = fills.water;
    if (layer.type === "symbol" && layer.layout?.["text-field"]?.[0] === "case") {
      layer.layout["text-field"] = [
        "coalesce",
        ["get", "name:" + language],
        ["get", "name"],
        ["get", "name:en"],
      ];
    }
  }
  return style;
}

function addSample(map, place, color) {
  const center = [place.lon, place.lat];
  const points = [];
  for (let i = 0; i < 120; i++) {
    const theta = (2 * Math.PI * i) / 120;
    points.push([
      place.lon + (600 * Math.cos(theta) * 360) / metresPerWorld(place),
      place.lat + (600 * Math.sin(theta) * 360) / worldMetres,
    ]);
  }
  points.push(points[0]);
  const before = map.getStyle().layers.find((layer) => layer.type === "symbol")?.id;
  map.addSource("sample", { type: "geojson", data: { type: "Polygon", coordinates: [points] } });
  map.addLayer(
    { id: "area", type: "fill", source: "sample", paint: { "fill-color": color, "fill-opacity": 0.105 } },
    before,
  );
  map.addLayer(
    {
      id: "boundary",
      type: "line",
      source: "sample",
      paint: {
        "line-color": color,
        "line-width": 1.65,
      },
    },
    before,
  );
  map.addSource("center", { type: "geojson", data: { type: "Point", coordinates: center } });
  map.addLayer({
    id: "halo",
    type: "circle",
    source: "center",
    paint: { "circle-color": color, "circle-radius": 21, "circle-opacity": 0.19 },
  });
  map.addLayer({
    id: "marker",
    type: "circle",
    source: "center",
    paint: {
      "circle-color": color,
      "circle-radius": 8,
      "circle-stroke-width": 3,
      "circle-stroke-color": "#fff",
    },
  });
}

function disposeLiveMaps(container) {
  for (const [panel, entry] of liveMaps) {
    if (!container.contains(panel)) continue;
    liveMaps.delete(panel);
    clearTimeout(entry.timer);
    entry.resize.disconnect();
    entry.map.remove();
  }
}

function fallbackMaps() {
  if (view !== "live" || atlas || landing) return;
  view = "local";
  unavailable = true;
  if (modal.open && modal.classList.contains("full")) modal.close();
  render();
}

function updateLiveScale(entry) {
  const { map, panel } = entry;
  const metres = metresPerWorld(map.getCenter()) / (512 * 2 ** map.getZoom());
  const bar = panel.querySelector(".ruler");
  const distance =
    [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000].find(
      (n) => n / metres >= 35,
    ) || 1000000;
  bar.style.width = distance / metres + "px";
  bar.textContent = distance < 1000 ? distance + " m" : distance / 1000 + " km";
  panel.querySelector('[data-action="in"]').disabled = map.getZoom() >= map.getMaxZoom() - 0.001;
  panel.querySelector('[data-action="out"]').disabled = map.getZoom() <= map.getMinZoom() + 0.001;
}

function syncZoom(entry, event) {
  updateLiveScale(entry);
  if (event.linked || entry.panel.closest("dialog")) return;
  for (const peer of liveMaps.values()) {
    if (peer === entry || peer.panel.closest("dialog")) continue;
    const offset = Math.log2(metresPerWorld(peer.place) / metresPerWorld(entry.place));
    peer.map.jumpTo({ zoom: entry.map.getZoom() + offset }, { linked: true });
  }
}

function changeLiveZoom(panel, amount) {
  const entry = liveMaps.get(panel);
  if (entry) entry.map.zoomTo(entry.map.getZoom() + amount, { duration: 220 });
}

function recenterMaps(panel) {
  const entry = liveMaps.get(panel);
  if (!entry) return;
  const { map, place } = entry;
  map.easeTo({ center: [place.lon, place.lat], zoom: fittedZoom(panel, place), duration: 300 });
}

function mountLiveMaps(container) {
  if (!navigator.onLine || !window.maplibregl) return fallbackMaps();
  for (const element of container.querySelectorAll(".live-map")) {
    const panel = element.closest(".map");
    const place = findPlace(element.dataset.id);
    let map;
    try {
      map = new maplibregl.Map({
        container: element,
        style: null,
        center: [place.lon, place.lat],
        zoom: fittedZoom(panel, place),
        minZoom: 2,
        maxZoom: 19,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        maxPitch: 0,
        touchPitch: false,
        locale: { "Map.Title": place.name + " · " + t("mapLabel") },
      });
    } catch {
      return fallbackMaps();
    }
    map.touchZoomRotate.disableRotation();
    let fit = fittedZoom(panel, place);
    const resize = new ResizeObserver(() => {
      if (!panel.isConnected) return;
      const newFit = fittedZoom(panel, place);
      map.resize();
      if (Math.abs(newFit - fit) > 0.001) {
        map.jumpTo({ zoom: map.getZoom() + newFit - fit }, { linked: true });
        fit = newFit;
      }
    });
    const entry = { panel, map, place, resize };
    liveMaps.set(panel, entry);
    resize.observe(element);
    const fail = () => {
      if (liveMaps.get(panel) === entry) fallbackMaps();
    };
    entry.timer = setTimeout(fail, 18000);
    map.on("error", (event) => {
      if (event.sourceId === "openmaptiles" || !map.getSource("openmaptiles")) {
        clearTimeout(entry.timer);
        entry.timer = setTimeout(fail, 2500);
      }
    });
    map.on("webglcontextlost", fail);
    map.on("zoom", (event) => syncZoom(entry, event));
    map.on("moveend", () => updateLiveScale(entry));
    updateLiveScale(entry);
    map.once("load", () => {
      if (!liveMaps.has(panel)) return;
      addSample(map, place, ink[Number(element.dataset.side)]);
    });
    map.on("idle", () => {
      if (!liveMaps.has(panel) || !map.getLayer("marker")) return;
      if (
        !panel.classList.contains("ready") &&
        !map.querySourceFeatures("openmaptiles", { sourceLayer: "transportation" }).length
      )
        return;
      clearTimeout(entry.timer);
      panel.classList.add("ready");
      const status = document.querySelector(".network");
      if (status && !document.querySelector(".maps .map:not(.ready)")) status.textContent = "";
    });
    map.setStyle("https://tiles.openfreemap.org/styles/positron", {
      transformStyle: (_, style) => styleMap(style),
    });
  }
}
window.addEventListener("offline", () => {
  if (view === "walk" && !atlas && !landing) render();
  else fallbackMaps();
});
window.addEventListener("online", () => {
  if (view === "walk" && !atlas && !landing) return render();
  if (!unavailable) return;
  view = "live";
  unavailable = false;
  if (landing || atlas) return;
  if (modal.open && modal.classList.contains("full")) modal.close();
  render();
});
