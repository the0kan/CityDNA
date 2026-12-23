// The site ships with a local WebGL viewer as a fallback for the streaming map.
const airLabels = {
  tr: [
    "İstanbul Boğazı",
    "Sağ tuşla sürükleyerek kamerayı çevir ve eğ. WASD ile uç, Q ve E ile dön. Telefonda iki parmakla döndür veya eğ.",
    "Cepheler, bazı yükseklikler ve simge yapılar temsilidir.",
    "Yerel model",
    "Hava görünümü",
    "Kuzey",
    "Kamera eğimi",
  ],
  en: [
    "Bosphorus",
    "Right-drag to turn and tilt. Fly with WASD, turn with Q and E. On touchscreens, rotate or tilt with two fingers.",
    "Façades, some heights and landmarks are illustrative.",
    "Local model",
    "Aerial view",
    "North",
    "Camera tilt",
  ],
  pl: [
    "Bosfor",
    "Przeciągnij prawym przyciskiem, aby obrócić lub pochylić widok. Leć klawiszami WASD, skręcaj Q i E. Na ekranie dotykowym użyj dwóch palców.",
    "Elewacje, część wysokości i zabytki są poglądowe.",
    "Model lokalny",
    "Widok z lotu ptaka",
    "Północ",
    "Nachylenie",
  ],
  es: [
    "Bósforo",
    "Arrastra con el botón derecho para girar e inclinar. Vuela con WASD y gira con Q y E. Usa dos dedos en pantallas táctiles.",
    "Las fachadas, algunas alturas y los monumentos son aproximados.",
    "Modelo local",
    "Vista aérea",
    "Norte",
    "Inclinación",
  ],
  fr: [
    "Bosphore",
    "Glissez avec le bouton droit pour tourner et incliner. Volez avec WASD et tournez avec Q et E. Sur écran tactile, utilisez deux doigts.",
    "Les façades, certaines hauteurs et les monuments sont approximatifs.",
    "Modèle local",
    "Vue aérienne",
    "Nord",
    "Inclinaison",
  ],
  pt: [
    "Bósforo",
    "Arraste com o botão direito para girar e inclinar. Voe com WASD e vire com Q e E. Em telas sensíveis ao toque, use dois dedos.",
    "Fachadas, algumas alturas e monumentos são ilustrativos.",
    "Modelo local",
    "Vista aérea",
    "Norte",
    "Inclinação",
  ],
  zh: [
    "博斯普鲁斯海峡",
    "按住右键拖动以旋转和倾斜。使用 WASD 飞行，Q 和 E 转向。触屏上用双指操作。",
    "建筑外观、部分高度和地标为示意模型。",
    "本地模型",
    "鸟瞰图",
    "北",
    "倾斜角度",
  ],
  hi: [
    "बॉस्फोरस",
    "घुमाने और झुकाने के लिए दायाँ बटन दबाकर खींचें। WASD से उड़ें और Q और E से मुड़ें। टचस्क्रीन पर दो उँगलियों का उपयोग करें।",
    "इमारतों के बाहरी हिस्से, कुछ ऊँचाइयाँ और स्थल अनुमानित हैं।",
    "स्थानीय मॉडल",
    "हवाई दृश्य",
    "उत्तर",
    "झुकाव",
  ],
  bn: [
    "বসফরাস",
    "ঘোরাতে ও কাত করতে ডান বোতাম চেপে টানুন। WASD দিয়ে উড়ুন এবং Q ও E দিয়ে ঘুরুন। টাচস্ক্রিনে দুই আঙুল ব্যবহার করুন।",
    "ভবনের বাইরের চেহারা, কিছু উচ্চতা ও স্থাপনা আনুমানিক।",
    "স্থানীয় মডেল",
    "আকাশ থেকে দৃশ্য",
    "উত্তর",
    "ক্যামেরার ঢাল",
  ],
  id: [
    "Bosporus",
    "Seret dengan tombol kanan untuk memutar dan memiringkan. Terbang dengan WASD dan belok dengan Q dan E. Gunakan dua jari di layar sentuh.",
    "Fasad, sebagian ketinggian dan tengaran adalah ilustrasi.",
    "Model lokal",
    "Tampak udara",
    "Utara",
    "Kemiringan",
  ],
};
const airText = (i) => airLabels[language][i];
function airStyle() {
  return {
    version: 8,
    sources: {
      sat: {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
      },
      elev: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        tileSize: 256,
        maxzoom: 13,
        encoding: "terrarium",
      },
      open: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    },
    terrain: { source: "elev", exaggeration: 1.15 },
    sky: {
      "sky-color": "#65b4ee",
      "horizon-color": "#fdf2d9",
      "fog-color": "#cfe6f5",
      "fog-ground-blend": 0.55,
      "horizon-fog-blend": 0.9,
      "sky-horizon-blend": 0.72,
      "atmosphere-blend": 1,
    },
    layers: [
      { id: "base", type: "background", paint: { "background-color": "#76b4c6" } },
      {
        id: "sat",
        type: "raster",
        source: "sat",
        paint: { "raster-saturation": 0.18, "raster-contrast": 0.07, "raster-fade-duration": 230 },
      },
      {
        id: "sea",
        type: "fill",
        source: "open",
        "source-layer": "water",
        paint: {
          "fill-color": "#00a9c5",
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0.46, 17, 0.22],
        },
      },
      {
        id: "footprints",
        type: "fill",
        source: "open",
        "source-layer": "building",
        minzoom: 15,
        paint: { "fill-opacity": 0, "fill-color": "#000000" },
      },
    ],
  };
}
function airControl(action, icon, title) {
  return `<button data-control="${action}" aria-label="${title}" title="${title}">${symbol(icon, 19)}</button>`;
}
function flightPath(place) {
  const home = { name: place.name, center: [place.lon, place.lat], zoom: 15.85, pitch: 61, bearing: 42 };
  if (place.city !== "İstanbul") return [home];
  if (place.id === "galata") Object.assign(home, { bearing: 79, zoom: 16.05 });
  const stops = [
    home,
    { name: "Kız Kulesi", center: [29.00412, 41.02112], bearing: 32, zoom: 16.05, pitch: 62 },
    { name: airText(0), center: [29.0344, 41.0453], zoom: 14.48, bearing: 11, pitch: 65 },
    { name: "Rumeli Hisarı", center: [29.0583, 41.0865], zoom: 14.95, bearing: 29, pitch: 64 },
  ];
  return stops;
}
const airCredits = `<div class="air-credits"><a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9" target="_blank" rel="noopener">Esri · Vantor · Earthstar Geographics · GIS User Community</a>
<span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS / Mapzen</a></span></div>`;
// The imagery provider publishes credits by extent and level of detail.
let imagerySources;
async function creditImagery(map, root, signal) {
  try {
    imagerySources ??= fetch("https://static.arcgis.com/attribution/World_Imagery")
      .then((r) => r.json())
      .then((data) => data.contributors);
    const contributors = await imagerySources;
    if (signal.aborted) return;
    const label = root.querySelector(".air-credits a");
    let last = 0;
    function update() {
      if (signal.aborted) return;
      const bounds = map.getBounds(),
        z = Math.round(map.getZoom() + 1);
      const names = contributors
        .filter((c) =>
          c.coverageAreas.some(
            ({ bbox, zoomMin, zoomMax }) =>
              z >= zoomMin &&
              z <= zoomMax &&
              bounds.getSouth() < bbox[2] &&
              bounds.getNorth() > bbox[0] &&
              bounds.getWest() < bbox[3] &&
              bounds.getEast() > bbox[1],
          ),
        )
        .map((c) => c.attribution);
      if (names.length) label.textContent = ["Esri", ...new Set(names)].join(" · ");
      last = performance.now();
    }
    update();
    map.on("move", () => {
      if (performance.now() - last > 1500) update();
    });
    map.on("moveend", update);
  } catch {
    imagerySources = null;
  } // Keep the general attribution if metadata is unavailable.
}
let preferLocal = false,
  drawBuildings = false;
function tourScreen() {
  if (!navigator.onLine || preferLocal) return modelScreen();
  const stops = flightPath(origin);
  return `<section class="studio flight-view">
    <div class="viewport"><div class="air-map"></div></div>
    <div class="air-loading" role="status">${t("loading")}</div>
    ${tourHeader(origin.id === "galata")}
    <button class="earth-launch glass" data-control="earth">${symbol("globe", 17)} Google 3D</button>
    <div class="air-tools">
      <div class="glass">${airControl("north", "compass", airText(5))}</div>
      <div class="glass">${airControl("plus", "plus", t("zoomIn"))}${airControl("minus", "minus", t("zoomOut"))}</div>
      <div class="glass">${airControl("pitch", "layers", airText(6))}${airControl("reset", "locate-fixed", t("recenter"))}</div>
      <div class="glass">${airControl("full", "maximize-2", t("fullScreen"))}</div>
    </div>
    <div class="flight-bar glass">
      <button data-control="play"></button>
      ${stops.length > 1 ? `<div class="air-stops">${stops.map((s, i) => `<button data-stop="${i}">${s.name}</button>`).join("")}</div>` : `<span>${airText(4)}</span>`}
      <i></i>${airControl("info", "info", t("help"))}
    </div>
    <div class="air-help glass" hidden><strong>${airText(4)}</strong><p>${airText(1)}</p><p>${airText(2)}</p>
      <button data-control="buildings" aria-pressed="${drawBuildings}">${symbol("building-2")}${googleFlight.modelLabel()}${symbol("check")}</button>
      <button data-control="local">${symbol("cube")}${airText(3)}</button></div>
    ${airCredits}
    </section>`;
}
function mountTour(preview = false) {
  const root = app.querySelector(preview ? ".flyby" : ".studio"),
    viewport = root.querySelector(".viewport");
  function local(container = root) {
    mountModel(preview);
    if (preview) return;
    const button = document.createElement("button");
    button.className = "retry-air glass";
    button.innerHTML = symbol("globe") + airText(4);
    button.onclick = () => {
      preferLocal = false;
      render();
    };
    container.append(button);
  }
  if (!navigator.onLine || preferLocal) return local();
  const place = preview ? findPlace("galata") : origin,
    stops = flightPath(place);
  const start = place.id === "galata" ? 2 : 0;
  let index = start,
    map,
    disposed = false,
    loaded = false,
    inView = false,
    auto = !reduced.matches,
    delay,
    timeout,
    manualFrame;
  const control = (id) => root.querySelector('[data-control="' + id + '"]');
  const stopButtons = [...root.querySelectorAll("[data-stop]")];
  const events = new AbortController(),
    keys = new Set();
  const listen = (el, name, fn, opts = {}) =>
    el.addEventListener(name, fn, { ...opts, signal: events.signal });
  if (preview) {
    root.classList.add("air-preview");
    viewport.innerHTML = '<div class="air-map"></div>';
    root.insertAdjacentHTML("beforeend", airCredits);
  }
  function paint() {
    const play = control("play");
    play.title = tr3(auto ? 8 : 9);
    play.setAttribute("aria-label", play.title);
    play.innerHTML = symbol(auto ? "pause" : "play", 20);
    stopButtons.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    const selected = stopButtons[index];
    if (place.id === "galata" && !preview)
      root.querySelector(".tour-name span").textContent = stops[index].name + " · " + country(place);
    if (selected) {
      const list = selected.parentElement;
      list.scrollLeft = selected.offsetLeft - list.offsetWidth / 2 + selected.offsetWidth / 2;
    }
  }
  function halt() {
    clearTimeout(delay);
    map?.stop();
  }
  function pause() {
    if (!auto) return;
    auto = false;
    halt();
    paint();
  }
  function run() {
    if (!loaded || !auto || !inView || disposed || document.hidden) return;
    clearTimeout(delay);
    const orbit = preview || stops.length === 1;
    const next = stops[(index + 1) % stops.length];
    const target = orbit
      ? { bearing: map.getBearing() + (preview ? 24 : 105) }
      : { ...next, zoom: next.zoom + (innerWidth < 600 ? -0.38 : 0) };
    const duration = preview
      ? 21000
      : orbit
        ? 36000
        : Math.min(
            38000,
            Math.max(14500, map.getCenter().distanceTo(maplibregl.LngLat.convert(target.center)) * 5.5),
          );
    const ease = (x) => x * x * (3 - 2 * x);
    map.easeTo({ ...target, duration, easing: orbit ? (x) => x : ease, essential: true });
    delay = setTimeout(() => {
      if (!orbit) {
        index = (index + 1) % stops.length;
        paint();
      }
      run();
    }, duration + 80);
  }
  function visit(i) {
    if (!map) return;
    pause();
    halt();
    index = i;
    paint();
    map.flyTo({
      ...stops[i],
      zoom: stops[i].zoom + (innerWidth < 600 ? -0.38 : 0),
      duration: reduced.matches ? 0 : 2600,
      curve: 1.04,
    });
  }
  function controls() {
    const help = root.querySelector(".air-help");
    function showHelp(open) {
      help.hidden = !open;
      control("info").setAttribute("aria-expanded", String(open));
    }
    if (!preview) showHelp(false);
    listen(root, "click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-stop")) return visit(+b.dataset.stop);
      const cmd = b.dataset.control;
      if (cmd === "play") {
        if (auto) pause();
        else {
          auto = true;
          paint();
          halt();
          run();
        }
        return;
      }
      if (!cmd || !map) return;
      if (cmd === "earth") {
        pause();
        showHelp(false);
        googleFlight.open(place);
        return;
      }
      if (cmd === "buildings") {
        drawBuildings = !drawBuildings;
        b.setAttribute("aria-pressed", drawBuildings);
        if (map.getLayer("aerial-architecture")) {
          map.removeLayer("aerial-architecture");
          map.addLayer(skylineLayer(map, drawBuildings));
        }
        return;
      }
      if (cmd === "info") {
        showHelp(help.hidden);
        return;
      }
      if (cmd === "local") {
        preferLocal = true;
        render();
        return;
      }
      if (cmd === "full") {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (root.requestFullscreen)
          root.requestFullscreen().catch(() => root.classList.toggle("expanded"));
        else root.classList.toggle("expanded");
        return;
      }
      pause();
      const duration = reduced.matches ? 0 : 540;
      if (cmd === "reset") visit(start);
      if (cmd === "north") map.easeTo({ bearing: 0, duration });
      if (cmd === "pitch") map.easeTo({ pitch: map.getPitch() > 50 ? 25 : 65, duration });
      if (cmd === "plus" || cmd === "minus")
        map.zoomTo(map.getZoom() + (cmd === "plus" ? 0.65 : -0.65), { duration });
    });
    if (preview) return;
    listen(
      viewport,
      "pointerdown",
      () => {
        pause();
        showHelp(false);
      },
      { capture: true },
    );
    listen(viewport, "wheel", pause, { passive: true, capture: true });
    let lastTime;
    function steer(now) {
      manualFrame = 0;
      if (!keys.size || disposed) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
      const x = axis("KeyD", "KeyA"),
        y = axis("KeyS", "KeyW"),
        yaw = axis("KeyE", "KeyQ");
      const canvas = map.getCanvas(),
        speed = dt * 240;
      const center = map.unproject([canvas.clientWidth / 2 + x * speed, canvas.clientHeight / 2 + y * speed]);
      map.jumpTo({ center, bearing: map.getBearing() + yaw * dt * 42 });
      manualFrame = requestAnimationFrame(steer);
    }
    listen(window, "keydown", (e) => {
      if (modal.open || e.metaKey || e.ctrlKey || e.altKey || !map) return;
      if (e.key === "Escape") {
        showHelp(false);
        root.classList.remove("expanded");
        return;
      }
      if (/^Arrow/.test(e.key) || ["-", "=", "+"].includes(e.key)) pause();
      if (e.code === "Space" && !e.target.closest("button,a")) {
        e.preventDefault();
        if (!e.repeat) control("play").click();
        return;
      }
      if (e.key === "0") return visit(start);
      if (!["KeyW", "KeyS", "KeyD", "KeyA", "KeyQ", "KeyE"].includes(e.code)) return;
      e.preventDefault();
      pause();
      keys.add(e.code);
      if (!manualFrame) {
        lastTime = performance.now();
        manualFrame = requestAnimationFrame(steer);
      }
    });
    listen(window, "keyup", (e) => keys.delete(e.code));
    listen(window, "blur", () => keys.clear());
    listen(document, "fullscreenchange", () => map?.resize());
  }
  function fallback() {
    if (disposed) return;
    releaseTour();
    if (preview) {
      root.classList.remove("air-preview");
      viewport.replaceChildren();
      root.querySelector(".air-credits")?.remove();
      mountModel(true);
    } else {
      app.innerHTML = modelScreen();
      local(app.querySelector(".studio"));
    }
  }
  function startMap() {
    try {
      const initial = stops[start];
      map = new maplibregl.Map({
        container: viewport.querySelector(".air-map"),
        ...initial,
        zoom: initial.zoom + (preview ? -0.8 : innerWidth < 600 ? -0.38 : 0),
        maxPitch: 65,
        maxZoom: 18.5,
        minZoom: 3,
        interactive: !preview,
        attributionControl: false,
        pixelRatio: Math.min(devicePixelRatio, preview ? 1.2 : 1.85),
        canvasContextAttributes: { antialias: true },
        style: airStyle(),
      });
      creditImagery(map, root, events.signal);
      map.getCanvas().setAttribute("aria-label", airText(4) + " · " + place.city);
      const needle = control("north")?.querySelector("svg");
      if (needle) map.on("rotate", compass);
      function compass() {
        if (needle) needle.style.transform = "rotate(" + (-45 - map.getBearing()) + "deg)";
      }
      compass();
      map.on("style.load", () => {
        if (!disposed && !map.getLayer("aerial-architecture"))
          map.addLayer(skylineLayer(map, !preview && drawBuildings));
      });
      timeout = setTimeout(fallback, 17000);
      let imagery = false;
      map.on("sourcedata", (e) => {
        if (e.sourceId === "sat" && e.tile?.state === "loaded") imagery = true;
      });
      map.on("render", () => {
        if (loaded || disposed || !imagery) return;
        loaded = true;
        clearTimeout(timeout);
        root.classList.add("ready3d");
        delay = setTimeout(run, 2300);
      });
    } catch (error) {
      console.warn("Aerial view", error);
      fallback();
    }
  }
  const visible = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && !map) startMap();
    else if (inView) run();
    else halt();
  });
  releaseTour = () => {
    disposed = true;
    events.abort();
    visible.disconnect();
    clearTimeout(delay);
    clearTimeout(timeout);
    cancelAnimationFrame(manualFrame);
    if (map?.getLayer("aerial-architecture")) map.removeLayer("aerial-architecture");
    map?.remove();
    map = null;
  };
  listen(window, "offline", fallback);
  listen(document, "visibilitychange", () => {
    if (document.hidden) {
      keys.clear();
      halt();
    } else run();
  });
  controls();
  paint();
  visible.observe(root);
}
