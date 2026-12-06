// MARROWLIGHT v3 — seeded random numbers.
// The whole game runs on one seeded stream (mulberry32). Cosmetic scatter —
// brush flecks, gull drift, the sea's shimmer — is drawn from it, so the same
// seed always paints the same frame. No Math.random, no Date.now anywhere in
// game logic: a screenshot staged today matches a screenshot staged tomorrow.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max) from the seeded stream. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** An integer in [min, max] from the seeded stream. */
export function int(rng, min, max) {
  return Math.floor(range(rng, min, max + 1));
}

/** One element of `list`, picked by the seeded stream. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** A deterministic shuffle: the same seed always returns the same order. */
export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
