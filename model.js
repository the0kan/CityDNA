// Keep the scale fixed across searches, so filtering the list never changes a score.
function makeModel(places) {
  const dimensions = places[0]?.values?.length;
  if (!dimensions || places.some((p) => p.values?.length !== dimensions || !p.values.every(Number.isFinite)))
    throw new RangeError("Expected complete measurements for each place");
  const limits = places[0].values.map((_, index) => {
    const column = places.map((place) => place.values[index]);
    return { min: Math.min(...column), max: Math.max(...column) };
  });

  function score(a, b, weights) {
    if (weights.length !== dimensions || !weights.every((weight) => Number.isFinite(weight) && weight >= 0))
      throw new RangeError("Expected one finite, non-negative weight per metric");
    let squared = 0;
    let total = 0;
    limits.forEach(({ min, max }, i) => {
      if (max === min) return;
      const delta = (a.values[i] - b.values[i]) / (max - min);
      squared += weights[i] * delta ** 2;
      total += weights[i];
    });
    if (!total) throw new RangeError("Choose at least one active metric");
    return 100 * (1 - Math.sqrt(squared / total));
  }

  function rank(origin, weights) {
    return places
      .filter((p) => p !== origin)
      .map((place) => ({ place, score: score(origin, place, weights) }))
      .sort((a, b) => b.score - a.score);
  }
  return { score, rank, limits };
}

if (typeof module !== "undefined") module.exports = makeModel;
