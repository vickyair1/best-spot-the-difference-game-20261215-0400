// Twinlight Atelier — pure game logic: seeded random, hit-testing, combo scoring,
// star grading, hint choice and remix selection. No DOM, so Node can test it directly.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(items, rng) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Pick which differences are live this round. Campaign takes the scene's authored
// order (gentlest first); remix shuffles so a replay is a fresh hunt.
export function selectDifferences(scene, count, mode, seed) {
  const all = scene.diffs;
  const n = Math.max(1, Math.min(count, all.length));
  if (mode === 'remix' || mode === 'blitz') {
    return shuffled(all, mulberry32(seed)).slice(0, n);
  }
  return all.slice(0, n);
}

// Nearest unfound difference within reach of a panel-space point, or null.
export function hitTest(diffs, foundIds, x, y, hitR) {
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    const reach = Math.max(hitR, d.r + 14);
    if (dist <= reach && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function alreadyFoundAt(diffs, foundIds, x, y, hitR) {
  for (const d of diffs) {
    if (!foundIds.has(d.id)) continue;
    if (Math.hypot(d.x - x, d.y - y) <= Math.max(hitR, d.r + 14)) return d;
  }
  return null;
}

// Combo grows when finds land inside the window; it is the score multiplier's spine.
export function nextCombo(prevCombo, msSinceLastFind, windowMs) {
  if (prevCombo <= 0 || msSinceLastFind > windowMs) return 1;
  return Math.min(prevCombo + 1, 8);
}

export function findPoints(combo, base, step) {
  return base + (combo - 1) * step;
}

export function timeBonus(secondsLeft, perSecond) {
  return Math.max(0, Math.floor(secondsLeft)) * perSecond;
}

// Stars reward finishing fast, clean and unaided; 1 star is simply finishing.
export function gradeStars({ secondsLeft, secondsTotal, misses, hintsUsed, finished }) {
  if (!finished) return 0;
  const timeFrac = secondsTotal > 0 ? Math.max(0, secondsLeft / secondsTotal) : 0.5;
  const cleanliness = Math.max(0, 1 - misses * 0.09 - hintsUsed * 0.14);
  const quality = timeFrac * 0.55 + cleanliness * 0.45;
  if (quality >= 0.68) return 3;
  if (quality >= 0.42) return 2;
  return 1;
}

// A behaving hint: point at the unfound shift the player has looked near least —
// approximated by the one farthest from every found marker, so it opens new ground.
export function chooseHint(diffs, foundIds) {
  const open = diffs.filter((d) => !foundIds.has(d.id));
  if (!open.length) return null;
  const found = diffs.filter((d) => foundIds.has(d.id));
  if (!found.length) return open[0];
  let best = open[0];
  let bestScore = -1;
  for (const d of open) {
    const nearest = Math.min(...found.map((f) => Math.hypot(f.x - d.x, f.y - d.y)));
    if (nearest > bestScore) { bestScore = nearest; best = d; }
  }
  return best;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function remainingCount(diffs, foundIds) {
  return diffs.length - foundIds.size;
}
