// Small, dependency-free 3D value noise for shaping the planet and its grass.
// Deterministic (seeded), so the planet looks the same on every visit.

function hash(x, y, z, seed) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144665) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

const fade = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/** Value noise in [0, 1] at a 3D point. */
export function noise3(x, y, z, seed = 1) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const tx = fade(x - xi);
  const ty = fade(y - yi);
  const tz = fade(z - zi);
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz, seed);
  return lerp(
    lerp(
      lerp(c(0, 0, 0), c(1, 0, 0), tx),
      lerp(c(0, 1, 0), c(1, 1, 0), tx),
      ty,
    ),
    lerp(
      lerp(c(0, 0, 1), c(1, 0, 1), tx),
      lerp(c(0, 1, 1), c(1, 1, 1), tx),
      ty,
    ),
    tz,
  );
}

/** A few octaves of noise added together, in [0, 1]. */
export function fbm3(x, y, z, octaves = 3, seed = 1) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let f = 1;
  for (let o = 0; o < octaves; o += 1) {
    sum += amp * noise3(x * f, y * f, z * f, seed + o * 17);
    norm += amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return sum / norm;
}

/** A seeded random number generator (mulberry32), returning [0, 1). */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
