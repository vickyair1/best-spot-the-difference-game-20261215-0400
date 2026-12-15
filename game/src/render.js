// Twinlight Atelier — canvas rendering: twin panels, found rings on both pictures,
// miss marks, hint ripples, particle bursts, keyboard reticle and the magnifier lens.
import { PANEL_W, PANEL_H, PANEL_X, PANEL_Y, CANVAS_W, CANVAS_H } from './config.js';

export function createPanelCanvases(scene, activeDiffs) {
  const altIds = new Set(activeDiffs.map((d) => d.id));
  return [new Set(), altIds].map((alt) => {
    const cv = document.createElement('canvas');
    cv.width = PANEL_W; cv.height = PANEL_H;
    scene.paint(cv.getContext('2d'), alt);
    return cv;
  });
}

export function panelOrigin(panel) {
  return { x: PANEL_X[panel], y: PANEL_Y };
}

function ring(c, x, y, r, stroke, width) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = stroke; c.lineWidth = width; c.stroke();
}

function foundMarker(c, x, y, r, pop) {
  const rr = r * (1 + 0.35 * pop);
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
  ring(c, x, y, rr, '#ffffff', 9);
  ring(c, x, y, rr, '#ffb703', 5.5);
  c.restore();
  // check badge at the ring's shoulder
  const bx = x + rr * 0.72, by = y - rr * 0.72;
  c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2);
  c.fillStyle = '#2ec4a6'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke();
  c.beginPath();
  c.moveTo(bx - 6, by); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 7, by - 5);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}

function missMark(c, x, y, age) {
  const a = Math.max(0, 1 - age / 700);
  c.save(); c.globalAlpha = a;
  ring(c, x, y, 20, '#ff5d5d', 5);
  c.beginPath();
  c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9);
  c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9);
  c.strokeStyle = '#ff5d5d'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  c.restore();
}

function hintRipple(c, x, y, now) {
  for (let i = 0; i < 3; i++) {
    const phase = ((now / 900) + i / 3) % 1;
    c.save(); c.globalAlpha = 0.85 * (1 - phase);
    ring(c, x, y, 14 + phase * 52, '#4cc9f0', 5);
    c.restore();
  }
  c.save();
  c.font = '700 15px system-ui, sans-serif';
  c.textAlign = 'center';
  const label = 'HINT';
  const w = c.measureText(label).width + 18;
  c.beginPath(); c.roundRect(x - w / 2, y - 66, w, 24, 12);
  c.fillStyle = '#118ab2'; c.fill();
  c.fillStyle = '#ffffff'; c.fillText(label, x, y - 49);
  c.restore();
}

export function spawnBurst(state, panel, x, y, now) {
  const colors = ['#ffb703', '#ff5d5d', '#2ec4a6', '#4cc9f0', '#ff8fab'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + (i % 5) * 0.13;
    const speed = 60 + (i % 7) * 22;
    state.particles.push({
      panel, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 46,
      born: now, life: 750 + (i % 4) * 120, color: colors[i % colors.length], r: 3 + (i % 3),
    });
  }
}

function drawParticles(c, state, now) {
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    const t = (now - p.born) / 1000;
    const o = panelOrigin(p.panel);
    const x = o.x + p.x + p.vx * t;
    const y = o.y + p.y + p.vy * t + 190 * t * t;
    c.save(); c.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
    c.beginPath(); c.arc(x, y, p.r, 0, Math.PI * 2);
    c.fillStyle = p.color; c.fill(); c.restore();
  }
}

function drawFloaters(c, state, now) {
  state.floaters = state.floaters.filter((f) => now - f.born < 1300);
  for (const f of state.floaters) {
    const t = (now - f.born) / 1300;
    const o = panelOrigin(f.panel);
    c.save();
    c.globalAlpha = 1 - t * t;
    c.font = '800 30px system-ui, sans-serif';
    c.textAlign = 'center';
    c.lineWidth = 6; c.strokeStyle = 'rgba(23,32,58,0.85)';
    const y = o.y + f.y - 34 - t * 52;
    c.strokeText(f.text, o.x + f.x, y);
    c.fillStyle = f.color || '#ffd166';
    c.fillText(f.text, o.x + f.x, y);
    c.restore();
  }
}

function panelTag(c, x, text, fill) {
  c.save();
  c.font = '800 16px system-ui, sans-serif';
  const w = c.measureText(text).width + 30;
  c.beginPath(); c.roundRect(x + 16, PANEL_Y + 14, w, 30, 15);
  c.fillStyle = fill; c.fill();
  c.fillStyle = '#ffffff'; c.textAlign = 'center';
  c.fillText(text, x + 16 + w / 2, PANEL_Y + 35);
  c.restore();
}

function drawMagnifier(c, state) {
  const lens = state.lens;
  if (!lens || !lens.on) return;
  const o = panelOrigin(lens.panel);
  const cx = o.x + lens.x, cy = o.y + lens.y;
  const R = 96, zoom = 2.3;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#ffffff'; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.drawImage(state.panels[lens.panel],
    lens.x - R / zoom, lens.y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    cx - R, cy - R, R * 2, R * 2);
  c.restore();
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 12;
  ring(c, cx, cy, R, '#17203a', 7);
  ring(c, cx, cy, R - 5, '#ffb703', 3);
  c.restore();
  line(c, cx + R * 0.72, cy + R * 0.72, cx + R * 0.72 + 44, cy + R * 0.72 + 44, '#17203a', 13);
  ring(c, cx, cy, 4, 'rgba(23,32,58,0.7)', 2);
}
function line(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

function drawReticle(c, state, now) {
  const r = state.reticle;
  if (!r || !r.visible) return;
  const o = panelOrigin(r.panel);
  const x = o.x + r.x, y = o.y + r.y;
  const pulse = 26 + Math.sin(now / 180) * 3;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 6;
  ring(c, x, y, pulse, '#ffffff', 6);
  ring(c, x, y, pulse, '#6c5ce7', 3.5);
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    line(c, x + dx * (pulse + 4), y + dy * (pulse + 4), x + dx * (pulse + 16), y + dy * (pulse + 16), '#6c5ce7', 4);
  }
  c.restore();
}

export function drawFrame(c, state, now) {
  const fxNow = state.frozen && state.fxNow ? state.fxNow : now;
  c.clearRect(0, 0, CANVAS_W, CANVAS_H);
  for (let panel = 0; panel < 2; panel++) {
    const o = panelOrigin(panel);
    c.save();
    c.shadowColor = 'rgba(10,14,40,0.45)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
    c.beginPath(); c.roundRect(o.x, o.y, PANEL_W, PANEL_H, 22);
    c.fillStyle = '#ffffff'; c.fill();
    c.restore();
    c.save();
    c.beginPath(); c.roundRect(o.x, o.y, PANEL_W, PANEL_H, 22); c.clip();
    c.drawImage(state.panels[panel], o.x, o.y);
    // found rings mirrored on both pictures
    for (const d of state.activeDiffs) {
      if (!state.found.has(d.id)) continue;
      const bornAt = state.foundAt[d.id] || 0;
      const age = fxNow - bornAt;
      const pop = age < 380 ? Math.sin((age / 380) * Math.PI) : 0;
      foundMarker(c, o.x + d.x, o.y + d.y, Math.max(30, d.r), pop);
    }
    // revealed-but-unfound rings after a loss
    if (state.phase === 'lost') {
      for (const d of state.activeDiffs) {
        if (state.found.has(d.id)) continue;
        const pulse = 1 + Math.sin(now / 240) * 0.08;
        ring(c, o.x + d.x, o.y + d.y, Math.max(30, d.r) * pulse, '#ff5d5d', 5);
      }
    }
    if (state.hint && now < state.hint.until) {
      hintRipple(c, o.x + state.hint.diff.x, o.y + state.hint.diff.y, fxNow);
    }
    for (const m of state.misses) {
      if (m.panel === panel) missMark(c, o.x + m.x, o.y + m.y, fxNow - m.born);
    }
    c.restore();
    c.save();
    c.beginPath(); c.roundRect(o.x, o.y, PANEL_W, PANEL_H, 22);
    c.strokeStyle = panel === 0 ? '#ffd166' : '#ff8fab'; c.lineWidth = 5; c.stroke();
    c.restore();
  }
  panelTag(c, PANEL_X[0], 'ORIGINAL', 'rgba(23,32,58,0.88)');
  panelTag(c, PANEL_X[1], 'SHIFTED TWIN', 'rgba(122,46,77,0.92)');
  // centre divider badge
  c.save();
  c.beginPath(); c.arc(CANVAS_W / 2, PANEL_Y + PANEL_H / 2, 27, 0, Math.PI * 2);
  c.fillStyle = '#17203a'; c.fill();
  c.lineWidth = 4; c.strokeStyle = '#ffb703'; c.stroke();
  c.fillStyle = '#ffd166'; c.font = '900 22px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('VS', CANVAS_W / 2, PANEL_Y + PANEL_H / 2 + 8);
  c.restore();
  drawParticles(c, state, fxNow);
  drawFloaters(c, state, fxNow);
  drawReticle(c, state, now);
  drawMagnifier(c, state);
  if (state.phase === 'paused') {
    c.fillStyle = 'rgba(16,20,44,0.62)';
    c.fillRect(0, 0, CANVAS_W, CANVAS_H);
    c.fillStyle = '#ffffff'; c.font = '900 54px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('PAUSED', CANVAS_W / 2, CANVAS_H / 2);
    c.font = '600 20px system-ui, sans-serif';
    c.fillText('Press P or the resume button to keep hunting', CANVAS_W / 2, CANVAS_H / 2 + 42);
  }
}
