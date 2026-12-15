// Twinlight Atelier — deterministic screenshot staging. ?shot=cover|market|alpine|menu
// freezes the clock and arranges a mid-hunt moment: rings on found shifts, several
// still hiding, the remaining counter, a hint ripple and combo/score in the HUD.
import { spawnBurst } from './render.js';

function stageFound(state, ids, now) {
  for (const id of ids) {
    state.found.add(id);
    state.foundAt[id] = now - 4000;
  }
}

function stageHint(state, diffId, now) {
  const diff = state.activeDiffs.find((d) => d.id === diffId);
  if (diff) state.hint = { diff, until: now + 600000 };
  return diff;
}

export function applyShotMode(state, api) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const now = performance.now();
  state.frozen = true;
  state.fxNow = now + 260;

  if (shot === 'cover') {
    api.startRound({ sceneIndex: 0, mode: 'campaign', difficultyId: 'classic', seed: 20261215 });
    stageFound(state, ['lighthouse', 'sail', 'sun'], now);
    state.combo = 3;
    state.score = 375;
    state.hintsLeft = 2;
    state.secondsLeft = 167;
    stageHint(state, 'cat', now);
    const sail = state.activeDiffs.find((d) => d.id === 'sail');
    spawnBurst(state, 1, sail.x, sail.y, now - 260);
    state.floaters.push({ panel: 1, x: sail.x, y: sail.y, text: '+150', born: now - 320 });
    api.toast('Sail turned coral · 6 left', 600000);
  } else if (shot === 'market') {
    api.startRound({ sceneIndex: 1, mode: 'campaign', difficultyId: 'classic', seed: 20261215 });
    stageFound(state, ['moon', 'sign', 'awning', 'lantern'], now);
    state.combo = 4;
    state.score = 550;
    state.hintsLeft = 3;
    state.secondsLeft = 132;
    stageHint(state, 'fruit', now);
    state.reticle = { visible: true, panel: 1, x: 238, y: 438 };
    const lantern = state.activeDiffs.find((d) => d.id === 'lantern');
    spawnBurst(state, 0, lantern.x, lantern.y, now - 240);
    state.floaters.push({ panel: 0, x: lantern.x, y: lantern.y, text: '+175', born: now - 300 });
    api.toast('Centre lantern turned blue · 5 left', 600000);
  } else if (shot === 'alpine') {
    api.startRound({ sceneIndex: 2, mode: 'campaign', difficultyId: 'expert', seed: 20261215 });
    stageFound(state, ['scarf', 'deer', 'sled', 'smoke', 'window'], now);
    state.combo = 2;
    state.score = 625;
    state.hintsLeft = 1;
    state.missesCount = 2;
    state.secondsTotal = 140;
    state.secondsLeft = 24;
    state.misses.push({ panel: 1, x: 446, y: 330, born: now - 40 });
    const sled = state.activeDiffs.find((d) => d.id === 'sled');
    spawnBurst(state, 1, sled.x, sled.y, now - 280);
    state.floaters.push({ panel: 1, x: sled.x, y: sled.y, text: '+125', born: now - 340 });
    api.toast('Sled turned violet · 5 left', 600000);
  } else if (shot === 'menu') {
    api.startRound({ sceneIndex: 0, mode: 'campaign', difficultyId: 'classic', seed: 20261215 });
    state.stars = { harbor: 3, market: 2 };
    api.showMenu();
  } else {
    state.frozen = false;
    return false;
  }
  api.updateHud(false);
  return true;
}
