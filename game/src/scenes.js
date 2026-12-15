// Twinlight Atelier — four code-painted scenes. Each painter draws the same picture
// twice; the right panel receives the set of live "shift" ids and alters exactly
// those details. Difference coordinates live beside the art they describe.
import { mulberry32 } from './engine.js';

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function roundRect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function gradient(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function speckle(c, seed, n, x0, y0, x1, y1, colors, rMax = 2.4) {
  const rng = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    circle(c, x0 + rng() * (x1 - x0), y0 + rng() * (y1 - y0),
      0.8 + rng() * rMax, colors[Math.floor(rng() * colors.length)]);
  }
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 46 * s, 17 * s, fill);
  ellipse(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ellipse(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ellipse(c, x + 2 * s, y - 11 * s, 28 * s, 15 * s, fill);
}
function gull(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 3 * s; c.lineCap = 'round'; c.stroke();
}
function pineTree(c, x, y, s, trunk, leaf, snow) {
  rect(c, x - 4 * s, y - 26 * s, 8 * s, 28 * s, trunk);
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - w / 2, top + 40 * s], [x + w / 2, top + 40 * s], [x, top]], leaf);
    if (snow) poly(c, [[x - w / 4, top + 20 * s], [x + w / 4, top + 20 * s], [x, top]], snow);
  }
}

/* ---------------- Scene 1 · Harbor Dawn ---------------- */
export function paintHarborDawn(c, alt) {
  rect(c, 0, 0, 600, 540, gradient(c, 0, 330, [[0, '#ffe3b3'], [0.55, '#ffb98a'], [1, '#ff8f7d']]));
  // sun (shift: gold disc -> rose disc with a halo ring)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    line(c, 108 + Math.cos(a) * 54, 94 + Math.sin(a) * 54,
      108 + Math.cos(a) * 68, 94 + Math.sin(a) * 68,
      alt.has('sun') ? '#ff8fab' : '#ffb703', 6);
  }
  if (alt.has('sun')) {
    c.beginPath(); c.arc(108, 94, 52, 0, Math.PI * 2);
    c.strokeStyle = '#ff5d8f'; c.lineWidth = 7; c.stroke();
    circle(c, 108, 94, 38, '#ff7aa8');
  } else {
    circle(c, 108, 94, 44, '#ffd166');
    circle(c, 108, 94, 34, '#ffe29a');
  }
  cloud(c, 268, 66, 0.9, 'rgba(255,244,224,0.95)');
  if (!alt.has('cloud')) cloud(c, 438, 52, 0.62, 'rgba(255,238,214,0.9)');
  cloud(c, 540, 104, 0.7, 'rgba(255,226,196,0.85)');
  gull(c, 322, 118, 1, '#5b4a68');
  gull(c, 362, 96, 0.8, '#5b4a68');
  if (!alt.has('gull')) gull(c, 292, 142, 0.7, '#5b4a68');
  // far hills + sea
  poly(c, [[0, 300], [120, 238], [250, 292], [380, 244], [600, 300], [600, 340], [0, 340]], '#7d6ba8');
  rect(c, 0, 318, 600, 222, gradient(c, 318, 540, [[0, '#2a9d8f'], [1, '#16697a']]));
  speckle(c, 11, 90, 8, 330, 592, 500, ['rgba(255,255,255,0.35)', 'rgba(255,209,102,0.4)'], 2);
  for (let i = 0; i < 9; i++) line(c, 30 + i * 64, 348 + (i % 3) * 34, 74 + i * 64, 348 + (i % 3) * 34, 'rgba(255,255,255,0.4)', 3);
  // shore houses (shift: roof colour; shift: lit windows go dark)
  const houses = [[36, 252, '#fff1d6', alt.has('roof') ? '#2ec4a6' : '#e4572e'],
    [118, 266, '#ffe8ec', '#6c5ce7'], [196, 256, '#e8f6ff', '#e4572e']];
  for (const [hx, hy, wall, roof] of houses) {
    rect(c, hx, hy, 66, 62, wall);
    poly(c, [[hx - 7, hy + 2], [hx + 73, hy + 2], [hx + 33, hy - 34]], roof);
    rect(c, hx + 26, hy + 30, 15, 32, '#7a4a2b');
  }
  for (const [wx, wy] of [[48, 268], [80, 268], [130, 282], [162, 282], [208, 272], [240, 272]]) {
    const dark = alt.has('windows') && wx > 100 && wx < 180;
    roundRect(c, wx, wy, 13, 16, 3, dark ? '#3d405b' : '#ffd166');
  }
  // lighthouse (shift: coral bands -> teal bands)
  poly(c, [[452, 330], [472, 150], [512, 150], [532, 330]], '#fff7e8');
  const band = alt.has('lighthouse') ? '#118ab2' : '#ef476f';
  poly(c, [[460, 262], [524, 262], [529, 306], [455, 306]], band);
  poly(c, [[467, 196], [517, 196], [521, 232], [463, 232]], band);
  rect(c, 466, 128, 52, 24, '#17203a');
  circle(c, 492, 140, 10, '#ffd166');
  poly(c, [[458, 130], [526, 130], [492, 102]], '#17203a');
  poly(c, [[440, 344], [545, 344], [575, 372], [415, 372]], '#5b4a68');
  // sailboat (shift: plain sail -> coral sail)
  poly(c, [[168, 402], [268, 402], [244, 430], [190, 430]], '#7a4a2b');
  rect(c, 214, 318, 6, 86, '#5b3a24');
  poly(c, [[224, 322], [224, 396], [266, 396]], alt.has('sail') ? '#ff5d5d' : '#fff7e8');
  poly(c, [[210, 330], [210, 396], [176, 396]], '#ffd166');
  circle(c, 200, 414, 6, '#ffd166'); circle(c, 226, 414, 6, '#ffd166');
  // small rowboat + buoy (shift: buoy colour)
  poly(c, [[330, 452], [402, 452], [386, 472], [344, 472]], '#118ab2');
  line(c, 352, 452, 330, 428, '#7a4a2b', 4);
  circle(c, 428, 430, 15, alt.has('buoy') ? '#ffd166' : '#ef476f');
  rect(c, 414, 424, 28, 7, '#fff7e8');
  circle(c, 428, 410, 5, '#17203a');
  // pier foreground, cat (shift: ink cat -> ginger cat), barrels (shift: one barrel gone)
  rect(c, 0, 486, 600, 54, '#8a5a3b');
  for (let x = 8; x < 600; x += 52) rect(c, x, 486, 5, 54, '#74482c');
  rect(c, 0, 480, 600, 10, '#a9714b');
  const cat = alt.has('cat') ? '#f4842c' : '#232946';
  ellipse(c, 300, 468, 24, 13, cat);
  circle(c, 322, 456, 11, cat);
  poly(c, [[314, 450], [317, 438], [322, 449]], cat);
  poly(c, [[324, 449], [330, 438], [332, 451]], cat);
  c.beginPath(); c.arc(274, 458, 14, Math.PI * 0.9, Math.PI * 1.7);
  c.strokeStyle = cat; c.lineWidth = 6; c.stroke();
  circle(c, 319, 455, 2, '#fff7e8'); circle(c, 327, 455, 2, '#fff7e8');
  const barrels = alt.has('barrels') ? [512, 552] : [488, 524, 560];
  for (const bx of barrels) {
    roundRect(c, bx, 438, 30, 44, 8, '#b07d4f');
    rect(c, bx, 450, 30, 5, '#7a4a2b'); rect(c, bx, 466, 30, 5, '#7a4a2b');
  }
  roundRect(c, 52, 444, 44, 38, 5, '#c98f5a');
  line(c, 52, 444, 96, 482, '#8a5a3b', 4); line(c, 96, 444, 52, 482, '#8a5a3b', 4);
  circle(c, 140, 464, 17, '#e4572e'); circle(c, 140, 464, 9, '#fff7e8');
}

/* ---------------- Scene 2 · Night Market ---------------- */
export function paintNightMarket(c, alt) {
  rect(c, 0, 0, 600, 540, gradient(c, 0, 540, [[0, '#141b3d'], [0.6, '#27306b'], [1, '#3d2c63']]));
  speckle(c, 22, 110, 6, 6, 594, 240, ['#ffffff', '#ffe29a', '#a8dadc'], 1.8);
  // moon (shift: crescent -> full)
  circle(c, 512, 78, 34, '#ffeec2');
  if (!alt.has('moon')) circle(c, 496, 66, 30, '#1a2150');
  else { circle(c, 500, 70, 6, '#f2d492'); circle(c, 524, 92, 4, '#f2d492'); }
  // rooftops + windows (shift: one window row dark)
  const blocks = [[0, 150, 150, 210, '#232946'], [150, 120, 140, 240, '#2b2d5c'], [430, 140, 170, 220, '#232946']];
  for (const [bx, by, bw, bh, col] of blocks) {
    rect(c, bx, by, bw, bh, col);
    poly(c, [[bx - 6, by], [bx + bw + 6, by], [bx + bw / 2, by - 34]], '#171c38');
  }
  const rngW = mulberry32(7);
  for (let i = 0; i < 26; i++) {
    const wx = 18 + rngW() * 560, wy = 150 + rngW() * 170;
    if (wx > 290 && wx < 430 && wy < 300) continue;
    roundRect(c, wx, wy, 14, 18, 3, rngW() > 0.35 ? '#ffd166' : '#3d4470');
  }
  if (alt.has('window')) roundRect(c, 196, 196, 16, 20, 3, '#3d4470');
  else roundRect(c, 196, 196, 16, 20, 3, '#ffd166');
  // lantern strings (shift: centre lantern colour)
  const lanternCols = ['#ff5d5d', '#ffb703', '#2ec4a6', '#ff8fab', '#ffd166'];
  for (let row = 0; row < 2; row++) {
    const yBase = 96 + row * 74;
    c.beginPath(); c.moveTo(-10, yBase - 26);
    c.quadraticCurveTo(300, yBase + 44, 610, yBase - 26);
    c.strokeStyle = 'rgba(255,247,232,0.5)'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const lx = -10 + t * 620;
      const ly = (1 - t) * (1 - t) * (yBase - 26) + 2 * (1 - t) * t * (yBase + 44) + t * t * (yBase - 26);
      let col = lanternCols[(i + row * 2) % lanternCols.length];
      if (row === 0 && i === 4 && alt.has('lantern')) col = '#4cc9f0';
      ellipse(c, lx, ly + 20, 17, 21, col);
      rect(c, lx - 7, ly - 4, 14, 6, '#7a4a2b');
      line(c, lx, ly + 41, lx, ly + 52, '#ffd166', 3);
      circle(c, lx, ly + 20, 6, 'rgba(255,255,255,0.55)');
    }
  }
  // ground
  rect(c, 0, 438, 600, 102, '#2a2148');
  speckle(c, 23, 70, 6, 448, 594, 532, ['rgba(255,209,102,0.25)', 'rgba(255,255,255,0.14)'], 2);
  // stalls: awnings (shift: left awning stripes), fruit (shift: pile colour)
  function stall(x, awnA, awnB, fruitCol) {
    rect(c, x, 330, 168, 118, '#5b3a5e');
    rect(c, x + 10, 352, 148, 62, '#3d2c63');
    poly(c, [[x - 12, 336], [x + 180, 336], [x + 164, 292], [x + 4, 292]], awnB);
    c.save();
    c.beginPath();
    c.moveTo(x - 12, 336); c.lineTo(x + 180, 336); c.lineTo(x + 164, 292); c.lineTo(x + 4, 292);
    c.closePath(); c.clip();
    for (let i = 0; i < 6; i++) {
      if (i % 2 === 0) rect(c, x - 12 + i * 32, 290, 32, 48, awnA);
    }
    c.restore();
    for (let i = 0; i < 6; i++) {
      c.beginPath(); c.arc(x + 4 + i * 32, 336, 16, 0, Math.PI);
      c.fillStyle = i % 2 ? awnB : awnA; c.fill();
    }
    for (let j = 0; j < 5; j++) {
      const jx = x + 24 + j * 30;
      roundRect(c, jx, 366, 18, 26, 5, ['#ffd166', '#ff8fab', '#2ec4a6', '#4cc9f0', '#ffb703'][j]);
      rect(c, jx + 3, 360, 12, 7, '#7a4a2b');
    }
    rect(c, x - 4, 424, 176, 14, '#8a5a3b');
    for (let pile = 0; pile < 3; pile++) {
      const px = x + 34 + pile * 52;
      for (let k = 0; k < 6; k++) {
        circle(c, px + (k % 3) * 15 - 14, 412 - Math.floor(k / 3) * 14, 10,
          pile === 1 ? fruitCol : ['#ffb703', '#ff8fab', '#2ec4a6'][pile]);
      }
    }
    line(c, x + 6, 448, x + 6, 492, '#7a4a2b', 6);
    line(c, x + 162, 448, x + 162, 492, '#7a4a2b', 6);
  }
  stall(28, alt.has('awning') ? '#2ec4a6' : '#ff5d5d', '#fff7e8', alt.has('fruit') ? '#9b5de5' : '#f4842c');
  stall(404, '#6c5ce7', '#ffd166', '#ef476f');
  // centre sign (shift: star emblem -> crescent emblem)
  roundRect(c, 248, 286, 104, 128, 12, '#fff1d6');
  roundRect(c, 258, 296, 84, 108, 9, '#7a2e4d');
  if (alt.has('sign')) {
    circle(c, 300, 342, 24, '#ffd166');
    circle(c, 312, 334, 20, '#7a2e4d');
  } else {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 12 : 27;
      const px = 300 + Math.cos(a) * r, py = 342 + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = '#ffd166'; c.fill();
  }
  roundRect(c, 276, 382, 48, 8, 4, '#ffd166');
  line(c, 266, 414, 252, 492, '#7a4a2b', 6);
  line(c, 334, 414, 348, 492, '#7a4a2b', 6);
  // umbrella (shift: umbrella appears over the right stall crates)
  if (alt.has('umbrella')) {
    c.beginPath(); c.arc(492, 262, 58, Math.PI, 0); c.closePath();
    c.fillStyle = '#ff8fab'; c.fill();
    line(c, 492, 262, 492, 330, '#7a4a2b', 5);
  }
  // cat on crates (shift: cat gone), teapot steam (shift: steam swirls gone)
  roundRect(c, 206, 452, 52, 40, 5, '#c98f5a');
  roundRect(c, 344, 452, 52, 40, 5, '#b07d4f');
  if (!alt.has('cat')) {
    ellipse(c, 232, 444, 22, 12, '#f4f1de');
    circle(c, 252, 434, 10, '#f4f1de');
    poly(c, [[245, 428], [247, 417], [252, 427]], '#f4f1de');
    poly(c, [[253, 427], [259, 417], [261, 429]], '#f4f1de');
    circle(c, 249, 433, 2, '#17203a'); circle(c, 257, 433, 2, '#17203a');
  }
  ellipse(c, 370, 444, 20, 14, '#4cc9f0');
  poly(c, [[352, 440], [336, 432], [350, 452]], '#4cc9f0');
  circle(c, 370, 428, 5, '#17203a');
  if (!alt.has('steam')) {
    for (const sx of [360, 378]) {
      c.beginPath(); c.moveTo(sx, 420);
      c.bezierCurveTo(sx - 9, 406, sx + 9, 396, sx, 382);
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
    }
  }
  // bunting flags foreground (shift: one flag colour)
  for (let i = 0; i < 10; i++) {
    const fx = 16 + i * 62;
    let col = lanternCols[i % lanternCols.length];
    if (i === 7 && alt.has('flag')) col = '#ffffff';
    poly(c, [[fx, 506], [fx + 34, 506], [fx + 17, 534]], col);
  }
}

/* ---------------- Scene 3 · Alpine Cabin ---------------- */
export function paintAlpineCabin(c, alt) {
  rect(c, 0, 0, 600, 540, gradient(c, 0, 360, [[0, '#a8dadc'], [0.7, '#dff6f5'], [1, '#fff7e8']]));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    line(c, 84 + Math.cos(a) * 44, 80 + Math.sin(a) * 44,
      84 + Math.cos(a) * 56, 80 + Math.sin(a) * 56,
      alt.has('sun') ? '#ff8fab' : '#ffb703', 5);
  }
  circle(c, 84, 80, 36, alt.has('sun') ? '#ff8fab' : '#ffd166');
  cloud(c, 250, 62, 0.8, 'rgba(255,255,255,0.95)');
  cloud(c, 470, 48, 0.65, 'rgba(255,255,255,0.9)');
  // mountains with snow caps (shift: one cap missing)
  poly(c, [[-20, 330], [140, 130], [300, 330]], '#6d8ea0');
  poly(c, [[104, 176], [140, 130], [178, 176], [156, 162], [140, 178], [122, 160]], '#ffffff');
  poly(c, [[210, 330], [390, 108], [560, 330]], '#5b7d94');
  if (!alt.has('snowcap')) {
    poly(c, [[348, 158], [390, 108], [434, 158], [410, 142], [390, 162], [368, 140]], '#ffffff');
  }
  poly(c, [[430, 330], [540, 190], [630, 330]], '#7fa3b5');
  poly(c, [[516, 222], [540, 190], [566, 222], [548, 212], [538, 226], [528, 210]], '#ffffff');
  // snowfield + frozen pond
  rect(c, 0, 322, 600, 218, gradient(c, 322, 540, [[0, '#ffffff'], [1, '#dceefb']]));
  ellipse(c, 448, 472, 118, 40, '#a8dadc');
  ellipse(c, 448, 466, 96, 30, '#c8ecf2');
  line(c, 392, 466, 452, 458, 'rgba(255,255,255,0.8)', 3);
  line(c, 452, 480, 512, 470, 'rgba(255,255,255,0.7)', 3);
  speckle(c, 33, 80, 6, 336, 594, 532, ['#ffffff', '#c8e2f5'], 2.2);
  // pine forest (shift: one pine loses its snow; shift: baubles appear)
  const pines = [[36, 392, 1.05], [92, 368, 0.8], [540, 378, 0.95], [578, 404, 0.75], [492, 352, 0.62]];
  pines.forEach(([px, py, ps], i) => {
    const snowy = true;
    pineTree(c, px, py, ps, '#6b4226', '#1d6f5c', snowy ? '#ffffff' : null);
  });
  if (alt.has('baubles')) {
    for (const [bx, by, col] of [[36, 330, '#ff5d5d'], [24, 356, '#ffd166'], [50, 358, '#4cc9f0'], [36, 382, '#ff8fab']]) {
      circle(c, bx, by, 6, col);
    }
  }
  // cabin (shift: window glow; shift: chimney smoke puffs)
  rect(c, 196, 330, 190, 118, '#8a5a3b');
  for (let y = 346; y < 448; y += 18) rect(c, 196, y, 190, 4, '#74482c');
  poly(c, [[178, 334], [404, 334], [291, 252]], '#5b3a24');
  poly(c, [[196, 318], [386, 318], [291, 252]], '#ffffff');
  rect(c, 340, 262, 26, 48, '#9b5d4f');
  rect(c, 336, 254, 34, 12, '#ffffff');
  const puffs = alt.has('smoke') ? 2 : 4;
  for (let i = 0; i < puffs; i++) {
    circle(c, 348 - i * 20, 234 - i * 26, 11 + i * 4, 'rgba(255,255,255,0.92)');
  }
  rect(c, 272, 376, 40, 72, '#5b3a24');
  circle(c, 304, 414, 4, '#ffd166');
  const winCol = alt.has('window') ? '#3d5a73' : '#ffd166';
  roundRect(c, 216, 360, 36, 36, 5, winCol);
  roundRect(c, 330, 360, 36, 36, 5, '#ffd166');
  line(c, 234, 360, 234, 396, '#5b3a24', 4); line(c, 216, 378, 252, 378, '#5b3a24', 4);
  line(c, 348, 360, 348, 396, '#5b3a24', 4); line(c, 330, 378, 366, 378, '#5b3a24', 4);
  // icicles (shift: icicles gone)
  if (!alt.has('icicles')) {
    for (let i = 0; i < 6; i++) {
      const ix = 206 + i * 34;
      poly(c, [[ix, 336], [ix + 10, 336], [ix + 5, 362 + (i % 3) * 8]], '#bde8f5');
    }
  }
  // snowman (shift: scarf colour), sled (shift: sled colour)
  circle(c, 128, 452, 34, '#ffffff');
  circle(c, 128, 402, 24, '#ffffff');
  circle(c, 120, 396, 3.5, '#17203a'); circle(c, 136, 396, 3.5, '#17203a');
  poly(c, [[128, 402], [152, 406], [128, 410]], '#f4842c');
  roundRect(c, 104, 420, 48, 13, 6, alt.has('scarf') ? '#2ec4a6' : '#ff5d5d');
  rect(c, 138, 430, 12, 30, alt.has('scarf') ? '#2ec4a6' : '#ff5d5d');
  line(c, 104, 440, 66, 412, '#6b4226', 5);
  line(c, 152, 440, 190, 418, '#6b4226', 5);
  circle(c, 128, 446, 4, '#17203a'); circle(c, 128, 464, 4, '#17203a');
  const sled = alt.has('sled') ? '#6c5ce7' : '#e4572e';
  roundRect(c, 404, 398, 86, 18, 7, sled);
  roundRect(c, 418, 372, 30, 28, 4, '#2ec4a6');
  rect(c, 430, 372, 6, 28, '#ffd166'); rect(c, 418, 383, 30, 6, '#ffd166');
  roundRect(c, 452, 378, 24, 22, 4, '#ff8fab');
  rect(c, 462, 378, 5, 22, '#ffffff');
  line(c, 412, 416, 412, 432, '#5b3a24', 5); line(c, 480, 416, 480, 432, '#5b3a24', 5);
  line(c, 398, 434, 498, 434, '#8a5a3b', 6);
  c.beginPath(); c.arc(498, 426, 9, -Math.PI / 2, Math.PI / 2);
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 6; c.stroke();
  // deer at the treeline (shift: deer gone), fence bird (shift: bird colour)
  if (!alt.has('deer')) {
    ellipse(c, 512, 330, 30, 18, '#b07d4f');
    line(c, 534, 322, 548, 296, '#b07d4f', 11);
    ellipse(c, 554, 292, 13, 9, '#b07d4f', -0.4);
    line(c, 548, 284, 540, 262, '#7a4a2b', 4); line(c, 556, 282, 560, 258, '#7a4a2b', 4);
    line(c, 540, 270, 528, 262, '#7a4a2b', 3); line(c, 560, 268, 572, 260, '#7a4a2b', 3);
    for (const lx of [492, 506, 524, 536]) line(c, lx, 344, lx, 372, '#9a6a40', 6);
    circle(c, 500, 326, 4, '#fff7e8'); circle(c, 518, 334, 3.5, '#fff7e8');
    circle(c, 558, 290, 2.5, '#17203a');
  }
  for (let i = 0; i < 5; i++) {
    rect(c, 24 + i * 40, 478, 8, 44, '#8a5a3b');
  }
  rect(c, 16, 492, 176, 7, '#a9714b');
  const bird = alt.has('bird') ? '#ff8fab' : '#4cc9f0';
  ellipse(c, 108, 472, 13, 10, bird);
  circle(c, 119, 464, 7, bird);
  poly(c, [[125, 464], [135, 467], [125, 470]], '#f4842c');
  poly(c, [[96, 470], [80, 460], [94, 480]], bird);
  circle(c, 121, 462, 2, '#17203a');
  // footprints to the door (shift: footprints gone)
  for (let i = 0; i < (alt.has('prints') ? 0 : 5); i++) {
    ellipse(c, 250 + i * 16, 516 - i * 13, 7, 4, '#c3dcee', 0.5);
  }
}

/* ---------------- Scene 4 · Coral Reef ---------------- */
export function paintCoralReef(c, alt) {
  rect(c, 0, 0, 600, 540, gradient(c, 0, 540, [[0, '#48cae4'], [0.5, '#0096c7'], [1, '#023e8a']]));
  for (let i = 0; i < 5; i++) {
    poly(c, [[40 + i * 120, 0], [96 + i * 120, 0], [170 + i * 120, 540], [60 + i * 120, 540]],
      'rgba(255,255,255,0.07)');
  }
  speckle(c, 44, 90, 6, 6, 594, 470, ['rgba(255,255,255,0.5)', 'rgba(168,218,220,0.6)'], 2);
  // sandy floor + rocks
  poly(c, [[0, 478], [160, 452], [340, 476], [600, 448], [600, 540], [0, 540]], '#f4d58d');
  speckle(c, 45, 60, 6, 470, 594, 532, ['#e9c46a', '#fff3d6'], 2.4);
  ellipse(c, 84, 470, 74, 30, '#5b7d94');
  ellipse(c, 520, 462, 84, 34, '#527a8f');
  // corals (shift: staghorn colour), seaweed (shift: tall frond shorter)
  function staghorn(x, y, col) {
    for (const [dx, h, lean] of [[-26, 62, -14], [0, 88, 0], [26, 66, 14], [-12, 44, -8], [14, 48, 9]]) {
      line(c, x + dx, y, x + dx + lean, y - h, col, 11);
      circle(c, x + dx + lean, y - h, 8, col);
    }
  }
  staghorn(92, 478, alt.has('coral') ? '#ffd166' : '#ff8fab');
  staghorn(516, 470, '#f4842c');
  for (const [cx, cy] of [[180, 486], [420, 492]]) {
    circle(c, cx, cy, 24, '#ef476f'); circle(c, cx - 22, cy + 8, 16, '#ff8fab');
    circle(c, cx + 22, cy + 8, 16, '#ff8fab');
    speckle(c, cx, 14, cx - 20, cy - 16, cx + 20, cy + 12, ['#ffffff'], 1.8);
  }
  function seaweed(x, h, col) {
    c.beginPath(); c.moveTo(x, 500);
    c.bezierCurveTo(x - 16, 500 - h * 0.35, x + 16, 500 - h * 0.65, x - 4, 500 - h);
    c.strokeStyle = col; c.lineWidth = 10; c.lineCap = 'round'; c.stroke();
  }
  seaweed(36, alt.has('seaweed') ? 74 : 150, '#2a9d8f');
  seaweed(58, 112, '#1d7a6f');
  seaweed(566, 138, '#2a9d8f');
  seaweed(544, 96, '#1d7a6f');
  // turtle (shift: shell pattern colour)
  ellipse(c, 300, 196, 78, 52, '#2a9d8f');
  ellipse(c, 300, 188, 62, 40, alt.has('turtle') ? '#9b5de5' : '#40916c');
  for (const [sx, sy] of [[272, 176], [306, 168], [330, 192], [288, 204], [318, 214]]) {
    poly(c, [[sx, sy - 14], [sx + 13, sy - 5], [sx + 9, sy + 12], [sx - 9, sy + 12], [sx - 13, sy - 5]],
      alt.has('turtle') ? '#c77dff' : '#74c69d');
  }
  circle(c, 386, 182, 20, '#74c69d');
  circle(c, 392, 176, 3.5, '#17203a');
  ellipse(c, 248, 240, 26, 12, '#74c69d', 0.7);
  ellipse(c, 352, 242, 26, 12, '#74c69d', -0.7);
  ellipse(c, 232, 168, 22, 10, '#74c69d', -0.6);
  // fish school (shift: one fish colour), lone fish (shift: gone)
  function fish(x, y, s, col, flip = 1) {
    ellipse(c, x, y, 22 * s, 12 * s, col);
    poly(c, [[x - 20 * s * flip, y], [x - 36 * s * flip, y - 12 * s], [x - 36 * s * flip, y + 12 * s]], col);
    circle(c, x + 12 * s * flip, y - 3 * s, 3 * s, '#17203a');
    line(c, x + 2 * s, y - 10 * s, x + 2 * s, y + 10 * s, 'rgba(255,255,255,0.65)', 4 * s);
  }
  const school = [[120, 130], [172, 104], [128, 176], [196, 150], [84, 212]];
  school.forEach(([fx, fy], i) => {
    const col = i === 3 && alt.has('fish') ? '#2ec4a6' : '#ffd166';
    fish(fx, fy, 0.85, col);
  });
  if (!alt.has('lonefish')) fish(478, 318, 1.05, '#ff8fab', -1);
  fish(452, 120, 0.8, '#4cc9f0', -1);
  fish(508, 164, 0.65, '#4cc9f0', -1);
  // jellyfish (shift: second jellyfish appears)
  function jelly(x, y, col) {
    c.beginPath(); c.arc(x, y, 30, Math.PI, 0); c.closePath();
    c.fillStyle = col; c.fill();
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(x + i * 11, y);
      c.bezierCurveTo(x + i * 11 - 8, y + 26, x + i * 11 + 8, y + 44, x + i * 11, y + 68);
      c.strokeStyle = col; c.lineWidth = 5; c.stroke();
    }
    circle(c, x - 10, y - 14, 3, '#17203a'); circle(c, x + 10, y - 14, 3, '#17203a');
  }
  jelly(112, 308, 'rgba(255,143,171,0.9)');
  if (alt.has('jelly')) jelly(492, 238, 'rgba(199,125,255,0.9)');
  // treasure chest (shift: lid open with gems), clam (shift: pearl shown)
  roundRect(c, 252, 448, 96, 52, 8, '#8a5a3b');
  rect(c, 252, 468, 96, 8, '#6b4226');
  if (alt.has('chest')) {
    poly(c, [[252, 450], [348, 450], [330, 408], [270, 408]], '#a9714b');
    for (const [gx, gy, col] of [[278, 442, '#ff5d5d'], [300, 434, '#ffd166'], [322, 442, '#2ec4a6']]) {
      poly(c, [[gx, gy - 12], [gx + 10, gy], [gx, gy + 12], [gx - 10, gy]], col);
    }
  } else {
    c.beginPath(); c.arc(300, 450, 48, Math.PI, 0); c.closePath();
    c.fillStyle = '#a9714b'; c.fill();
  }
  roundRect(c, 290, 458, 20, 24, 5, '#ffd166');
  circle(c, 300, 468, 5, '#7a4a2b');
  ellipse(c, 160, 502, 34, 16, '#c77dff');
  if (alt.has('clam')) {
    ellipse(c, 160, 478, 34, 16, '#e0aaff', -0.25);
    circle(c, 160, 494, 11, '#ffffff');
    circle(c, 156, 490, 4, '#ffe5ec');
  } else {
    ellipse(c, 160, 492, 34, 15, '#e0aaff');
  }
  // starfish (shift: colour), crab (shift: appears), bubbles (shift: column gone)
  function starfish(x, y, col) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 11 : 26;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = col; c.fill();
    circle(c, x, y, 4, 'rgba(255,255,255,0.7)');
  }
  starfish(452, 502, alt.has('starfish') ? '#4cc9f0' : '#f4842c');
  if (alt.has('crab')) {
    ellipse(c, 392, 512, 22, 14, '#ff5d5d');
    circle(c, 368, 496, 11, '#ff5d5d'); circle(c, 416, 496, 11, '#ff5d5d');
    circle(c, 384, 498, 3, '#17203a'); circle(c, 400, 498, 3, '#17203a');
    for (const lx of [372, 382, 402, 412]) line(c, lx, 520, lx - 6, 532, '#e4572e', 4);
  }
  if (!alt.has('bubbles')) {
    for (let i = 0; i < 6; i++) {
      c.beginPath(); c.arc(392 + (i % 2) * 16, 150 - i * 24, 6 + (i % 3) * 3, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.5; c.stroke();
    }
  }
  // anchor half-buried
  line(c, 228, 392, 228, 452, '#3d405b', 9);
  c.beginPath(); c.arc(228, 384, 12, 0, Math.PI * 2);
  c.strokeStyle = '#3d405b'; c.lineWidth = 7; c.stroke();
  line(c, 200, 408, 256, 408, '#3d405b', 8);
  c.beginPath(); c.arc(228, 428, 34, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = '#3d405b'; c.lineWidth = 9; c.stroke();
}

/* ---------------- Scene registry: art + authored shifts, gentle first ---------------- */
function diff(id, x, y, r, label) { return { id, x, y, r, label }; }

export const SCENES = [
  {
    id: 'harbor', title: 'Harbor Dawn', tagline: 'First light over the pier',
    paint: paintHarborDawn,
    diffs: [
      diff('lighthouse', 492, 232, 44, 'Lighthouse bands changed colour'),
      diff('sail', 240, 360, 40, 'Sail turned coral'),
      diff('sun', 108, 94, 46, 'Sun grew a rose halo'),
      diff('roof', 69, 238, 38, 'First roof turned teal'),
      diff('cat', 306, 462, 34, 'Pier cat turned ginger'),
      diff('buoy', 428, 424, 30, 'Buoy turned gold'),
      diff('windows', 152, 290, 34, 'House windows went dark'),
      diff('gull', 292, 140, 30, 'A gull slipped away'),
      diff('barrels', 504, 460, 34, 'A barrel rolled off'),
      diff('cloud', 438, 54, 40, 'A small cloud dissolved'),
    ],
  },
  {
    id: 'market', title: 'Night Market', tagline: 'Lanterns, fruit and one smug cat',
    paint: paintNightMarket,
    diffs: [
      diff('moon', 512, 78, 42, 'Crescent moon filled in'),
      diff('sign', 300, 342, 44, 'Sign emblem changed'),
      diff('awning', 112, 312, 48, 'Left awning changed stripes'),
      diff('lantern', 300, 128, 34, 'Centre lantern turned blue'),
      diff('fruit', 112, 402, 38, 'Fruit pile turned violet'),
      diff('cat', 238, 438, 34, 'Market cat vanished'),
      diff('umbrella', 492, 262, 50, 'An umbrella opened'),
      diff('window', 204, 206, 28, 'A window went dark'),
      diff('steam', 370, 404, 30, 'Teapot steam stopped'),
      diff('flag', 467, 518, 30, 'A bunting flag turned white'),
    ],
  },
  {
    id: 'alpine', title: 'Alpine Cabin', tagline: 'Snow, smoke and a patient deer',
    paint: paintAlpineCabin,
    diffs: [
      diff('scarf', 128, 426, 38, 'Snowman scarf turned mint'),
      diff('deer', 524, 322, 46, 'The deer wandered off'),
      diff('sled', 446, 416, 44, 'Sled turned violet'),
      diff('smoke', 298, 168, 40, 'Chimney smoke thinned'),
      diff('window', 234, 378, 32, 'Cabin window went dark'),
      diff('sun', 84, 80, 42, 'Sun blushed pink'),
      diff('snowcap', 390, 126, 44, 'A snow cap melted'),
      diff('prints', 282, 492, 40, 'Footprints to the door vanished'),
      diff('icicles', 290, 348, 40, 'Icicles dropped away'),
      diff('baubles', 36, 356, 42, 'Baubles appeared on the pine'),
    ],
  },
  {
    id: 'reef', title: 'Coral Reef', tagline: 'A turtle, a chest and hidden treasure',
    paint: paintCoralReef,
    diffs: [
      diff('turtle', 300, 190, 56, 'Turtle shell turned violet'),
      diff('chest', 300, 436, 48, 'Treasure chest opened'),
      diff('jelly', 492, 252, 46, 'A second jellyfish drifted in'),
      diff('coral', 92, 430, 44, 'Staghorn coral turned gold'),
      diff('clam', 160, 490, 38, 'Clam opened on a pearl'),
      diff('fish', 196, 150, 36, 'A school fish turned mint'),
      diff('starfish', 452, 502, 32, 'Starfish turned blue'),
      diff('lonefish', 478, 318, 40, 'The pink fish swam off'),
      diff('seaweed', 36, 394, 42, 'Tall seaweed shrank'),
      diff('bubbles', 398, 92, 36, 'Bubble column stopped'),
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}
