const app = document.querySelector("#app");
const modal = document.querySelector("#modal");
const model = makeModel(catalog);
const cityCount = new Set(catalog.map((place) => place.city)).size;
const cityAliases = {
  "Den Haag": "The Hague Lahey Haga",
  Brugge: "Bruges",
  "Ho Chi Minh City": "Saigon Saygon",
  Sarajevo: "Saraybosna",
  Göteborg: "Gothenburg",
  İzmit: "Kocaeli",
  Şanlıurfa: "Urfa",
  Malmö: "Malmo",
  Düsseldorf: "Dusseldorf",
  "New Orleans": "NOLA",
  "Ciudad de México": "Mexico City Meksiko",
  "New Delhi": "Yeni Delhi Delhi",
  Washington: "Washington DC",
  München: "Munich Münih Monachium",
  Köln: "Cologne Kolonya",
  Genève: "Geneva Cenevre",
  Bruxelles: "Brussels Brüksel Bruksela",
  Antwerpen: "Antwerp Anvers",
  Torino: "Turin",
  Zürich: "Zurich Zürih",
  Marseille: "Marsilya",
  Sofia: "Sofya",
  Rīga: "Riga",
  Łódź: "Lodz",
  "Cape Town": "Cape Town Kaapstad",
  Warszawa: "Warsaw Varşova",
  Lisboa: "Lisbon Lizbon",
  København: "Copenhagen Kopenhag",
  Budapest: "Budapeşte",
  Barcelona: "Barselona",
  Kraków: "Krakow Cracow Krakau",
  Praha: "Prague Prag Praga",
  Wien: "Viyana Vienna Vienne Viena",
  London: "Londra Londres Londyn",
  Paris: "Paryż París",
  Stockholm: "Sztokholm",
  Tokyo: "Tokio 東京",
  Seoul: "Seul 서울",
  Singapore: "Singapur Singapour",
  "New York": "New York City NYC Nowy Jork Nueva York",
  İstanbul: "Istanbul Stambuł Estambul",
  Dublin: "Baile Átha Cliath",
};
const defaults = [1, 1, 1, 1, 1, 1];
let weights = [...defaults];
let origin = catalog[0];
let target = model.rank(origin, weights).find((r) => r.place.city !== origin.city).place;
let zoom = 1;
// Demo links can suggest a first language without overwriting a visitor's choice.
const suggestedLanguage = new URLSearchParams(location.search).get("lang");
let language = Object.hasOwn(languages, suggestedLanguage) ? suggestedLanguage : "tr";
try {
  const saved = localStorage.getItem("citydna.language");
  if (Object.hasOwn(languages, saved)) language = saved;
} catch {
  /* Local storage may be disabled for file URLs. */
}
let view = location.hash === "#walk" ? "walk" : navigator.onLine ? "live" : "local";
let unavailable = view === "local";

const requestedTour = () =>
  location.hash.startsWith("#3d/") && catalog.find((p) => p.id === location.hash.slice(4));
let landing = !requestedTour() && !["#walk", "#compare", "#atlas"].includes(location.hash);
let atlas = location.hash === "#atlas";
let atlasSearch = "";
const route = () =>
  landing
    ? ""
    : atlas
      ? "#atlas"
      : view === "tour"
        ? "#3d/" + origin.id
        : view === "walk"
          ? "#walk"
          : "#compare";
function enterTour(place) {
  landing = atlas = unavailable = false;
  view = "tour";
  if (place !== origin) {
    setOrigin(place);
    zoom = 1;
  }
}
function enterComparison() {
  if (view === "walk" || view === "tour") {
    view = navigator.onLine ? "live" : "local";
    unavailable = view === "local";
  }
  landing = atlas = false;
}
window.addEventListener("hashchange", () => {
  if (modal.open) modal.close();
  if (requestedTour()) enterTour(requestedTour());
  else if (location.hash === "#compare") enterComparison();
  else {
    atlas = location.hash === "#atlas";
    landing = !atlas && location.hash !== "#walk";
    if (!atlas && !landing) {
      view = "walk";
      unavailable = false;
    }
  }
  render();
  window.scrollTo(0, 0);
});
let region = "";
const starts = new Map();
let otherCities = true;
let picking = 0;
const t = (key) => messages[language][key];
const symbol = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24"
  stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true">${glyphs[name]}</svg>`;
const iconButton = (action, name, label, attrs = "") =>
  `<button data-action="${action}" title="${label}" aria-label="${label}" ${attrs}>${symbol(name)}</button>`;
const metricIcons = ["route", "waypoints", "building-2", "trees", "coffee", "tram-front"];
const metricNames = () => t("metrics");
const shortNames = () => t("axes");
const country = (p) => new Intl.DisplayNames([language], { type: "region" }).of(p.country);
const locationText = (p) => p.city + ", " + country(p);
const pct = (n) =>
  new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 1 }).format(n / 100);
function valueText(value, i) {
  const num = value.toLocaleString(language);
  if (i === 0) return num + " km/km²";
  return i === 2 || i === 3 ? pct(value) : num;
}
const preview = (p) => `<canvas class="preview" data-id="${p.id}" aria-hidden="true"></canvas>`;
const label = (p) => `<span class="place"><strong>${p.name}</strong><small>${locationText(p)}</small></span>`;
const sourceLink =
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
const findPlace = (id) => catalog.find((p) => p.id === id);
const ranking = () => model.rank(origin, weights).filter((r) => !otherCities || r.place.city !== origin.city);

function renderFrame() {
  const screen = landing
    ? "home"
    : atlas
      ? "atlas"
      : view === "tour"
        ? "tour"
        : view === "walk"
          ? "walk"
          : "compare";
  document.documentElement.lang = language;
  document.body.dataset.screen = screen;
  app.className = landing
    ? "landing"
    : atlas
      ? "page atlas"
      : view === "tour"
        ? "tour-page"
        : "wrap workspace";
  document.title =
    "CityDNA · " +
    (landing
      ? copy(0)
      : atlas
        ? t("atlas")
        : view === "tour"
          ? tr3(0) + " · " + origin.name
          : origin.name + " × " + target.name);
  const links = [
    ["home", copy(0)],
    ["compare", t("compare")],
    ["tour", tr3(0)],
    ["walk", t("walk")],
    ["atlas", t("atlas")],
  ];
  document.querySelector("#header").innerHTML = `
      <button class="wordmark" data-action="home"><img src="logo.svg?v=5" width="32" height="32" alt="">CityDNA</button>
      <nav id="navigation">${links.map(([action, title]) => `<button data-action="${action}" ${screen === action ? 'aria-current="page"' : ""}>${title}</button>`).join("")}</nav>
      <div class="utilities">
        ${iconButton("search", "search", t("search"))}
        ${iconButton("saved", "heart", tr3(2), favourites.size ? 'class="marked"' : "")}
        <button data-action="language" aria-label="${t("language")} · ${languages[language]}">${symbol("globe", 17)}${language.toUpperCase()}${symbol("chevron-down", 14)}</button>
        <button data-action="menu" aria-label="${copy(0)}" aria-expanded="false" aria-controls="navigation">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 7h16M2 13h16"/></svg></button>
      </div>`;
  document.querySelector("#footer").innerHTML =
    `<span>${sourceLink} · <a href="https://download.bbbike.org/osm/bbbike/" target="_blank" rel="noopener">BBBike</a> · <a href="https://download.geofabrik.de/europe/turkey.html" target="_blank" rel="noopener">Geofabrik</a></span>
    <button data-action="method">${t("help")}</button>
    <span>${t("measurements")} · ${[...new Set(screen === "tour" ? [origin.date] : [origin.date, target.date])].join(" / ")} · 600 m</span>`;
}

function placeSelector(place, side, large = false) {
  return `<button class="selector" data-action="pick" data-side="${side}" ${large ? "disabled" : ""}>
      <span class="pin">${symbol("map-pin", 22)}</span>
      <span class="place">
        <strong class="${place.name.length > 12 ? "long" : ""}">${place.name}${large ? "" : symbol("chevron-down", 21)}</strong>
        <small>${locationText(place)}</small>
      </span>
    </button>`;
}

// A deployed site can inject a domain-restricted browser key at build time.
// Only the local preview offers manual entry. Never collect visitor keys.
const localPreview = ["localhost", "127.0.0.1"].includes(location.hostname);
const hostedKey =
  location.protocol === "https:"
    ? document.querySelector('meta[name="citydna-maps-embed-key"]')?.content.trim()
    : "";
let googleKey = hostedKey || "";
let useGoogle = Boolean(googleKey);

function streetToolbar() {
  return `<div class="walk-bar">
    <div class="providers">
      <button data-action="google" aria-pressed="${useGoogle}">Google Street View</button>
      <button data-action="mapillary" aria-pressed="${!useGoogle}">Mapillary</button>
      ${localPreview && googleKey ? iconButton("google-settings", "sliders-horizontal", "Maps Embed API") : ""}
    </div>
    <p class="walk-hint">${symbol("compass", 16)}${t("walkHint")}</p>
  </div>`;
}

function googleSetup() {
  const setupLink = `<a href="https://developers.google.com/maps/documentation/embed/get-api-key" target="_blank" rel="noopener">Google Maps Embed API ${symbol("arrow-up-right", 14)}</a>`;
  const content = localPreview
    ? `<form id="google-setup" autocomplete="off">
        <p>${t("googleKeyHelp")}</p><code>${location.origin}/*</code>
        <label>Maps Embed API key
          <input type="password" required autocomplete="off" spellcheck="false" pattern="[A-Za-z0-9_\\-]{20,128}" maxlength="128">
        </label>
        <div class="actions">${setupLink}<button class="button primary" type="submit">${t("apply")}</button></div>
      </form>`
    : `<p>${t("googleLocal")}</p>${setupLink}`;
  showModal("Google Street View", content, "google-setup");
  modal.querySelector("input")?.focus();
}

modal.addEventListener("submit", (event) => {
  if (!localPreview || event.target.id !== "google-setup") return;
  event.preventDefault();
  googleKey = event.target.querySelector("input").value.trim();
  useGoogle = true;
  modal.close();
  render();
});

function streetPanel(place, side) {
  const key = streetImages[place.id];
  const index = starts.get(place.id) || 0;
  const [lat, lon, heading] = roadStarts[place.id][index];
  const streetUrl =
    "https://www.google.com/maps/@?" +
    new URLSearchParams({
      api: "1",
      map_action: "pano",
      viewpoint: `${lat},${lon}`,
      heading,
    });
  const mapillaryUrl = key
    ? "https://www.mapillary.com/app/?pKey=" + key
    : `https://www.mapillary.com/app/?lat=${lat}&lng=${lon}&z=17`;
  const viewerUrl = useGoogle
    ? "https://www.google.com/maps/embed/v1/streetview?" +
      new URLSearchParams({
        key: googleKey,
        location: `${lat},${lon}`,
        heading,
        pitch: "0",
        radius: "35",
        source: "outdoor",
        language: language === "zh" ? "zh-CN" : language,
      })
    : "https://www.mapillary.com/embed?map_style=Mapillary%20light&image_key=" +
      key +
      "&x=0.5&y=0.5&style=photo";
  const available = (useGoogle || key) && navigator.onLine;
  return `<section class="map street side${side}" data-id="${place.id}">
    <div class="street-head">
      ${placeSelector(place, side)}
      <div class="street-tools">
        ${available ? iconButton("restart", "rotate-ccw", t("restartWalk")) + iconButton("fullscreen", "expand", t("fullScreen")) : ""}
      </div>
    </div>
    <div class="street-photo">
      ${
        available
          ? `<iframe title="${place.name} · ${useGoogle ? "Google Street View" : "Mapillary"}" src="${viewerUrl}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
          : `<div class="street-empty"><canvas class="preview" data-id="${place.id}" aria-hidden="true"></canvas>
          <span role="status">${t(navigator.onLine ? "noStreet" : "needInternet")}</span>
          ${navigator.onLine ? `<a href="${streetUrl}" target="_blank" rel="noopener">${t("googleView")} ${symbol("arrow-up-right", 16)}</a>` : ""}
          </div>`
      }
    </div>
    <div class="street-links">
      ${useGoogle && available ? `<button class="next-street" data-action="next-street">${symbol("route", 16)}${t("nextStreet")}<span>${index + 1}/${roadStarts[place.id].length}</span></button>` : ""}
      ${!useGoogle ? `<a href="${mapillaryUrl}" target="_blank" rel="noopener">Mapillary ${symbol("arrow-up-right", 14)}</a>` : ""}
      <a class="google-link" href="${streetUrl}" target="_blank" rel="noopener" aria-label="${place.name} · ${t("googleView")}">Google Street View ${symbol("arrow-up-right", 14)}</a>
    </div>
  </section>`;
}

function mapPanel(place, side, large = false) {
  if (view === "walk") return streetPanel(place, side);
  const live = view === "live";
  return `<section class="map side${side}">
    <div class="map-head">${placeSelector(place, side, large)}</div>
    <div class="map-face">
    ${live ? '<div class="live-map" data-side="' + side + '" data-id="' + place.id + '"></div>' : ""}
    <canvas class="map-art" data-id="${place.id}" data-side="${side}" role="img"
      aria-label="${place.name} · ${t("mapLabel")}"></canvas>
    <div class="map-controls">
      ${iconButton("out", "minus", t("zoomOut"))}
      ${iconButton("in", "plus", t("zoomIn"))}
      ${live ? iconButton("recenter", "locate-fixed", t("recenter")) : ""}
    </div>
    ${live ? '<div class="credits"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · ' + sourceLink + "</div>" : ""}
    <div class="corner">${large ? "" : heart(place)}<span class="ruler"></span>
      ${
        large
          ? iconButton("close", "x", t("close"))
          : iconButton("expand", "maximize-2", t("expand"), `data-side="${side}"`)
      }
    </div>
    </div>
  </section>`;
}

function similarity() {
  const score = Math.round(model.score(origin, target, weights));
  return `<div class="score" aria-live="polite">
    <svg viewBox="0 0 160 160" aria-hidden="true">
      <defs><linearGradient id="matchColor" x1="0%" y1="0%" x2="95%" y2="100%">
      <stop stop-color="#147aff"/><stop offset="1" stop-color="#9852ee"/></linearGradient></defs>
      <circle cx="80" cy="80" r="72" stroke="#f0f1f6"/>
      <circle cx="80" cy="80" r="72" pathLength="100" stroke="url(#matchColor)" stroke-dasharray="${score} 100" transform="rotate(-90 80 80)" stroke-linecap="round"/>
    </svg>
    <strong>${pct(score)}</strong><span>${t("similarity")}</span>
  </div>`;
}

function profile() {
  return `<section class="panel profile">
    <div class="panel-title"><h2>${t("profile")}</h2>
      <button class="button" data-action="weights">${symbol("sliders-horizontal", 16)}${t("weights")}</button>
    </div>
    <div class="profile-content">
      <div class="summary">${similarity()}
      <button class="chart-toggle" data-action="chart">${symbol("chart-no-axes-column", 16)}${t("chart")}${symbol("chevron-right", 13)}</button></div>
      <table>
        <thead><tr><th>${t("metric")}</th>
          <th><i class="dot a"></i>${origin.name}</th><th><i class="dot b"></i>${target.name}</th>
        </tr></thead>
        <tbody>${metricNames()
          .map(
            (metric, i) => `<tr>
          <th><span>${symbol(metricIcons[i], 16)}${metric}</span></th>
          ${[origin, target].map((p) => `<td>${valueText(p.values[i], i)}<div class="track"><div style="width:${(100 * p.values[i]) / (model.limits[i].max || 1)}%"></div></div></td>`).join("")}
        </tr>`,
          )
          .join("")}</tbody>
      </table>
    </div>
  </section>`;
}

function radar() {
  const axis = (i, radius) => {
    const angle = (i * Math.PI) / 3;
    return [155 + radius * Math.sin(angle), 135 - radius * Math.cos(angle)];
  };
  const labels = shortNames();
  const hexagon = (radius) => labels.map((_, i) => axis(i, radius)).join(" ");
  const grid = [20, 40, 60, 80, 100]
    .map((r) => `<polygon points="${hexagon(r)}" fill="none" stroke="#dcdce4"/>`)
    .join("");
  const spokes = labels
    .map((text, i) => {
      const [x, y] = axis(i, 100);
      const [tx, ty] = axis(i, i % 3 === 0 ? 120 : 111);
      const anchor = i % 3 === 0 ? "middle" : i < 3 ? "start" : "end";
      return `<path d="M155 135L${x} ${y}" stroke="#dcdce4"/>
      <text x="${tx}" y="${ty + 4}" text-anchor="${anchor}">${text}</text>`;
    })
    .join("");
  const plots = [origin, target]
    .map((p, side) => {
      const vertices = p.values.map((v, i) => axis(i, (100 * v) / (model.limits[i].max || 1)));
      return `<polygon points="${vertices.join(" ")}" fill="${ink[side]}" fill-opacity=".13"
      stroke="${ink[side]}" stroke-width="2.2" stroke-linejoin="round"/>
      ${vertices.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${ink[side]}" stroke="white"/>`).join("")}`;
    })
    .join("");
  return `<svg viewBox="-12 0 334 270" aria-hidden="true">${grid + spokes + plots}</svg>`;
}

function matches() {
  return `<section class="panel matches">
    <div class="panel-title"><h2>${t("matches")}</h2>
    <button data-action="filter" class="button">${t(otherCities ? "other" : "all")}${symbol("chevron-down", 15)}</button></div>
    <div class="ranking">${ranking()
      .map(
        ({ place, score }) => `
      <button data-action="match" data-id="${place.id}" aria-pressed="${place === target}">
        ${preview(place)}${label(place)}
        <strong class="percent">${pct(Math.round(score))}</strong>${symbol("chevron-right", 16)}
      </button>`,
      )
      .join("")}</div>
  </section>`;
}

function compare() {
  const live = view === "live";
  const walking = view === "walk";
  return `<h1 class="sr-only">${t("title")}</h1>
    <div class="commandbar">
      ${
        walking
          ? streetToolbar()
          : `<div class="switcher">
        <button data-action="live" aria-pressed="${live}">${symbol("map", 16)}${t("live")}</button>
        <button data-action="local" aria-pressed="${view === "local"}">${symbol("layers", 16)}${t("local")}</button>
      </div>`
      }
      <div class="commands">${walking ? "" : `<button data-action="tour" title="${tr3(0)}">${symbol("cube")}<span>${tr3(0)}</span></button>`}${iconButton("method", "circle-help", t("help"))}
        <button data-action="download" title="${walking ? t("mapExport") : t("save")}" aria-label="${t("save")}">${symbol("download", 17)}<span>${t("save")}</span></button>
      </div>
    </div>
    <div class="network" role="status">${unavailable ? t("offline") : live ? t("loading") : ""}</div>
    <div class="maps${walking ? " walking" : ""}">
      ${mapPanel(origin, 0)}${mapPanel(target, 1)}
      <div class="between">
        ${iconButton("swap", "arrow-left-right", t("swap"))}
      </div>
    </div>
    <div class="analysis">${profile()}${matches()}</div>`;
}

// A change on one side must not restart the walk on the other side.
function refreshStreetPair() {
  for (const [side, place] of [origin, target].entries()) {
    const panel = app.querySelector(".street.side" + side);
    if (panel.dataset.id !== place.id) {
      panel.querySelectorAll(".preview").forEach((el) => visibleMaps.unobserve(el));
      panel.outerHTML = streetPanel(place, side);
      mountMaps(app.querySelector(".street.side" + side));
    }
  }
  app.querySelectorAll(".analysis .preview").forEach((el) => visibleMaps.unobserve(el));
  app.querySelector(".analysis").innerHTML = profile() + matches();
  mountMaps(app.querySelector(".analysis"));
}

function render(keepWalk = false) {
  releaseTour();
  releaseTour = () => {};
  disposeLiveMaps(app);
  renderFrame();
  if (keepWalk && view === "walk" && !atlas && app.querySelector(".walking")) return refreshStreetPair();
  visibleMaps.disconnect();
  mapSize.disconnect();
  if (landing) {
    app.innerHTML = discover();
    bindDiscover();
    mountMaps(app);
    mountTour(true);
    return;
  }
  if (!atlas && view === "tour") {
    app.innerHTML = tourScreen();
    mountTour();
    return;
  }
  app.innerHTML = atlas
    ? `<div class="heading"><h1>${t("atlas")}</h1>
    <span>${cityCount} ${t("cities")} · ${catalog.length} ${t("areas")}</span></div>
    <div class="atlas-tools">${searchBox()}<select aria-label="${t("country")}" id="region">
    <option value="">${t("countries")}</option>
    ${[...new Map(catalog.map((p) => [p.country, country(p)]))]
      .sort((a, b) => a[1].localeCompare(b[1], language))
      .map(([code, name]) => `<option value="${code}" ${code === region ? "selected" : ""}>${name}</option>`)
      .join("")}
    </select></div><div class="grid" id="results"></div>`
    : compare();
  if (atlas) {
    app.querySelector("input").value = atlasSearch;
    showPlaces(atlasSearch);
  } else {
    mountMaps(app);
    if (view === "live") mountLiveMaps(app);
  }
  updateZoom();
}

function searchBox() {
  return `<label class="search">${symbol("search")}<input type="search" autocomplete="off"
    placeholder="${t("search")}"
    aria-label="${t("search")}"></label>`;
}
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i")
    .replaceAll("ø", "o")
    .replaceAll("ł", "l");
function showPlaces(query) {
  const el = document.getElementById("results");
  const search = normalize(query.trim());
  const searchWords = search.split(/\s+/);
  const places = catalog.filter((p) => {
    if (atlas && region && p.country !== region) return false;
    const words = normalize([p.name, locationText(p), cityAliases[p.city] || "", p.country].join(" "));
    return searchWords.every((word) => words.includes(word));
  });
  if (atlas) {
    atlasSearch = query;
    document.querySelector(".heading span").textContent =
      new Set(places.map((p) => p.city)).size + " " + t("cities") + " · " + places.length + " " + t("areas");
    places.sort((a, b) => a.city.localeCompare(b.city, language));
  }
  el.querySelectorAll("canvas").forEach((canvas) => visibleMaps.unobserve(canvas));
  const choice = (p) => `<button data-action="select" data-id="${p.id}"
      ${!atlas && picking && p === origin ? "disabled" : ""}>
      ${preview(p)}${atlas ? `<strong>${p.name}</strong>` : label(p)}${symbol("chevron-right", 17)}
    </button>`;
  if (atlas) {
    const groups = new Map();
    for (const place of places) {
      if (!groups.has(place.city)) groups.set(place.city, []);
      groups.get(place.city).push(place);
    }
    el.innerHTML = [...groups]
      .map(([city, items]) => {
        const image = groups.size === 1 && destinations.find(([, id]) => findPlace(id).city === city);
        return `<section class="city-group ${image ? "feature" : ""}">
      <h2>${image ? `<img src="assets/${image[0]}.webp" alt="">` : ""}${city}<small>${country(items[0])}</small></h2>
      <div>${items.map(choice).join("")}</div></section>`;
      })
      .join("");
  } else el.innerHTML = places.map(choice).join("");
  if (!places.length) el.innerHTML = `<p>${t("empty")}</p>`;
  mountMaps(el);
}

function showModal(title, content, type = "") {
  modal.className = type;
  modal.innerHTML = `<div class="panel-title"><h2 id="modal-heading">${title}</h2>
    ${iconButton("close", "x", t("close"))}</div>${content}`;
  modal.showModal();
  modal.scrollTop = 0;
  if (type === "full") modal.querySelector(".corner button").focus();
  if (modal.querySelector("input[type=search]")) modal.querySelector("input").focus();
}

function updateZoom() {
  if (view !== "local") return;
  document.querySelectorAll('[data-action="in"]').forEach((b) => (b.disabled = zoom >= 2.5));
  document.querySelectorAll('[data-action="out"]').forEach((b) => (b.disabled = zoom <= 1));
}

function setOrigin(place) {
  origin = place;
  target = ranking()[0].place;
}

function openWeights() {
  showModal(
    t("weightTitle"),
    `
    <p>${t("weightHelp")}</p>
    <div class="sliders">${metricNames()
      .map(
        (name, i) => `<label>${name}
      <input type="range" min="0" max="5" value="${weights[i]}"><output>${weights[i]}</output></label>`,
      )
      .join("")}</div>
    <div class="actions"><button class="button" data-action="reset">${t("reset")}</button>
      <button class="button primary" data-action="apply">${t("apply")}</button></div>`,
  );
}

function method() {
  showModal(
    t("help"),
    `<div class="method">
    <h3>${t("radius")} · 600 m</h3><p>${t("coverage")}</p>
    <h3>${t("similarity")}</h3><p>${t("formula")}</p>
    <h3>${t("profile")}</h3><p>${t("caveat")}</p>
    <h3>${t("measurements")}</h3>
    ${[origin, target].map((p) => `<a href="https://www.openstreetmap.org/#map=16/${p.lat}/${p.lon}" target="_blank" rel="noopener">${p.name} · ${p.date} ${symbol("arrow-up-right", 14)}</a>`).join("")}
    <p>${sourceLink} · ODbL 1.0 · BBBike</p></div>`,
  );
}

document.addEventListener("change", (e) => {
  if (e.target.id !== "region") return;
  region = e.target.value;
  showPlaces(app.querySelector(".search input").value);
});
document.addEventListener("input", (e) => {
  if (e.target.type === "search") showPlaces(e.target.value);
  if (e.target.type === "range") {
    e.target.nextElementSibling.value = e.target.value;
    modal.querySelector('[data-action="apply"]').disabled = !readWeights().some(Boolean);
  }
});
const readWeights = () => Array.from(modal.querySelectorAll("input[type=range]"), (input) => +input.value);
modal.addEventListener("click", (e) => {
  if (e.target === modal && !modal.matches(":hover")) modal.close();
});
modal.addEventListener("close", () => {
  if (modal.open) return;
  disposeLiveMaps(modal);
  modal.querySelectorAll("canvas").forEach((c) => {
    mapSize.unobserve(c);
    visibleMaps.unobserve(c);
  });
  modal.replaceChildren();
});

function toggleMenu(open) {
  document.getElementById("navigation").classList.toggle("open", open);
  document.querySelector('[data-action="menu"]').setAttribute("aria-expanded", String(open));
  if (open) document.querySelector("#navigation button").focus({ preventScroll: true });
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.querySelector("#navigation.open")) {
    toggleMenu(false);
    document.querySelector('[data-action="menu"]').focus();
  }
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (button?.dataset.action !== "menu") toggleMenu(false);
  if (!button) return;
  const { action, side, id } = button.dataset;
  const previous = route();
  switch (action) {
    case "tour":
      enterTour(id ? findPlace(id) : landing ? findPlace(miniatures[sceneIndex]) : origin);
      break;
    case "saved":
      return savedPlaces();
    case "favourite":
      return toggleFavourite(button);
    case "saved-select":
      if (view === "tour" && !landing && !atlas) enterTour(findPlace(id));
      else {
        enterComparison();
        setOrigin(findPlace(id));
        zoom = 1;
      }
      break;
    case "random": {
      const pool = catalog.filter((p) => p.city !== origin.city);
      const place = pool[Math.floor(Math.random() * pool.length)];
      if (view === "tour" && !landing && !atlas) enterTour(place);
      else {
        enterComparison();
        setOrigin(place);
        zoom = 1;
      }
      break;
    }
    case "menu":
      toggleMenu(button.getAttribute("aria-expanded") !== "true");
      return;
    case "next":
    case "prev":
      return turnScene(action === "next" ? 1 : -1);
    case "forward":
    case "backward":
      return browseCities(action === "forward" ? 1 : -1);
    case "home":
      landing = true;
      atlas = false;
      break;
    case "pair":
      origin = findPlace(id);
      target = findPlace(button.dataset.target);
      zoom = 1;
      enterComparison();
      break;
    case "compare":
      if (!atlas && !landing && view !== "walk" && view !== "tour") return window.scrollTo(0, 0);
      enterComparison();
      break;
    case "destination":
    case "atlas":
      region = "";
      atlasSearch = action === "destination" ? findPlace(id).city : "";
      landing = false;
      atlas = true;
      break;
    case "language":
      return showModal(
        t("language"),
        `<div class="languages">${Object.entries(languages)
          .map(
            ([code, name]) =>
              `<button data-action="locale" data-id="${code}" lang="${code}" aria-pressed="${language === code}">${name}${language === code ? symbol("check") : ""}</button>`,
          )
          .join("")}</div>`,
      );
    case "locale":
      language = id;
      try {
        localStorage.setItem("citydna.language", language);
      } catch {
        /* Session only. */
      }
      break;
    case "google-settings":
      return googleSetup();
    case "google":
    case "mapillary": {
      const next = action === "google";
      if (next && !googleKey) return googleSetup();
      if (useGoogle === next) return;
      useGoogle = next;
      break;
    }
    case "next-street": {
      const current = button.closest(".street");
      const place = findPlace(current.dataset.id);
      const side = Number(current.classList.contains("side1"));
      starts.set(place.id, ((starts.get(place.id) || 0) + 1) % roadStarts[place.id].length);
      // Keep the fullscreen container and the other panorama alive.
      const content = document.createElement("template");
      content.innerHTML = streetPanel(place, side);
      const fresh = content.content.firstElementChild;
      current.replaceChildren(...fresh.children);
      current.querySelector(".next-street").focus({ preventScroll: true });
      return;
    }
    case "restart": {
      const frame = button.closest(".street").querySelector("iframe");
      frame.src = frame.src;
      return;
    }
    case "fullscreen": {
      const panel = button.closest(".street");
      if (document.fullscreenElement) return document.exitFullscreen();
      const openViewer = () =>
        window.open(
          panel.querySelector(useGoogle ? ".google-link" : ".street-links a").href,
          "_blank",
          "noopener",
        );
      if (!panel.requestFullscreen) return openViewer();
      return panel.requestFullscreen().catch(openViewer);
    }
    case "live":
    case "walk":
    case "local":
      if (!landing && !atlas && view === action && !unavailable) return;
      landing = atlas = false;
      view = action;
      unavailable = false;
      zoom = 1;
      break;
    case "swap":
      [origin, target] = [target, origin];
      break;
    case "search":
      if (atlas) {
        const input = app.querySelector("input");
        input.select();
        input.focus();
        return;
      }
    // Search in the header picks a new reference.
    case "pick":
      picking = Number(side || 0);
      showModal(
        picking ? t("target") : t("reference"),
        searchBox() + '<div id="results" class="choices"></div>',
      );
      showPlaces("");
      return;
    case "select":
      if (!landing && !atlas && view === "tour") {
        enterTour(findPlace(id));
        break;
      }
      if (landing || atlas) {
        enterComparison();
        picking = 0;
      }
      if (!picking) setOrigin(findPlace(id));
      else {
        target = findPlace(id);
        if (target.city === origin.city) otherCities = false;
      }
      atlas = false;
      zoom = 1;
      window.scrollTo(0, 0);
      break;
    case "match":
      target = findPlace(id);
      if (innerWidth <= 860) document.querySelector(".maps").scrollIntoView({ block: "start" });
      break;
    case "recenter":
      return recenterMaps(button.closest(".map"));
    case "out":
    case "in":
      if (view === "live") return changeLiveZoom(button.closest(".map"), action === "in" ? 1 : -1);
      zoom = Math.max(1, Math.min(2.5, zoom + (action === "in" ? 0.5 : -0.5)));
      document.querySelectorAll(".map-art").forEach(draw);
      updateZoom();
      return;
    case "expand":
      showModal(t("map"), mapPanel(+side ? target : origin, +side, true), "full");
      mountMaps(modal);
      if (view === "live") mountLiveMaps(modal);
      updateZoom();
      return;
    case "chart":
      return showModal(
        t("chart"),
        `<div class="radar">${radar()}</div><div class="legend"><span><i class="dot a"></i>${origin.name}</span><span><i class="dot b"></i>${target.name}</span></div>`,
      );
    case "weights":
      return openWeights();
    case "reset":
      modal.querySelectorAll("input").forEach((el) => {
        el.value = 1;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      return;
    case "apply":
      weights = readWeights();
      modal.close();
      document.querySelector(".score").outerHTML = similarity();
      document.querySelectorAll(".matches .preview").forEach((el) => visibleMaps.unobserve(el));
      document.querySelector(".matches").outerHTML = matches();
      mountMaps(document.querySelector(".matches"));
      return;
    case "filter":
      showModal(
        t("scope"),
        `<div class="choices">
        <button data-action="others">${t("other")} ${otherCities ? symbol("check") : ""}</button>
        <button data-action="all">${t("all")} ${!otherCities ? symbol("check") : ""}</button></div>`,
      );
      return;
    case "others":
    case "all":
      otherCities = action === "others";
      if (otherCities && origin.city === target.city) target = ranking()[0].place;
      break;
    case "method":
      return method();
    case "download":
      return downloadImage(button);
    case "close":
      return modal.close();
    default:
      return;
  }
  if (modal.open) modal.close();
  if (previous !== route()) {
    history.pushState(null, "", location.pathname + location.search + route());
    window.scrollTo(0, 0);
  }
  const listTop = document.querySelector(".ranking")?.scrollTop;
  render(["select", "match", "all", "others"].includes(action));
  if (action === "match") document.querySelector(".ranking").scrollTop = listTop;
});

if (requestedTour()) enterTour(requestedTour());
render();
