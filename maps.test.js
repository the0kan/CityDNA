const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { runInNewContext } = require("node:vm");

// Simulate script downloads, including network failures, without a browser or API keys.
function loader() {
  const scripts = new Set();
  const window = {};
  const document = {
    head: { append: (script) => scripts.add(script) },
    createElement() {
      return {
        remove() {
          scripts.delete(this);
        },
      };
    },
  };
  class Observer {}
  const source = fs.readFileSync(path.join(__dirname, "maps.js"), "utf8");
  const { getDrawing, drawingLimit } = runInNewContext(source + "\n;({ getDrawing, drawingLimit })", {
    document,
    window,
    IntersectionObserver: Observer,
    ResizeObserver: Observer,
  });
  function finish(id) {
    const script = [...scripts].find((s) => s.src === "data/" + id + ".js");
    assert.ok(script, id);
    window.drawings[id] = { streets: "M0,0 1,1" };
    script.onload();
  }
  return { getDrawing, drawingLimit, scripts, finish, window };
}

test("overlapping drawing requests share a download and release the temporary script", async () => {
  const { getDrawing, finish, scripts, window } = loader();
  const first = getDrawing("galata");
  const second = getDrawing("galata");
  assert.equal(scripts.size, 1);
  finish("galata");
  assert.equal(await first, await second);
  assert.equal(await getDrawing("galata"), await first);
  assert.equal(scripts.size, 0);
  assert.equal(Object.keys(window.drawings).length, 0);
});

test("a failed or incomplete download can be retried", async () => {
  const { getDrawing, finish, scripts } = loader();
  for (const event of ["onerror", "onload"]) {
    const request = getDrawing("galata");
    [...scripts][0][event]();
    await assert.rejects(request, /galata/);
    assert.equal(scripts.size, 0);
  }
  const retry = getDrawing("galata");
  finish("galata");
  assert.ok((await retry).streets);
});

test("browsing more maps evicts the least recently used drawing", async () => {
  const { getDrawing, drawingLimit, finish, scripts } = loader();
  async function load(id) {
    const result = getDrawing(id);
    finish(id);
    return result;
  }
  for (let i = 0; i < drawingLimit; i++) await load(String(i));
  const recent = await getDrawing("0");
  await load("extra");
  assert.equal(await getDrawing("0"), recent);
  assert.equal(scripts.size, 0);
  await load("1");
});
