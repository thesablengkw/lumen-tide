// Seeded RNG (mulberry32). Game logic never uses Math.random — every staged
// shot and every run with the same seed plays identically.
function createRandom(seed) {
  var a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pickRandom(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
function rangeRandom(rng, min, max) {
  return min + rng() * (max - min);
}
