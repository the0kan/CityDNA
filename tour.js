Object.assign(glyphs, {
  cube: '<path d="M12 2 2.8 7.2v9.6L12 22l9.2-5.2V7.2L12 2Zm0 20V12L2.8 7.2M12 12l9.2-4.8M7.4 4.6l9.2 5"/>',
  heart:
    '<path d="M20.5 4.8a5.6 5.6 0 0 0-8 .1L12 5.5l-.6-.6a5.6 5.6 0 0 0-8 7.9L12 21l8.5-8.2a5.6 5.6 0 0 0 0-8Z"/>',
  shuffle:
    '<path d="M3 6h2c6 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2c2 0 3-1 4-2.6M15 8c1.4-1.6 2.4-2 4-2h2m-4-4 4 4-4 4"/>',
  sun: '<circle cx="12" cy="12" r="4.3"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3.5"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
});
const tourStrings = {
  tr: [
    "3D tur",
    "Beni şaşırt",
    "Favoriler",
    "Favori ekle",
    "Favoriden çıkar",
    "Bir mahalleyi kaydetmek için kalbe dokun.",
    "Gündüz",
    "Gece",
    "Duraklat",
    "Oynat",
    "Döndürmek için sürükle",
    "Bina yükseklikleri ve trafik temsilidir.",
    "3D için WebGL gerekiyor.",
    "Şehre yukarıdan bak.",
    "Tura başla",
  ],
  en: [
    "3D tour",
    "Surprise me",
    "Favourites",
    "Add favourite",
    "Remove favourite",
    "Tap the heart to save a neighbourhood.",
    "Day",
    "Night",
    "Pause",
    "Play",
    "Drag to rotate",
    "Building heights and traffic are illustrative.",
    "3D requires WebGL.",
    "See the city from above.",
    "Start tour",
  ],
  pl: [
    "Spacer 3D",
    "Zaskocz mnie",
    "Ulubione",
    "Dodaj do ulubionych",
    "Usuń z ulubionych",
    "Dotknij serca, aby zapisać dzielnicę.",
    "Dzień",
    "Noc",
    "Pauza",
    "Odtwórz",
    "Przeciągnij, aby obrócić",
    "Wysokość budynków i ruch są poglądowe.",
    "Widok 3D wymaga WebGL.",
    "Miasto z lotu ptaka.",
    "Rozpocznij",
  ],
  es: [
    "Tour 3D",
    "Sorpréndeme",
    "Favoritos",
    "Añadir a favoritos",
    "Quitar de favoritos",
    "Toca el corazón para guardar un barrio.",
    "Día",
    "Noche",
    "Pausar",
    "Reproducir",
    "Arrastra para girar",
    "Las alturas y el tráfico son ilustrativos.",
    "Se necesita WebGL.",
    "La ciudad desde arriba.",
    "Empezar",
  ],
  fr: [
    "Visite 3D",
    "Surprends-moi",
    "Favoris",
    "Ajouter aux favoris",
    "Retirer des favoris",
    "Touche le cœur pour enregistrer un quartier.",
    "Jour",
    "Nuit",
    "Pause",
    "Lecture",
    "Fais glisser pour tourner",
    "Hauteurs et circulation simulées.",
    "WebGL requis pour la 3D.",
    "La ville vue du ciel.",
    "Commencer",
  ],
  pt: [
    "Tour 3D",
    "Surpreenda-me",
    "Favoritos",
    "Adicionar aos favoritos",
    "Remover dos favoritos",
    "Toque no coração para salvar um bairro.",
    "Dia",
    "Noite",
    "Pausar",
    "Reproduzir",
    "Arraste para girar",
    "Alturas e trânsito são ilustrativos.",
    "3D requer WebGL.",
    "A cidade vista de cima.",
    "Começar",
  ],
  zh: [
    "3D 漫游",
    "随机探索",
    "收藏",
    "收藏街区",
    "取消收藏",
    "轻触爱心以收藏街区。",
    "白天",
    "夜晚",
    "暂停",
    "播放",
    "拖动旋转",
    "建筑高度与交通仅供示意。",
    "3D 需要 WebGL。",
    "俯瞰城市。",
    "开始漫游",
  ],
  hi: [
    "3D सैर",
    "कुछ नया",
    "पसंदीदा",
    "पसंद करें",
    "हटाएँ",
    "इलाका सहेजने के लिए दिल पर टैप करें।",
    "दिन",
    "रात",
    "रोकें",
    "चलाएँ",
    "घुमाने के लिए खींचें",
    "ऊँचाई और यातायात सांकेतिक हैं।",
    "3D के लिए WebGL चाहिए।",
    "ऊपर से शहर देखें।",
    "शुरू करें",
  ],
  bn: [
    "3D ভ্রমণ",
    "এলোমেলো",
    "পছন্দ",
    "যোগ করো",
    "সরাও",
    "পাড়া রাখতে হার্ট চাপো।",
    "দিন",
    "রাত",
    "বিরতি",
    "চালাও",
    "ঘোরাতে টানো",
    "উচ্চতা ও যান চলাচল প্রতীকী।",
    "3D-এর জন্য WebGL দরকার।",
    "উপর থেকে শহর দেখো।",
    "শুরু করো",
  ],
  id: [
    "Tur 3D",
    "Acak",
    "Favorit",
    "Simpan",
    "Hapus",
    "Ketuk hati untuk menyimpan kawasan.",
    "Siang",
    "Malam",
    "Jeda",
    "Putar",
    "Seret untuk memutar",
    "Tinggi dan lalu lintas hanya ilustrasi.",
    "3D memerlukan WebGL.",
    "Lihat kota dari atas.",
    "Mulai tur",
  ],
};
const tr3 = (i) => tourStrings[language][i];
const favourites = new Set();
try {
  for (const id of JSON.parse(localStorage.getItem("citydna.favourites") || "[]")) {
    if (catalog.some((p) => p.id === id)) favourites.add(id);
  }
} catch {}
function heart(p) {
  const on = favourites.has(p.id);
  return iconButton(
    "favourite",
    "heart",
    tr3(on ? 4 : 3) + " · " + p.name,
    `data-id="${p.id}" aria-pressed="${on}"`,
  );
}
function toggleFavourite(button) {
  const id = button.dataset.id;
  const row = button.closest(".bookmarks > div");
  if (favourites.has(id)) favourites.delete(id);
  else favourites.add(id);
  try {
    localStorage.setItem("citydna.favourites", JSON.stringify([...favourites]));
  } catch {}
  document
    .querySelectorAll('[data-action="favourite"][data-id="' + id + '"]')
    .forEach((b) => (b.outerHTML = heart(findPlace(id))));
  document.querySelector('[data-action="saved"]').classList.toggle("marked", !!favourites.size);
  if (modal.open) {
    row?.remove();
    if (!favourites.size) savedPlaces();
  }
}
function savedPlaces() {
  showModal(
    tr3(2),
    `<div class="bookmarks">${
      [...favourites]
        .reverse()
        .map((id) => {
          const p = findPlace(id);
          return `<div><button data-action="saved-select" data-id="${id}">${preview(p)}${label(p)}</button>
    ${iconButton("tour", "cube", tr3(0), `data-id="${id}"`)}${heart(p)}</div>`;
        })
        .join("") ||
      `<p>${tr3(5)}</p><button class="button primary" data-action="atlas">${t("atlas")}</button>`
    }</div>`,
  );
  mountMaps(modal);
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let nightMode = true,
  releaseTour = () => {},
  engine;
function loadEngine() {
  if (!engine)
    engine = new Promise((resolve, reject) => {
      const lib = document.createElement("script");
      lib.src = "vendor/three.js";
      lib.onload = () => {
        if (window.THREE) resolve();
        else lib.onerror();
      };
      lib.onerror = () => {
        lib.remove();
        engine = undefined;
        reject(new Error("Cannot load Three.js"));
      };
      document.head.append(lib);
    });
  return engine;
}
function tourBanner() {
  return `<section class="page flyby" data-night="true">
    <div class="viewport" aria-hidden="true"></div>
    <div class="fly-copy"><span>${symbol("cube", 20)} ${tr3(0)} · İstanbul</span><h2>${tr3(13)}</h2>
      <button data-action="tour" data-id="galata">${tr3(14)}${forward}</button></div>
    <button class="flight" data-control="play"></button></section>`;
}
function modelScreen() {
  return `<section class="studio" data-night="${nightMode}">
    <div class="viewport" tabindex="0" role="application" aria-label="${tr3(0)} · ${tr3(10)}"></div>
    ${tourHeader()}
    <div class="tour-foot">
      <div class="azimuth">${symbol("compass", 20)}<span>${tr3(10)}</span></div>
      <div class="dock">
      <button data-control="play"></button>
      <button data-control="light"></button>
      <i></i>
      <button data-control="minus" aria-label="${t("zoomOut")}" title="${t("zoomOut")}">${symbol("minus")}</button>
      <button data-control="plus" aria-label="${t("zoomIn")}" title="${t("zoomIn")}">${symbol("plus")}</button>
      <button data-control="reset" aria-label="${t("recenter")}" title="${t("recenter")}">${symbol("rotate-ccw")}</button></div>
      <small>${tr3(11)}</small>
    </div></section>`;
}
function mountModel(preview = false) {
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
  const root = app.querySelector(preview ? ".flyby" : ".studio"),
    viewport = root.querySelector(".viewport");
  const place = preview ? findPlace("galata") : origin;
  let disposed = false,
    active = false,
    started = false,
    model3,
    frame,
    last = 0,
    age = 0;
  let running = !reduced.matches,
    night = preview ? true : nightMode;
  const initial = { angle: -0.56, pitch: preview ? 0.52 : 0.63, zoom: preview ? 1.65 : 2.45, x: 0, z: 0 };
  const s = { ...initial, time: 0, growth: 1, night: Number(night) },
    goal = { ...initial };
  const play = root.querySelector("[data-control=play]"),
    light = root.querySelector("[data-control=light]");
  function paintButton(b, icon, i) {
    b.title = tr3(i);
    b.setAttribute("aria-label", tr3(i));
    b.innerHTML = symbol(icon, 19);
  }
  function controls() {
    paintButton(play, running ? "pause" : "play", running ? 8 : 9);
    if (light) paintButton(light, night ? "sun" : "moon", night ? 6 : 7);
    root.dataset.night = String(night);
  }
  controls();
  const resize = new ResizeObserver(() => {
    model3?.resize();
    schedule();
  });
  const visible = new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting;
    if (active && !started) start();
    else if (active) schedule();
  });
  visible.observe(root);
  async function start() {
    started = true;
    try {
      const [data] = await Promise.all([getDrawing(place.id), loadEngine()]);
      if (disposed) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
      if (!context) throw new Error("WebGL2 unavailable");
      const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(preview ? 1.35 : 2, devicePixelRatio || 1));
      model3 = CityModel.build(renderer, viewport, data, place.id, preview, Number(night));
      viewport.append(canvas);
      model3.resize();
      resize.observe(viewport);
      root.classList.add("ready3d");
      schedule();
    } catch (error) {
      if (disposed) return;
      console.warn("CityDNA 3D", error);
      if (preview) {
        root.hidden = true;
        return;
      }
      root.classList.add("failed3d");
      viewport.innerHTML = `<div>${t("local")} · ${tr3(12)}${previewMap(place)}</div>`;
      mountMaps(viewport);
    }
  }
  function schedule() {
    if (!frame && active && model3 && !disposed) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!active || disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    if (preview && dt < 0.032) {
      schedule();
      return;
    }
    last = now;
    age += dt;
    if (running) {
      s.time += dt;
      goal.angle += dt * (preview ? 0.052 : 0.075);
    }
    s.growth = reduced.matches ? 1 : 1 - Math.pow(1 - Math.min(age / 0.92, 1), 3);
    const step = reduced.matches ? 1 : 1 - Math.exp(-dt * 12);
    let changing = false;
    for (const key of Object.keys(goal)) {
      s[key] += (goal[key] - s[key]) * step;
      if (Math.abs(s[key] - goal[key]) > 0.0001) changing = true;
    }
    s.night += (Number(night) - s.night) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 6));
    model3.draw(s);
    if (running || s.growth < 1 || changing || Math.abs(s.night - Number(night)) > 0.001) schedule();
  }
  function stop() {
    if (running) {
      running = false;
      controls();
    }
  }
  function zoomBy(factor) {
    goal.zoom = clamp(goal.zoom * factor, 0.65, 8);
    schedule();
  }
  function adjust(cmd) {
    if (cmd === "play") running = !running;
    if (cmd === "light") nightMode = night = !night;
    if (cmd === "minus") zoomBy(1 / 1.35);
    if (cmd === "plus") zoomBy(1.35);
    if (cmd === "reset") {
      Object.assign(goal, initial);
      s.angle =
        initial.angle + Math.atan2(Math.sin(s.angle - initial.angle), Math.cos(s.angle - initial.angle));
    }
    controls();
    schedule();
  }
  root.querySelectorAll("[data-control]").forEach((b) => (b.onclick = () => adjust(b.dataset.control)));
  if (!preview) {
    const points = new Map();
    const distance = () => {
      const [a, b] = points.values();
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    viewport.onpointerdown = (e) => {
      viewport.setPointerCapture(e.pointerId);
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stop();
    };
    viewport.onlostpointercapture = (e) => points.delete(e.pointerId);
    viewport.onpointermove = (e) => {
      const prev = points.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x,
        dy = e.clientY - prev.y;
      const before = points.size === 2 ? distance() : 0;
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (before > 1) zoomBy(distance() / before);
      else if (e.shiftKey || e.buttons === 2) {
        const scale = spanForPan() / goal.zoom;
        goal.x = clamp(goal.x - scale * (dx * Math.cos(goal.angle) + dy * Math.sin(goal.angle)), -690, 690);
        goal.z = clamp(goal.z - scale * (dy * Math.cos(goal.angle) - dx * Math.sin(goal.angle)), -690, 690);
      } else {
        goal.angle -= dx * 0.006;
        goal.pitch = clamp(goal.pitch + dy * 0.005, 0.24, 1.56);
      }
      schedule();
    };
    function spanForPan() {
      return 1700 / Math.min(viewport.clientWidth, viewport.clientHeight);
    }
    viewport.ondblclick = (e) => {
      if (!model3) return;
      const rect = viewport.getBoundingClientRect();
      const p = model3.focus(
        ((e.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.top) * 2) / rect.height,
      );
      if (!p) return;
      goal.x = p.x;
      goal.z = p.z;
      zoomBy(1.9);
    };
    viewport.oncontextmenu = (e) => e.preventDefault();
    viewport.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        zoomBy(Math.exp(clamp(-e.deltaY * 0.0018, -0.25, 0.25)));
      },
      { passive: false },
    );
    viewport.onkeydown = (e) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "=", "+", "-", " ", "0"].includes(e.key))
        return;
      e.preventDefault();
      if (e.key === " ") return adjust("play");
      if (e.key === "0") return adjust("reset");
      if (e.key === "-" || e.key === "+" || e.key === "=") return adjust(e.key === "-" ? "minus" : "plus");
      stop();
      if (e.key === "ArrowLeft") goal.angle += 0.12;
      if (e.key === "ArrowRight") goal.angle -= 0.12;
      if (e.key === "ArrowUp") goal.pitch = Math.min(goal.pitch + 0.1, 1.56);
      if (e.key === "ArrowDown") goal.pitch = Math.max(goal.pitch - 0.1, 0.24);
      schedule();
    };
  }
  releaseTour = () => {
    disposed = true;
    visible.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    model3?.dispose();
  };
}
function previewMap(p) {
  return preview(p);
}

function tourHeader(cityFlight = false) {
  return `    <div class="tour-head">
      <div class="tour-name"><h1><button data-action="pick" data-side="0">${cityFlight ? origin.city : origin.name}${symbol("chevron-down", 25)}</button></h1>
        <span>${cityFlight ? origin.name + " · " + country(origin) : locationText(origin)}</span></div>
      <div class="tour-links">${heart(origin)}${iconButton("random", "shuffle", tr3(1))}
      <button data-action="compare">${symbol("arrow-left-right", 17)}${t("compare")}</button></div>
    </div>
`;
}
