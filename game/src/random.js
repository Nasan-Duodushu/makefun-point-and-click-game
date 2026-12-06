// Seeded randomness for The Last Bowl: a small mulberry32 generator plus the
// helpers the world and renderer use, so a `?seed=N` run is reproducible.

/** mulberry32: a tiny 32-bit seeded PRNG. Seed is any integer. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max] from a next() function. */
export function intIn(next, min, max) {
  return min + Math.floor(next() * (max - min + 1));
}

/** Pick one element of an array. */
export function pick(next, arr) {
  return arr[Math.floor(next() * arr.length)];
}

/** Fisher–Yates shuffle of a copy, driven by next(). */
export function shuffle(next, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
