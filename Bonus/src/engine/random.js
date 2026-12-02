/**
 * Deterministic randomness.
 *
 * Every season is driven by a single seed, so the same seed always produces
 * exactly the same championship. That is what makes a season shareable through
 * a link — and it keeps the simulation reproducible while debugging.
 */

/** mulberry32: small, fast, good enough for a game. */
export function makeRng(seed) {
  let state = seed >>> 0;

  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /** Current internal state, so a season can be paused and resumed. */
  next.state = () => state >>> 0;

  return next;
}

/** Turns any text into a 32-bit seed (FNV-1a). */
export function hashSeed(text) {
  let hash = 0x811c9dc5;

  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }

  return hash >>> 0;
}

export function randomSeedWord() {
  const parts = [
    "dala", "tulpar", "qyran", "boran", "arystan", "kaspi", "altai", "baiterek",
    "jetisu", "shanyraq", "samal", "koktem",
  ];
  const pick = parts[Math.floor(Math.random() * parts.length)];
  return `${pick}-${Math.floor(Math.random() * 9000) + 1000}`;
}

/** Number of goals in a match: a Poisson draw (Knuth's method). */
export function poisson(rng, lambda) {
  const limit = Math.exp(-lambda);
  let k = 0;
  let product = 1;

  do {
    k += 1;
    product *= rng();
  } while (product > limit);

  return k - 1;
}

export function pickIndexWeighted(rng, weights) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = rng() * total;

  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }

  return weights.length - 1;
}

export function shuffle(rng, items) {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

export function randomInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
