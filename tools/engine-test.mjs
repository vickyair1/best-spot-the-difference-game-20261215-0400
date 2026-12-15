// Engine + scene-data tests, run with: node tools/engine-test.mjs
import assert from 'node:assert/strict';
import {
  selectDifferences, hitTest, alreadyFoundAt, nextCombo, findPoints,
  gradeStars, chooseHint, formatClock, remainingCount, mulberry32, shuffled,
} from '../game/src/engine.js';
import { SCENES } from '../game/src/scenes.js';
import { PANEL_W, PANEL_H } from '../game/src/config.js';

// Scene data integrity: 4 scenes, 10 unique in-bounds shifts each, well separated.
assert.equal(SCENES.length, 4);
for (const scene of SCENES) {
  assert.equal(scene.diffs.length, 10, scene.id);
  assert.equal(new Set(scene.diffs.map((d) => d.id)).size, 10, scene.id);
  for (const d of scene.diffs) {
    assert.ok(d.x >= 20 && d.x <= PANEL_W - 20, `${scene.id}/${d.id} x`);
    assert.ok(d.y >= 20 && d.y <= PANEL_H - 20, `${scene.id}/${d.id} y`);
    assert.ok(d.label.length > 8, `${scene.id}/${d.id} label`);
  }
  for (let i = 0; i < scene.diffs.length; i++) {
    for (let j = i + 1; j < scene.diffs.length; j++) {
      const a = scene.diffs[i], b = scene.diffs[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      assert.ok(dist > 62, `${scene.id}: ${a.id} too close to ${b.id} (${dist.toFixed(0)})`);
    }
  }
}

// Selection: campaign authored order, remix deterministic per seed.
const harbor = SCENES[0];
assert.deepEqual(selectDifferences(harbor, 7, 'campaign', 1).map((d) => d.id),
  harbor.diffs.slice(0, 7).map((d) => d.id));
const remixA = selectDifferences(harbor, 9, 'remix', 42).map((d) => d.id);
const remixB = selectDifferences(harbor, 9, 'remix', 42).map((d) => d.id);
assert.deepEqual(remixA, remixB);
assert.equal(new Set(remixA).size, 9);

// Hit-testing: exact, near, far, already-found exclusion.
const diffs = selectDifferences(harbor, 9, 'campaign', 1);
const target = diffs[0];
assert.equal(hitTest(diffs, new Set(), target.x, target.y, 40).id, target.id);
assert.equal(hitTest(diffs, new Set(), target.x + 30, target.y, 40).id, target.id);
assert.equal(hitTest(diffs, new Set(), 300, 270, 34), null);
assert.equal(hitTest(diffs, new Set([target.id]), target.x, target.y, 40), null);
assert.equal(alreadyFoundAt(diffs, new Set([target.id]), target.x, target.y, 40).id, target.id);

// Combo + points.
assert.equal(nextCombo(0, 0, 9000), 1);
assert.equal(nextCombo(1, 3000, 9000), 2);
assert.equal(nextCombo(5, 20000, 9000), 1);
assert.equal(nextCombo(8, 100, 9000), 8);
assert.equal(findPoints(1, 100, 25), 100);
assert.equal(findPoints(4, 100, 25), 175);

// Stars: fast+clean = 3, slow+messy = 1, unfinished = 0.
assert.equal(gradeStars({ secondsLeft: 150, secondsTotal: 210, misses: 0, hintsUsed: 0, finished: true }), 3);
assert.equal(gradeStars({ secondsLeft: 10, secondsTotal: 210, misses: 6, hintsUsed: 3, finished: true }), 1);
assert.equal(gradeStars({ secondsLeft: 200, secondsTotal: 210, misses: 0, hintsUsed: 0, finished: false }), 0);

// Hint opens new ground; clock format; remaining count; seeded shuffle stable.
const hint = chooseHint(diffs, new Set([diffs[0].id]));
assert.ok(hint && hint.id !== diffs[0].id);
assert.equal(chooseHint(diffs, new Set(diffs.map((d) => d.id))), null);
assert.equal(formatClock(167), '2:47');
assert.equal(formatClock(38), '0:38');
assert.equal(remainingCount(diffs, new Set(['a', 'b'])), 7);
assert.deepEqual(shuffled([1, 2, 3, 4], mulberry32(9)), shuffled([1, 2, 3, 4], mulberry32(9)));

console.log(`engine-test: ALL PASS (${SCENES.length} scenes x 10 shifts, separation, hit-test, combo, stars, hint)`);
