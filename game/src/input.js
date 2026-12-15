// Twinlight Atelier — pointer and keyboard input: panel hit mapping, a keyboard
// reticle for mouse-free play, and the magnifier lens following the pointer.
import { PANEL_W, PANEL_H, PANEL_X, PANEL_Y, CANVAS_W, CANVAS_H } from './config.js';

// Convert a pointer event to panel-space coordinates, or null outside both panels.
export function pointerToPanel(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;
  for (let panel = 0; panel < 2; panel++) {
    const px = x - PANEL_X[panel];
    const py = y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      return { panel, x: px, y: py };
    }
  }
  return null;
}

export function bindPointer(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const hit = pointerToPanel(canvas, event);
    handlers.onMove(hit, event);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const hit = pointerToPanel(canvas, event);
    if (hit) handlers.onPress(hit, event);
  });
  canvas.addEventListener('pointerleave', () => handlers.onLeave());
}

const KEY_DIRS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (KEY_DIRS[key]) {
      event.preventDefault();
      const [dx, dy] = KEY_DIRS[key];
      handlers.onReticleMove(dx, dy, event.shiftKey);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      // Space/Enter mark at the reticle unless a button has focus.
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      event.preventDefault();
      handlers.onReticleMark();
      return;
    }
    const lower = key.toLowerCase();
    if (lower === 'h') handlers.onHint();
    else if (lower === 'm') handlers.onToggleLens();
    else if (lower === 'p') handlers.onPause();
    else if (lower === 'r') handlers.onRestart();
    else if (key === 'Escape') handlers.onMenu();
    else if (key === 'Tab') handlers.onSwapPanel(event);
  });
}

export function moveReticle(reticle, dx, dy, fast) {
  const step = fast ? 42 : 16;
  reticle.visible = true;
  reticle.x = Math.max(12, Math.min(PANEL_W - 12, reticle.x + dx * step));
  reticle.y = Math.max(12, Math.min(PANEL_H - 12, reticle.y + dy * step));
  return reticle;
}
