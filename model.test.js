const test = require("node:test");
const assert = require("node:assert/strict");
const makeModel = require("./model");
const fs = require("node:fs");
const path = require("node:path");
const { runInNewContext } = require("node:vm");

global.window = {};
require("./data/catalog");
const places = window.catalog;
const model = makeModel(places);
const equal = [1, 1, 1, 1, 1, 1];

test("each neighbourhood has three distinct road positions inside its sample", () => {
  const script = fs.readFileSync(path.join(__dirname, "data/roads.js"), "utf8");
  const starts = runInNewContext(script + "\nroadStarts");
  assert.equal(Object.keys(starts).length, places.length);
  for (const p of places) {
    const points = starts[p.id];
    assert.equal(points.length, 3, p.id);
    assert.equal(new Set(points.map(([y, x]) => y + "," + x)).size, 3, p.id);
    for (const [lat, lon, heading] of points) {
      const metres = 111320 * Math.hypot(lat - p.lat, (lon - p.lon) * Math.cos((p.lat * Math.PI) / 180));
      assert.ok(metres + 35 < 600, p.id);
      assert.ok(heading >= 0 && heading < 360, p.id);
    }
  }
});

test("all samples have distinct ids, complete measurements and local maps", () => {
  assert.equal(new Set(places.map((p) => p.id)).size, places.length);
  for (const p of places) {
    assert.equal(p.values.length, equal.length);
    assert.ok(p.values.every((v) => Number.isFinite(v) && v >= 0));
    assert.ok(p.values[2] <= 100 && p.values[3] <= 100);
    const source = fs.readFileSync(path.join(__dirname, "data", p.id + ".js"), "utf8").trim();
    const prefix = 'window.drawings["' + p.id + '"] = ';
    assert.ok(source.startsWith(prefix) && source.endsWith(";"), p.id);
    const layers = JSON.parse(source.slice(prefix.length, -1));
    assert.ok(layers.streets && layers.buildings, p.id);
    for (const [layer, commands] of Object.entries(layers)) {
      assert.match(commands, /^[MZ0-9, -]*$/, p.id + ": " + layer);
    }
  }
});

test("scores are symmetric and bounded, and ranking excludes the reference", () => {
  for (const a of places) {
    assert.equal(model.score(a, a, equal), 100);
    const matches = model.rank(a, equal);
    assert.equal(matches.length, places.length - 1);
    let previous = 100;
    for (const { place, score } of matches) {
      assert.notEqual(place, a);
      assert.equal(score, model.score(place, a, equal));
      assert.ok(score >= 0 && score <= previous);
      previous = score;
    }
  }
});

test("zero weight excludes a metric and constant columns carry no information", () => {
  const a = { values: [0, 5, 9] };
  const b = { values: [2, 5, 9] };
  const c = { values: [0, 6, 9] };
  const demo = makeModel([a, b, c]);
  assert.equal(demo.score(a, b, [0, 1, 1]), 100);
  assert.equal(demo.score(a, b, [1, 0, 1]), 0);
  assert.equal(demo.rank(a, [1, 0, 0])[0].place, c);
  assert.throws(() => demo.score(a, b, [0, 0, 0]), RangeError);
});

test("incomplete or non-finite data and invalid weights fail explicitly", () => {
  const a = { values: [0, 2] };
  const b = { values: [1, 3] };
  assert.throws(() => makeModel([]), RangeError);
  assert.throws(() => makeModel([a, { values: [1] }]), RangeError);
  assert.throws(() => makeModel([a, { values: [1, NaN] }]), RangeError);
  const demo = makeModel([a, b]);
  for (const weights of [[1], [1, 2, 3], [1, -1], [1, NaN], [Infinity, 1]]) {
    assert.throws(() => demo.score(a, b, weights), RangeError);
  }
});

test("all languages define the same messages and six metric labels", () => {
  const source = fs.readFileSync(path.join(__dirname, "locales.js"), "utf8");
  const { languages, messages } = runInNewContext(source + "\n;({ languages, messages })");
  assert.equal(Object.keys(languages).length, 10);
  for (const code of Object.keys(languages)) {
    const strings = messages[code];
    assert.deepEqual(Object.keys(strings).sort(), Object.keys(messages.en).sort(), code);
    assert.equal(strings.metrics.length, equal.length, code);
    assert.equal(strings.axes.length, equal.length, code);
    assert.ok(
      Object.values(strings)
        .flat()
        .every((s) => typeof s === "string" && s.trim()),
      code,
    );
  }
});

test("atlas counts follow the number of matching cities and neighbourhoods independently", () => {
  const source = fs.readFileSync(path.join(__dirname, "locales.js"), "utf8");
  const counts = runInNewContext(source + "\n;atlasCounts");
  assert.equal(counts("en", 1, 3), "1 city · 3 neighbourhoods");
  assert.equal(counts("en", 1, 1), "1 city · 1 neighbourhood");
  assert.equal(counts("en", 0, 0), "0 cities · 0 neighbourhoods");
  assert.equal(counts("pl", 2, 5), "2 miasta · 5 dzielnic");
  assert.equal(counts("tr", 1, 3), "1 şehir · 3 mahalle");
});

test("Mapillary starts reference known neighbourhoods and preserve image IDs as strings", () => {
  const source = fs.readFileSync(path.join(__dirname, "data/streets.js"), "utf8");
  const images = runInNewContext(source + "\n;streetImages");
  const ids = new Set(places.map((p) => p.id));
  for (const [id, key] of Object.entries(images)) {
    assert.ok(ids.has(id), id);
    assert.match(key, /^\d+$/, id);
  }
});
