// Twinlight Atelier — game state machine: campaign/remix/blitz/zen rounds, marking,
// combo scoring, hints, timer pressure, win/lose overlays and the scene menu.
import { DIFFICULTIES, MODES, SCORE, PANEL_W, PANEL_H } from './config.js';
import { SCENES, sceneById } from './scenes.js';
import {
  selectDifferences, hitTest, alreadyFoundAt, nextCombo, findPoints,
  timeBonus, gradeStars, chooseHint, formatClock, remainingCount,
} from './engine.js';
import { createPanelCanvases, drawFrame, spawnBurst } from './render.js';
import { bindPointer, bindKeyboard, moveReticle } from './input.js';
import * as sfx from './audio.js';
import { applyShotMode } from './shots.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const ctx = canvas.getContext('2d');

export const state = {
  phase: 'playing', // playing | paused | won | lost | menu
  mode: 'campaign',
  difficulty: DIFFICULTIES.classic,
  sceneIndex: 0,
  scene: SCENES[0],
  activeDiffs: [],
  panels: [],
  found: new Set(),
  foundAt: {},
  misses: [],
  particles: [],
  floaters: [],
  hint: null,
  hintsLeft: 3,
  missesCount: 0,
  score: 0,
  campaignScore: 0,
  combo: 0,
  lastFindAt: 0,
  secondsLeft: 210,
  secondsTotal: 210,
  seed: 1,
  frozen: false,
  lens: { on: false, panel: 1, x: 300, y: 270 },
  reticle: { visible: false, panel: 0, x: 300, y: 270 },
  stars: loadStars(),
  pending: { sceneIndex: 0, difficultyId: 'classic', mode: 'campaign' },
};

function loadStars() {
  try { return JSON.parse(localStorage.getItem('twinlight-stars') || '{}'); }
  catch { return {}; }
}
function saveStars() {
  try { localStorage.setItem('twinlight-stars', JSON.stringify(state.stars)); } catch { /* private mode */ }
}

let toastTimer = 0;
export function toast(text, ms = 2400) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

export function startRound({ sceneIndex = state.sceneIndex, mode = state.mode,
  difficultyId = state.difficulty.id, seed = (Math.random() * 1e9) | 0 } = {}) {
  state.mode = mode;
  state.difficulty = DIFFICULTIES[difficultyId];
  state.sceneIndex = ((sceneIndex % SCENES.length) + SCENES.length) % SCENES.length;
  state.scene = SCENES[state.sceneIndex];
  state.seed = seed;
  const diffCount = mode === 'campaign'
    ? Math.min(10, state.difficulty.diffs + (state.sceneIndex >= 2 ? 1 : 0))
    : state.difficulty.diffs;
  state.activeDiffs = selectDifferences(state.scene, diffCount, mode, seed);
  state.panels = createPanelCanvases(state.scene, state.activeDiffs);
  state.found = new Set();
  state.foundAt = {};
  state.misses = [];
  state.particles = [];
  state.floaters = [];
  state.hint = null;
  state.hintsLeft = 3;
  state.missesCount = 0;
  state.score = 0;
  state.combo = 0;
  state.lastFindAt = 0;
  state.phase = 'playing';
  const base = mode === 'blitz' ? 90 : state.difficulty.seconds;
  const ramp = mode === 'campaign' ? 1 - state.sceneIndex * 0.07 : 1;
  state.secondsTotal = Math.round(base * ramp);
  state.secondsLeft = state.secondsTotal;
  state.reticle = { visible: false, panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 };
  hideOverlay();
  updateHud(true);
  return state;
}

export function markAt(panel, x, y) {
  if (state.phase !== 'playing') return;
  sfx.unlockAudio();
  const now = performance.now();
  const diff = hitTest(state.activeDiffs, state.found, x, y, state.difficulty.hitR);
  if (diff) return onFind(diff, panel, now);
  if (alreadyFoundAt(state.activeDiffs, state.found, x, y, state.difficulty.hitR)) {
    toast('Already marked — keep hunting');
    return;
  }
  onMiss(panel, x, y, now);
}

function onFind(diff, panel, now) {
  state.found.add(diff.id);
  state.foundAt[diff.id] = now;
  state.combo = nextCombo(state.combo, now - state.lastFindAt, SCORE.comboWindowMs);
  state.lastFindAt = now;
  const points = findPoints(state.combo, SCORE.findBase, SCORE.comboStep);
  state.score += points;
  spawnBurst(state, panel, diff.x, diff.y, now);
  spawnBurst(state, 1 - panel, diff.x, diff.y, now);
  state.floaters.push({ panel, x: diff.x, y: diff.y, text: `+${points}`, born: now });
  if (state.hint && state.hint.diff.id === diff.id) state.hint = null;
  sfx.playFind(state.combo);
  const left = remainingCount(state.activeDiffs, state.found);
  toast(left > 0 ? `${diff.label} · ${left} left` : diff.label, 2000);
  updateHud(true);
  if (left === 0) winRound(now);
}

function onMiss(panel, x, y, now) {
  state.missesCount += 1;
  state.combo = 0;
  state.misses.push({ panel, x, y, born: now });
  const penalty = state.mode === 'zen' ? 0 : state.difficulty.missPenalty;
  if (penalty) state.secondsLeft = Math.max(0, state.secondsLeft - penalty);
  sfx.playMiss();
  canvas.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' },
     { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
    { duration: 260, easing: 'ease-out' });
  toast(penalty ? `Not a shift · −${penalty}s` : 'Not a shift', 1500);
  updateHud(false);
  if (state.secondsLeft <= 0 && state.mode !== 'zen') loseRound();
}

export function useHint() {
  if (state.phase !== 'playing') return;
  const now = performance.now();
  if (state.hint && now < state.hint.until) { toast('Follow the blue ripple'); return; }
  if (state.hintsLeft <= 0) { toast('No hints left — trust your eyes'); return; }
  const diff = chooseHint(state.activeDiffs, state.found);
  if (!diff) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - state.difficulty.hintCost);
  state.hint = { diff, until: now + 3400 };
  sfx.playHint();
  toast(`Hint ripple · −${state.difficulty.hintCost} pts`, 2000);
  updateHud(false);
}

function winRound(now) {
  state.phase = 'won';
  const bonus = state.mode === 'zen' ? 0 : timeBonus(state.secondsLeft, SCORE.timeBonusPerSecond);
  state.score += bonus;
  state.campaignScore += state.score;
  const stars = gradeStars({
    secondsLeft: state.secondsLeft, secondsTotal: state.secondsTotal,
    misses: state.missesCount, hintsUsed: 3 - state.hintsLeft, finished: true,
  });
  const prev = state.stars[state.scene.id] || 0;
  if (stars > prev) { state.stars[state.scene.id] = stars; saveStars(); }
  sfx.playWin();
  for (const d of state.activeDiffs) spawnBurst(state, 0, d.x, d.y, now);
  updateHud(false);
  setTimeout(() => showWin(stars, bonus), state.frozen ? 0 : 850);
}

function loseRound() {
  if (state.phase !== 'playing') return;
  state.phase = 'lost';
  state.secondsLeft = 0;
  sfx.playLose();
  updateHud(false);
  setTimeout(showLose, 650);
}

function tickTimer(dtMs) {
  if (state.phase !== 'playing' || state.frozen || state.mode === 'zen') return;
  const before = Math.ceil(state.secondsLeft);
  state.secondsLeft -= dtMs / 1000;
  const after = Math.ceil(state.secondsLeft);
  if (after !== before && after <= 10 && after > 0) sfx.playTick();
  if (state.secondsLeft <= 0) loseRound();
}

/* ---------------- HUD ---------------- */
export function updateHud(popCounter) {
  const left = remainingCount(state.activeDiffs, state.found);
  $('counter-number').textContent = String(left);
  $('counter-word').textContent = left === 1 ? 'LEFT!' : 'LEFT';
  $('counter-pill').classList.toggle('danger', left <= 2 && state.phase === 'playing');
  if (popCounter) {
    const pill = $('counter-pill');
    pill.classList.remove('pop');
    void pill.offsetWidth;
    pill.classList.add('pop');
  }
  $('scene-title').textContent = state.scene.title;
  $('scene-tagline').textContent =
    `${state.scene.tagline} · ${MODES[state.mode].label} · ${state.difficulty.label}`;
  $('score-value').textContent = String(state.score);
  const comboEl = $('combo-value');
  comboEl.textContent = `×${Math.max(1, state.combo)}`;
  comboEl.classList.toggle('hot', state.combo >= 3);
  $('hint-count').textContent = String(state.hintsLeft);
  $('btn-hint').disabled = state.hintsLeft <= 0;
  $('found-count').textContent = `${state.found.size} of ${state.activeDiffs.length} found`;
  $('miss-line').textContent = `${state.missesCount} miss${state.missesCount === 1 ? '' : 'es'}`;
  updateTimerHud();
  renderCampaignTrack();
}

function updateTimerHud() {
  const el = $('timer-value');
  if (state.mode === 'zen') {
    el.textContent = '∞';
    $('timer-fill').style.width = '100%';
    el.classList.remove('low');
    return;
  }
  el.textContent = formatClock(state.secondsLeft);
  const frac = state.secondsTotal > 0 ? state.secondsLeft / state.secondsTotal : 0;
  $('timer-fill').style.width = `${Math.max(0, Math.min(100, frac * 100))}%`;
  const low = state.secondsLeft <= 30 && state.phase === 'playing';
  el.classList.toggle('low', low);
  $('timer-fill').classList.toggle('low', low);
}

function renderCampaignTrack() {
  const track = $('campaign-track');
  track.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const dot = document.createElement('span');
    dot.className = 'track-dot';
    const stars = state.stars[scene.id] || 0;
    if (i === state.sceneIndex && state.mode === 'campaign') dot.classList.add('current');
    else if (stars > 0) dot.classList.add('done');
    dot.textContent = `${i + 1} ${scene.title}${stars ? ' ' + '★'.repeat(stars) : ''}`;
    track.appendChild(dot);
  });
}

/* ---------------- Overlays: menu, win, lose ---------------- */
function showOverlay(title, sub) {
  $('overlay-title').textContent = title;
  $('overlay-sub').textContent = sub;
  $('overlay-body').innerHTML = '';
  $('overlay-actions').innerHTML = '';
  $('overlay').hidden = false;
}
function hideOverlay() { $('overlay').hidden = true; }
function actionButton(label, primary, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `overlay-btn${primary ? ' primary' : ' ghost'}`;
  btn.textContent = label;
  btn.addEventListener('click', () => { sfx.playClick(); onClick(); });
  $('overlay-actions').appendChild(btn);
  return btn;
}
function starsHtml(stars) {
  return '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
}

export function showMenu() {
  const wasPlaying = state.phase === 'playing' || state.phase === 'paused';
  state.pending = {
    sceneIndex: state.sceneIndex, difficultyId: state.difficulty.id, mode: state.mode,
  };
  showOverlay('Twinlight Atelier',
    'Two paintings, one shifted twin. Mark every difference before the clock runs dry.');
  const body = $('overlay-body');

  const sceneLabel = document.createElement('p');
  sceneLabel.className = 'row-label';
  sceneLabel.textContent = 'CHOOSE A PAINTING';
  body.appendChild(sceneLabel);
  const grid = document.createElement('div');
  grid.className = 'scene-grid';
  SCENES.forEach((scene, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `scene-card${i === state.pending.sceneIndex ? ' selected' : ''}`;
    const thumb = document.createElement('canvas');
    thumb.width = PANEL_W; thumb.height = PANEL_H;
    scene.paint(thumb.getContext('2d'), new Set());
    card.appendChild(thumb);
    const name = document.createElement('div');
    name.className = 'scene-name';
    name.textContent = `${i + 1} · ${scene.title}`;
    card.appendChild(name);
    const stars = document.createElement('div');
    stars.className = 'scene-stars';
    const earned = state.stars[scene.id] || 0;
    stars.textContent = earned ? '★'.repeat(earned) + '☆'.repeat(3 - earned) : '☆☆☆';
    card.appendChild(stars);
    card.addEventListener('click', () => {
      state.pending.sceneIndex = i;
      grid.querySelectorAll('.scene-card').forEach((el, j) =>
        el.classList.toggle('selected', j === i));
      sfx.playClick();
    });
    grid.appendChild(card);
  });
  body.appendChild(grid);

  const makeChoiceRow = (label, entries, key) => {
    const lab = document.createElement('p');
    lab.className = 'row-label';
    lab.textContent = label;
    body.appendChild(lab);
    const row = document.createElement('div');
    row.className = 'choice-row';
    for (const entry of entries) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-btn${state.pending[key] === entry.id ? ' selected' : ''}`;
      btn.innerHTML = `${entry.label}<small>${entry.blurb}</small>`;
      btn.addEventListener('click', () => {
        state.pending[key] = entry.id;
        row.querySelectorAll('.choice-btn').forEach((el) =>
          el.classList.toggle('selected', el === btn));
        sfx.playClick();
      });
      row.appendChild(btn);
    }
    body.appendChild(row);
  };
  makeChoiceRow('DIFFICULTY', Object.values(DIFFICULTIES), 'difficultyId');
  makeChoiceRow('MODE', Object.values(MODES), 'mode');

  const howto = document.createElement('p');
  howto.className = 'howto';
  howto.textContent = 'Click either picture to ring a shift on both. Fast finds build a combo; '
    + 'misses bite the clock. The blue hint ripple opens new ground, and the magnifier (M) '
    + 'zooms the detail you are squinting at.';
  body.appendChild(howto);

  actionButton('▶ Start hunting', true, () => {
    state.campaignScore = 0;
    startRound(state.pending);
    toast(`Find ${state.activeDiffs.length} shifts in ${state.scene.title}`);
  });
  if (wasPlaying) actionButton('Resume round', false, hideOverlay);
}

function showWin(stars, bonus) {
  const isCampaign = state.mode === 'campaign';
  const lastScene = state.sceneIndex === SCENES.length - 1;
  showOverlay(isCampaign && lastScene ? 'Campaign complete!' : `${state.scene.title} solved!`,
    'Every shift ringed on both paintings. The twins match again.');
  const body = $('overlay-body');
  const starEl = document.createElement('div');
  starEl.className = 'stars-big';
  starEl.innerHTML = starsHtml(stars);
  body.appendChild(starEl);
  const grid = document.createElement('div');
  grid.className = 'result-grid';
  const rows = [
    ['SCORE', state.score], ['TIME BONUS', `+${bonus}`],
    ['TIME LEFT', state.mode === 'zen' ? '∞' : formatClock(state.secondsLeft)],
    ['MISSES', state.missesCount], ['HINTS USED', 3 - state.hintsLeft],
  ];
  if (isCampaign) rows.push(['CAMPAIGN', state.campaignScore]);
  for (const [label, value] of rows) {
    const cell = document.createElement('div');
    cell.className = 'stat';
    cell.innerHTML = `<span class="stat-label">${label}</span><span class="stat-value">${value}</span>`;
    grid.appendChild(cell);
  }
  body.appendChild(grid);
  const list = document.createElement('ul');
  list.className = 'reveal-list';
  for (const d of state.activeDiffs) {
    const li = document.createElement('li');
    li.textContent = d.label;
    list.appendChild(li);
  }
  body.appendChild(list);

  if (isCampaign && !lastScene) {
    actionButton(`Next painting: ${SCENES[state.sceneIndex + 1].title} ▶`, true,
      () => startRound({ sceneIndex: state.sceneIndex + 1 }));
  } else if (state.mode === 'remix' || state.mode === 'blitz') {
    actionButton('Another remix ▶', true, () => startRound({
      sceneIndex: (Math.random() * SCENES.length) | 0,
    }));
  } else {
    actionButton('Play again ▶', true, () => startRound({ sceneIndex: 0 }));
  }
  actionButton('Replay this painting', false, () => startRound({}));
  actionButton('Menu', false, showMenu);
}

function showLose() {
  showOverlay('The clock ran dry',
    `${remainingCount(state.activeDiffs, state.found)} shifts stayed hidden in ${state.scene.title}. `
    + 'They pulse red on both paintings.');
  const body = $('overlay-body');
  const list = document.createElement('ul');
  list.className = 'reveal-list';
  for (const d of state.activeDiffs) {
    if (state.found.has(d.id)) continue;
    const li = document.createElement('li');
    li.textContent = d.label;
    list.appendChild(li);
  }
  body.appendChild(list);
  actionButton('Retry this painting ▶', true, () => startRound({}));
  actionButton('Look at the red rings', false, hideOverlay);
  actionButton('Menu', false, showMenu);
}

/* ---------------- Wiring ---------------- */
function togglePause() {
  if (state.phase === 'playing') { state.phase = 'paused'; $('btn-pause').textContent = '▶'; }
  else if (state.phase === 'paused') { state.phase = 'playing'; $('btn-pause').textContent = '❚❚'; }
}
function toggleLens() {
  state.lens.on = !state.lens.on;
  $('btn-lens').setAttribute('aria-pressed', String(state.lens.on));
  if (state.lens.on && state.reticle.visible) {
    state.lens.panel = state.reticle.panel;
    state.lens.x = state.reticle.x;
    state.lens.y = state.reticle.y;
  }
}

bindPointer(canvas, {
  onMove(hit) {
    if (!hit) return;
    state.lens.panel = hit.panel;
    state.lens.x = hit.x;
    state.lens.y = hit.y;
  },
  onPress(hit) {
    state.reticle.visible = false;
    markAt(hit.panel, hit.x, hit.y);
  },
  onLeave() { /* lens simply stops following */ },
});

bindKeyboard({
  onReticleMove(dx, dy, fast) {
    moveReticle(state.reticle, dx, dy, fast);
    if (state.lens.on) {
      state.lens.panel = state.reticle.panel;
      state.lens.x = state.reticle.x;
      state.lens.y = state.reticle.y;
    }
  },
  onReticleMark() {
    if (!state.reticle.visible) { state.reticle.visible = true; return; }
    markAt(state.reticle.panel, state.reticle.x, state.reticle.y);
  },
  onHint: useHint,
  onToggleLens: toggleLens,
  onPause: togglePause,
  onRestart() { if (state.phase !== 'menu') startRound({}); },
  onMenu() {
    if (!$('overlay').hidden) hideOverlay();
    else showMenu();
  },
  onSwapPanel(event) {
    if (!state.reticle.visible) return;
    event.preventDefault();
    state.reticle.panel = 1 - state.reticle.panel;
  },
});

$('btn-hint').addEventListener('click', useHint);
$('btn-lens').addEventListener('click', toggleLens);
$('btn-pause').addEventListener('click', togglePause);
$('btn-menu').addEventListener('click', showMenu);
$('btn-sound').addEventListener('click', (event) => {
  const next = !sfx.isMuted();
  sfx.setMuted(next);
  event.currentTarget.textContent = next ? '♪ Off' : '♪ On';
  event.currentTarget.setAttribute('aria-pressed', String(!next));
});

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;
  tickTimer(dt);
  if (state.phase === 'playing') updateTimerHud();
  drawFrame(ctx, state, now);
  requestAnimationFrame(frame);
}

startRound({ sceneIndex: 0, mode: 'campaign', difficultyId: 'classic', seed: 20261215 });
applyShotMode(state, { startRound, showMenu, updateHud, toast, sceneById });
if (!state.frozen) {
  toast(`Find ${state.activeDiffs.length} shifts — click either picture`, 3400);
}
requestAnimationFrame(frame);
