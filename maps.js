// The generated paths are projected in metres relative to each sample centre.
window.drawings = Object.create(null);
const pendingMaps = new Map();
const drawingCache = new Map();
const drawingLimit = 24;
const ink = ["#007aff", "#9250e9"];
const paper = {
  ground: "#f6f7fa",
  water: "#9dd6ff",
  green: "#bde6bb",
  buildings: "#dee1eb",
  paths: "#e7e8ef",
  streets: "#bac1cf",
  main: "#9eaaba",
};
const tones = [
  {
    ground: "#ecf5ff",
    water: "#96cdff",
    green: "#c3e4db",
    buildings: "#abd3ff",
    paths: "#c3e3ff",
    streets: "#3989ed",
    main: "#0065db",
  },
  {
    ground: "#f7f1ff",
    water: "#a7d6ff",
    green: "#d1e4da",
    buildings: "#d8bdfb",
    paths: "#eddcff",
    streets: "#9b69e6",
    main: "#7a3ddd",
  },
];
const cachedPaths = new Map();

function getDrawing(id) {
  if (drawingCache.has(id)) {
    const drawing = drawingCache.get(id);
    drawingCache.delete(id);
    drawingCache.set(id, drawing);
    return Promise.resolve(drawing);
  }
  if (pendingMaps.has(id)) return pendingMaps.get(id);
  // Script registration also works on file://. Keep only recent drawings
  // and share in-flight requests between previews, exports and 3D views.
  const script = document.createElement("script");
  script.src = "data/" + id + ".js";
  const ready = new Promise((resolve, reject) => {
    script.onload = () => {
      const drawing = window.drawings[id];
      if (!drawing) return reject(new Error("Missing drawing: " + id));
      if (drawingCache.size >= drawingLimit) drawingCache.delete(drawingCache.keys().next().value);
      drawingCache.set(id, drawing);
      resolve(drawing);
    };
    script.onerror = () => reject(new Error("Cannot load drawing: " + id));
    document.head.append(script);
  }).finally(() => {
    pendingMaps.delete(id);
    delete window.drawings[id];
    script.remove();
  });
  pendingMaps.set(id, ready);
  return ready;
}

function pathsFor(id, drawing) {
  if (!cachedPaths.has(id)) {
    const paths = {};
    for (const [layer, data] of Object.entries(drawing)) paths[layer] = new Path2D(data);
    if (cachedPaths.size >= 6) cachedPaths.delete(cachedPaths.keys().next().value);
    cachedPaths.set(id, paths);
  }
  return cachedPaths.get(id);
}

function cartography(ctx, paths, palette, preview) {
  ctx.fillStyle = palette.ground;
  ctx.fillRect(-1281, -1281, 2562, 2562);
  for (const layer of ["green", "water", "buildings"]) {
    if (!paths[layer]) continue;
    ctx.fillStyle = palette[layer];
    ctx.fill(paths[layer]);
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const [layer, width] of [
    ["paths", 2],
    ["streets", 4],
    ["main", 8],
  ]) {
    if (!paths[layer] || (preview && layer === "paths")) continue;
    ctx.strokeStyle = palette[layer];
    ctx.lineWidth = preview ? width * 3 : width;
    ctx.stroke(paths[layer]);
  }
}

function paintMap(canvas, paths) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const preview = canvas.classList.contains("preview");
  const side = Number(canvas.dataset.side);
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  const scale = drawArea(ctx, paths, width, height, side, preview, zoom);
  if (!preview && !canvas.parentElement.querySelector(".live-map")) {
    const bar = canvas.parentElement.querySelector(".ruler");
    const metres = scale > 0.45 ? 100 : 200;
    bar.style.width = scale * metres + "px";
    bar.textContent = metres + " m";
  }
}

function drawArea(ctx, paths, width, height, side, preview, magnification) {
  ctx.translate(width / 2, height / 2);
  const scale = preview
    ? Math.max(width, height) / 1540
    : Math.max(Math.max(width, height) / 2550, Math.min(width, height) / 1540) * magnification;
  ctx.scale(scale, scale);
  if (preview) {
    // The title seals use the same street geometry as the comparison below.
    const color = ink[side];
    const palette = color
      ? {
          ground: color,
          water: "#ffffff50",
          green: "#ffffff28",
          buildings: "#ffffff1a",
          streets: "#ffffffed",
          main: "#fff",
        }
      : { ...paper, main: "#557292", streets: "#91a7bd" };
    cartography(ctx, paths, palette, true);
    return;
  }
  cartography(ctx, paths, paper, false);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 600, 0, Math.PI * 2);
  ctx.clip();
  cartography(ctx, paths, tones[side], false);
  ctx.restore();
  ctx.strokeStyle = ink[side];
  ctx.lineWidth = 1.65 / scale;
  ctx.stroke();
  ctx.scale(1 / scale, 1 / scale);
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fillStyle = ink[side] + "32";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = ink[side];
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.stroke();
  return scale;
}

async function draw(canvas) {
  const id = canvas.dataset.id;
  try {
    const drawing = await getDrawing(id);
    if (canvas.isConnected) paintMap(canvas, pathsFor(id, drawing));
  } catch (error) {
    console.error(error);
    canvas.replaceWith(document.createTextNode(t("missing") + " · " + id));
  }
}

const visibleMaps = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      draw(entry.target);
      visibleMaps.unobserve(entry.target);
    }
  }
});
const mapSize = new ResizeObserver((entries) => {
  for (const entry of entries) {
    if (entry.target.isConnected) draw(entry.target);
  }
});

function mountMaps(container) {
  for (const canvas of container.querySelectorAll("canvas.preview, canvas.map-art")) {
    if (canvas.matches(".preview")) visibleMaps.observe(canvas);
    else mapSize.observe(canvas);
  }
}
