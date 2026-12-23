// Render a consistent high-resolution comparison regardless of viewport or zoom.
async function downloadImage(button) {
  button.disabled = true;
  const pair = [origin, target];
  const chosenWeights = [...weights];
  try {
    await document.fonts.load("600 52px DM");
    await document.fonts.ready;
    const maps = await Promise.all(pair.map((p) => getDrawing(p.id)));
    if (!button.isConnected) return;

    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1230;
    const ctx = canvas.getContext("2d");
    const dark = "#1d1d1f";
    const muted = "#6e6e73";
    function textAt(value, x, y, size, weight, color = dark, align = "left", face = "DM") {
      ctx.fillStyle = color;
      ctx.font = weight + " " + size + "px " + face + ", DM, sans-serif";
      ctx.textAlign = align;
      ctx.fillText(value, x, y, x === 800 && y === 513 ? 155 : 650);
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    textAt("CityDNA", 60, 67, 38, 800, dark);
    textAt(t("radius") + " · 600 m", 1540, 62, 24, 500, muted, "right");
    pair.forEach((place, side) => {
      const centre = 400 + side * 800;
      textAt(place.name, centre, 145, 62, 600, ink[side], "center", "DM");
      textAt(locationText(place), centre, 186, 26, 500, muted, "center");
      ctx.save();
      ctx.translate(centre - 398, 216);
      ctx.beginPath();
      ctx.rect(0, 0, 796, 510);
      ctx.clip();
      drawArea(ctx, pathsFor(place.id, maps[side]), 796, 510, side, false, 1);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(800, 471, 94, 0, 2 * Math.PI);
    ctx.fillStyle = "#fff";
    ctx.fill();
    const score = Math.round(model.score(pair[0], pair[1], chosenWeights));
    textAt(pct(score), 800, 477, 62, 600, dark, "center", "DM");
    textAt(t("similarity"), 800, 513, 23, 560, muted, "center");

    metricNames().forEach((metric, i) => {
      const y = 796 + 57 * i;
      textAt(metric, 800, y, 25, 550, dark, "center");
      pair.forEach((p, side) =>
        textAt(valueText(p.values[i], i), 400 + 800 * side, y, 27, 700, ink[side], "center"),
      );
      ctx.fillStyle = "#e9e9ee";
      ctx.fillRect(60, y + 18, 1480, 1);
    });
    textAt(t("weights") + " · " + chosenWeights.join(" / "), 60, 1178, 21, 500, muted);
    textAt(
      "© OpenStreetMap contributors · openstreetmap.org/copyright · BBBike / Geofabrik · " +
        [...new Set(pair.map((p) => p.date))].join(" / "),
      1540,
      1178,
      21,
      500,
      muted,
      "right",
    );
    const anchor = document.createElement("a");
    anchor.download = "CityDNA-" + pair.map((p) => p.id).join("-") + ".png";
    anchor.href = canvas.toDataURL("image/png");
    anchor.click();
  } catch (error) {
    console.error(error);
    showModal(t("exportError"), t("missing"));
  } finally {
    button.disabled = false;
  }
}
