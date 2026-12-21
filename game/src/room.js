// The room itself: one clockmaker's study in a single frame, drawn with canvas paths.
// Warm lamplight against blue moonlight; every puzzle object is part of the furniture.

export const W = 1280;
export const H = 720;

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
export function fillRR(c, x, y, w, h, r, color) {
  rr(c, x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function poly(c, pts, color) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function ellipse(c, x, y, rx, ry, color) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function woodPanel(c, x, y, w, h, base, dark) {
  fillRR(c, x, y, w, h, 6, base);
  c.strokeStyle = dark;
  c.lineWidth = 3;
  rr(c, x + 9, y + 9, w - 18, h - 18, 4);
  c.stroke();
  c.strokeStyle = 'rgba(255,220,170,0.14)';
  c.lineWidth = 1.5;
  rr(c, x + 13, y + 13, w - 26, h - 26, 3);
  c.stroke();
}

// ---------- architecture ----------
function drawWallsAndFloor(c) {
  // back wall
  const wall = c.createLinearGradient(0, 40, 0, 540);
  wall.addColorStop(0, '#3d4a63');
  wall.addColorStop(0.65, '#33405a');
  wall.addColorStop(1, '#2a3550');
  c.fillStyle = wall;
  c.fillRect(170, 40, 940, 500);
  // damask dots on the wallpaper
  c.fillStyle = 'rgba(190,205,235,0.07)';
  for (let y = 76; y < 520; y += 44)
    for (let x = 206 + ((y / 44) % 2) * 22; x < 1090; x += 44) {
      c.beginPath();
      c.arc(x, y, 3.2, 0, Math.PI * 2);
      c.fill();
    }
  // side walls
  poly(c, [[0, 0], [170, 40], [170, 540], [0, 720]], '#26314a');
  poly(c, [[1280, 0], [1110, 40], [1110, 540], [1280, 720]], '#232d44');
  poly(c, [[0, 0], [1280, 0], [1110, 40], [170, 40]], '#1c2438');
  // wainscoting
  c.fillStyle = '#4a3421';
  c.fillRect(170, 462, 940, 78);
  c.fillStyle = '#5d422a';
  c.fillRect(170, 462, 940, 7);
  for (let x = 196; x < 1080; x += 92) woodPanel(c, x, 480, 72, 48, '#513a24', '#382716');
  poly(c, [[0, 612], [170, 462], [170, 540], [0, 720]], '#3d2b1a');
  poly(c, [[1280, 612], [1110, 462], [1110, 540], [1280, 720]], '#372716');
  // floor boards in perspective
  poly(c, [[170, 540], [1110, 540], [1280, 720], [0, 720]], '#6b4a2c');
  c.strokeStyle = 'rgba(40,24,10,0.55)';
  c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const bx = 170 + i * 94;
    const fx = i * 128;
    c.beginPath();
    c.moveTo(bx, 540);
    c.lineTo(fx, 720);
    c.stroke();
  }
  for (let i = 1; i < 5; i++) {
    const y = 540 + i * i * 11;
    const inset = (y - 540) * 0.94;
    c.beginPath();
    c.moveTo(170 - inset, y);
    c.lineTo(1110 + inset, y);
    c.stroke();
  }
  const sheen = c.createLinearGradient(0, 540, 0, 720);
  sheen.addColorStop(0, 'rgba(255,190,110,0.16)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.28)');
  poly(c, [[170, 540], [1110, 540], [1280, 720], [0, 720]], sheen);
  // rug
  poly(c, [[430, 566], [880, 566], [980, 706], [330, 706]], '#6e2f35');
  poly(c, [[452, 578], [860, 578], [944, 694], [368, 694]], '#7d3840');
  poly(c, [[486, 594], [828, 594], [892, 678], [422, 678]], '#8c454d');
  c.strokeStyle = 'rgba(240,205,150,0.5)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(452, 578); c.lineTo(860, 578); c.lineTo(944, 694); c.lineTo(368, 694); c.closePath();
  c.stroke();
}

function drawWindow(c, t) {
  // tall arched window on the left wall, moonlight spilling in
  poly(c, [[38, 120], [138, 150], [138, 470], [38, 540]], '#101a30');
  poly(c, [[48, 138], [128, 164], [128, 452], [48, 516]], '#16263f');
  ellipse(c, 92, 215, 17, 23, '#e8eef7');
  ellipse(c, 84, 208, 14, 19, '#16263f');
  c.fillStyle = '#cfe0f5';
  const stars = [[60, 180], [112, 300], [70, 360], [118, 410], [58, 450], [100, 260]];
  for (const [x, y] of stars) {
    const tw = 0.55 + 0.45 * Math.sin(t / 700 + x);
    c.globalAlpha = tw;
    c.beginPath(); c.arc(x, y, 2, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  c.strokeStyle = '#4a3421';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(38, 120); c.lineTo(138, 150); c.lineTo(138, 470); c.lineTo(38, 540); c.closePath();
  c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(88, 135); c.lineTo(88, 505); c.stroke();
  c.beginPath(); c.moveTo(38, 330); c.lineTo(138, 310); c.stroke();
  // moonlight shaft
  const shaft = c.createLinearGradient(120, 300, 560, 640);
  shaft.addColorStop(0, 'rgba(170,200,240,0.20)');
  shaft.addColorStop(1, 'rgba(170,200,240,0)');
  poly(c, [[128, 200], [128, 470], [640, 690], [420, 690]], shaft);
}

// ---------- furniture & puzzle objects ----------
function drawGrandfatherClock(c, s, t) {
  const x = 216, y = 118;
  ellipse(c, x + 58, 548, 72, 13, 'rgba(0,0,0,0.35)');
  woodPanel(c, x, y, 116, 428, '#5a3d22', '#3c2812');
  fillRR(c, x - 8, y - 16, 132, 26, 8, '#6b4a2a');
  ellipse(c, x + 58, y - 24, 13, 13, '#c9a24d');
  // face: stopped at 7:24 — the clue hiding in plain sight
  ellipse(c, x + 58, y + 66, 44, 44, '#e9dfc8');
  ellipse(c, x + 58, y + 66, 44, 44, 'rgba(0,0,0,0)');
  c.strokeStyle = '#8a6a33';
  c.lineWidth = 5;
  c.beginPath(); c.arc(x + 58, y + 66, 44, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#3a2c18';
  c.font = 'bold 15px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    c.fillText(n, x + 58 + Math.cos(a) * 32, y + 66 + Math.sin(a) * 32);
  });
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.beginPath();
    c.arc(x + 58 + Math.cos(a) * 39, y + 66 + Math.sin(a) * 39, 1.8, 0, Math.PI * 2);
    c.fill();
  }
  const hourA = ((7 + 24 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (24 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#2c2010';
  c.lineCap = 'round';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(x + 58, y + 66); c.lineTo(x + 58 + Math.cos(hourA) * 24, y + 66 + Math.sin(hourA) * 24); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(x + 58, y + 66); c.lineTo(x + 58 + Math.cos(minA) * 35, y + 66 + Math.sin(minA) * 35); c.stroke();
  ellipse(c, x + 58, y + 66, 5, 5, '#8a6a33');
  // glass door, pendulum, weights
  fillRR(c, x + 18, y + 138, 80, 238, 6, 'rgba(16,22,36,0.88)');
  c.strokeStyle = '#3c2812';
  c.lineWidth = 4;
  rr(c, x + 18, y + 138, 80, 238, 6);
  c.stroke();
  const swing = s.flags.clockWound ? Math.sin(t / 480) * 0.23 : 0.1;
  const px = x + 58 + Math.sin(swing) * 150;
  const py = y + 150 + Math.cos(swing) * 150;
  c.strokeStyle = '#c9a24d';
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(x + 58, y + 150); c.lineTo(px, py); c.stroke();
  ellipse(c, px, py + 16, 19, 19, '#d9b45c');
  ellipse(c, px - 6, py + 10, 6, 6, '#f4e2a8');
  fillRR(c, x + 28, y + 170, 11, 96, 5, '#7d6435');
  fillRR(c, x + 77, y + 170, 11, 96, 5, '#7d6435');
  // crank socket + secret compartment
  ellipse(c, x + 92, y + 118, 8, 8, '#2c2010');
  ellipse(c, x + 92, y + 118, 4, 4, '#c9a24d');
  if (s.flags.clockWound) {
    fillRR(c, x + 24, y + 392, 68, 34, 4, '#241708');
    if (!s.inventory.includes('goldKey')) drawKeyIcon(c, x + 58, y + 409, 0.8, '#e8c766');
  } else {
    woodPanel(c, x + 24, y + 392, 68, 34, '#513a24', '#382716');
  }
  // glass shine
  poly(c, [[x + 26, y + 146], [x + 48, y + 146], [x + 30, y + 368], [x + 22, y + 368]], 'rgba(200,220,250,0.10)');
}

const BOOK_COLORS = ['#7d3840', '#2f5d50', '#34507d', '#8a6a33', '#5d3a6e', '#93502e', '#3a6e7d', '#6e2f35'];
function drawBookshelf(c, s) {
  const x = 356, y = 146;
  ellipse(c, x + 104, 500, 118, 12, 'rgba(0,0,0,0.32)');
  woodPanel(c, x, y, 208, 348, '#4f3620', '#33220f');
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 24 + shelf * 108;
    fillRR(c, x + 14, sy, 180, 84, 3, '#2c1e10');
    let bx = x + 22;
    let i = shelf * 7;
    while (bx < x + 172) {
      const bw = 13 + ((i * 37) % 9);
      const bh = 58 + ((i * 53) % 20);
      const lean = i % 11 === 5 ? 0.1 : 0;
      c.save();
      c.translate(bx + bw / 2, sy + 84);
      c.rotate(lean);
      fillRR(c, -bw / 2, -bh, bw, bh, 2, BOOK_COLORS[i % BOOK_COLORS.length]);
      c.fillStyle = 'rgba(240,220,170,0.75)';
      c.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 2.5);
      c.fillRect(-bw / 2 + 2, -16, bw - 4, 2.5);
      c.restore();
      bx += bw + 3;
      i++;
    }
    fillRR(c, x + 10, sy + 84, 188, 9, 2, '#5d422a');
  }
  // globe on top
  ellipse(c, x + 160, y - 34, 30, 30, '#3a6e7d');
  c.strokeStyle = 'rgba(230,240,250,0.55)';
  c.lineWidth = 2;
  c.beginPath(); c.ellipse(x + 160, y - 34, 30, 11, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(x + 160, y - 34, 12, 30, 0, 0, Math.PI * 2); c.stroke();
  poly(c, [[x + 146, y - 6], [x + 174, y - 6], [x + 166, y + 2], [x + 154, y + 2]], '#8a6a33');
  // candle
  fillRR(c, x + 34, y - 30, 12, 30, 3, '#e9dfc8');
  ellipse(c, x + 40, y - 38, 5, 9, '#ffca7a');
  glow(c, x + 40, y - 38, 46, 'rgba(255,180,90,0.28)');
}

function drawPainting(c) {
  const x = 596, y = 112, w = 196, h = 150;
  fillRR(c, x - 10, y - 10, w + 20, h + 20, 4, '#8a6a33');
  fillRR(c, x - 4, y - 4, w + 8, h + 8, 3, '#c9a24d');
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#14264a');
  sky.addColorStop(1, '#2c4a72');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  ellipse(c, x + 152, y + 40, 21, 21, '#eef2f8');
  ellipse(c, x + 143, y + 34, 18, 18, '#1b3358');
  // hills + a lit cottage
  poly(c, [[x, y + 118], [x + 70, y + 84], [x + 140, y + 112], [x + w, y + 92], [x + w, y + h], [x, y + h]], '#1d3350');
  poly(c, [[x, y + 132], [x + 90, y + 106], [x + w, y + 128], [x + w, y + h], [x, y + h]], '#16283f');
  fillRR(c, x + 118, y + 104, 34, 26, 2, '#0f1e33');
  poly(c, [[x + 112, y + 106], [x + 135, y + 88], [x + 158, y + 106]], '#0a1626');
  fillRR(c, x + 128, y + 112, 9, 10, 1, '#ffca7a');
  glow(c, x + 132, y + 117, 26, 'rgba(255,190,100,0.35)');
  // stars: three bright ones in a row — the order the safe wants
  const stars = [[24, 30], [58, 18], [92, 38], [40, 62], [120, 24], [170, 74], [150, 96], [76, 74]];
  c.fillStyle = '#e8eef7';
  for (const [sx, sy] of stars) { c.beginPath(); c.arc(x + sx, y + sy, 1.8, 0, Math.PI * 2); c.fill(); }
  const bright = [[30, 46], [66, 34], [102, 50]];
  for (const [sx, sy] of bright) {
    glow(c, x + sx, y + sy, 15, 'rgba(255,240,200,0.55)');
    c.fillStyle = '#fff3cf';
    c.beginPath(); c.arc(x + sx, y + sy, 3.4, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(255,240,200,0.4)';
  c.lineWidth = 1.4;
  c.setLineDash([4, 4]);
  c.beginPath();
  c.moveTo(x + 30, y + 46); c.lineTo(x + 66, y + 34); c.lineTo(x + 102, y + 50);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#e9dfc8';
  c.font = 'italic 15px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('“Seven, then the minutes.”', x + w / 2, y + h + 30);
}

function drawSafe(c, s) {
  const x = 626, y = 322, w = 136, h = 116;
  fillRR(c, x - 6, y - 6, w + 12, h + 12, 8, '#23272e');
  const open = s.anim.safe; // 0..1
  // interior
  fillRR(c, x + 8, y + 8, w - 16, h - 16, 5, '#14161a');
  if (open > 0.35) {
    fillRR(c, x + 16, y + 66, 46, 30, 3, '#3a5d3a'); // stack of notes
    c.fillStyle = '#cfe3c0';
    c.font = 'bold 13px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('$', x + 39, y + 86);
    if (!s.inventory.includes('crank')) drawCrankIcon(c, x + 94, y + 52, 1.15);
    ellipse(c, x + 92, y + 88, 17, 10, '#d9b45c');
    ellipse(c, x + 86, y + 84, 6, 4, '#f4e2a8');
  }
  // door swings toward viewer-left, drawn foreshortened
  const dw = w * (1 - open * 0.82);
  if (dw > 8) {
    const door = c.createLinearGradient(x, y, x + dw, y + h);
    door.addColorStop(0, '#4b5563');
    door.addColorStop(0.5, '#39414d');
    door.addColorStop(1, '#2b323d');
    rr(c, x, y, dw, h, 7);
    c.fillStyle = door;
    c.fill();
    c.strokeStyle = '#171b21';
    c.lineWidth = 3;
    c.stroke();
    if (open < 0.4) {
      // combination dial
      ellipse(c, x + 44, y + 58, 27, 27, '#22272f');
      ellipse(c, x + 44, y + 58, 21, 21, '#c9a24d');
      ellipse(c, x + 44, y + 58, 9, 9, '#39414d');
      c.fillStyle = '#2c2010';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        c.beginPath();
        c.arc(x + 44 + Math.cos(a) * 16, y + 58 + Math.sin(a) * 16, 2, 0, Math.PI * 2);
        c.fill();
      }
      // keypad beside the dial
      fillRR(c, x + 84, y + 26, 40, 64, 5, '#1b1f26');
      for (let r = 0; r < 4; r++)
        for (let col = 0; col < 3; col++)
          fillRR(c, x + 90 + col * 11, y + 33 + r * 14, 8, 10, 2, '#5b6a7d');
      ellipse(c, x + 104, y + 18, 4.5, 4.5, s.flags.safeOpen ? '#7dd87d' : '#e05a4e');
    }
  }
  c.fillStyle = 'rgba(220,228,240,0.75)';
  c.font = 'bold 12px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('WALL SAFE', x + w / 2, y - 14);
}

function drawDesk(c, s, t) {
  const x = 500, y = 452;
  ellipse(c, x + 180, 612, 220, 20, 'rgba(0,0,0,0.38)');
  // legs + body
  fillRR(c, x + 14, y + 74, 18, 84, 4, '#4a3018');
  fillRR(c, x + 328, y + 74, 18, 84, 4, '#4a3018');
  woodPanel(c, x, y + 26, 360, 66, '#5d4023', '#3c2812');
  // drawer (lock #1)
  const slide = s.anim.drawer * 34;
  fillRR(c, x + 96 - slide * 0.25, y + 40 + slide * 0.35, 168, 42, 5, s.flags.drawerOpen ? '#2c1c0c' : '#6b4a2a');
  c.strokeStyle = '#382716';
  c.lineWidth = 3;
  rr(c, x + 96 - slide * 0.25, y + 40 + slide * 0.35, 168, 42, 5);
  c.stroke();
  if (s.flags.drawerOpen) {
    fillRR(c, x + 108 - slide * 0.25, y + 46 + slide * 0.35, 64, 30, 2, '#e9dfc8'); // the note
    c.strokeStyle = '#8a7a5c';
    c.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(x + 116 - slide * 0.25, y + 54 + i * 8 + slide * 0.35);
      c.lineTo(x + 164 - slide * 0.25, y + 54 + i * 8 + slide * 0.35);
      c.stroke();
    }
    if (!s.inventory.includes('screwdriver')) drawScrewdriverIcon(c, x + 214, y + 62 + slide * 0.35, 1);
  } else {
    ellipse(c, x + 180, y + 54, 9, 9, '#c9a24d');
    fillRR(c, x + 177, y + 54, 6, 11, 3, '#2c2010');
    c.strokeStyle = '#d9b45c';
    c.lineWidth = 4;
    c.beginPath(); c.arc(x + 180, y + 80, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  // desktop
  poly(c, [[x - 16, y + 30], [x + 376, y + 30], [x + 348, y - 8], [x + 12, y - 8]], '#7a5630');
  poly(c, [[x - 16, y + 30], [x + 376, y + 30], [x + 376, y + 40], [x - 16, y + 40]], '#5d4023');
  // papers, ink, gears — a clockmaker's bench
  c.save();
  c.translate(x + 150, y + 8);
  c.rotate(-0.06);
  fillRR(c, -52, -16, 104, 34, 2, '#e9dfc8');
  c.strokeStyle = '#7d6c4e';
  c.lineWidth = 1.6;
  c.beginPath(); c.arc(-24, 1, 13, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(18, 1, 9, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t / 4000;
    c.beginPath();
    c.moveTo(-24 + Math.cos(a) * 13, 1 + Math.sin(a) * 13);
    c.lineTo(-24 + Math.cos(a) * 17, 1 + Math.sin(a) * 17);
    c.stroke();
  }
  c.restore();
  drawGear(c, x + 262, y + 10, 15, t / 900, '#c9a24d');
  drawGear(c, x + 292, y + 16, 10, -t / 700, '#9aa7b8');
  fillRR(c, x + 316, y - 6, 16, 20, 3, '#1b2a44');
  ellipse(c, x + 324, y - 6, 8, 3.5, '#0d1524');
  // teapot
  ellipse(c, x + 52, y + 10, 22, 16, '#7d3840');
  ellipse(c, x + 52, y - 6, 8, 5, '#93505a');
  c.strokeStyle = '#7d3840';
  c.lineWidth = 5;
  c.beginPath(); c.arc(x + 76, y + 8, 10, -1.1, 1.1); c.stroke();
  // lamp with warm glow (flickers a touch)
  const flicker = 0.92 + 0.08 * Math.sin(t / 90) * Math.sin(t / 37);
  glow(c, x + 330, y - 66, 190 * flicker, 'rgba(255,176,92,0.30)');
  c.strokeStyle = '#2c2010';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(x + 330, y + 16); c.quadraticCurveTo(x + 344, y - 30, x + 330, y - 56); c.stroke();
  ellipse(c, x + 330, y + 18, 20, 6, '#2c2010');
  poly(c, [[x + 302, y - 44], [x + 358, y - 44], [x + 344, y - 84], [x + 316, y - 84]], '#2f5d50');
  ellipse(c, x + 330, y - 44, 28, 6, '#ffca7a');
  glow(c, x + 330, y - 50, 60, 'rgba(255,205,130,0.55)');
}

function drawGear(c, x, y, r, rot, color) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    c.save();
    c.rotate((i / 8) * Math.PI * 2);
    c.fillRect(-r * 0.16, -r * 1.25, r * 0.32, r * 0.45);
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.globalCompositeOperation = 'destination-out';
  c.beginPath(); c.arc(0, 0, r * 0.38, 0, Math.PI * 2); c.fill();
  c.globalCompositeOperation = 'source-over';
  c.restore();
}

function drawDoor(c, s, t) {
  const x = 896, y = 128, w = 148, h = 412;
  ellipse(c, x + w / 2, 552, 96, 14, 'rgba(0,0,0,0.38)');
  fillRR(c, x - 12, y - 14, w + 24, h + 14, 8, '#3c2812');
  // light beyond the door as it opens
  const open = s.anim.door;
  if (open > 0.02) {
    const light = c.createLinearGradient(x, y, x + w, y + h);
    light.addColorStop(0, '#fff3cf');
    light.addColorStop(1, '#ffb45c');
    c.fillStyle = light;
    c.fillRect(x, y, w, h);
    glow(c, x + w / 2, y + h / 2, 260 * open, 'rgba(255,205,130,0.5)');
    poly(c, [[x, y + h], [x + w, y + h], [x + w + 130, 720], [x - 60, 720]], `rgba(255,205,130,${0.28 * open})`);
  } else {
    c.fillStyle = '#241708';
    c.fillRect(x, y, w, h);
  }
  // the door leaf, foreshortened as it swings
  const dw = w * (1 - open * 0.86);
  if (dw > 10) {
    const dx = x + (w - dw);
    woodPanel(c, dx, y, dw, h, '#5a3d22', '#382716');
    if (dw > 70) {
      woodPanel(c, dx + 16, y + 26, dw - 32, 150, '#513a24', '#33220f');
      woodPanel(c, dx + 16, y + 206, dw - 32, 150, '#513a24', '#33220f');
    }
    // handle + keyhole (lock #3)
    ellipse(c, dx + 20, y + 226, 11, 11, '#d9b45c');
    ellipse(c, dx + 17, y + 222, 4, 4, '#f4e2a8');
    fillRR(c, dx + 12, y + 244, 16, 30, 5, '#c9a24d');
    ellipse(c, dx + 20, y + 254, 4.5, 4.5, '#241708');
    fillRR(c, dx + 18, y + 254, 4, 10, 2, '#241708');
  }
  // three bolt lamps above the door: drawer, safe, door
  const bolts = [s.flags.drawerOpen, s.flags.safeOpen, s.flags.doorOpen];
  bolts.forEach((on, i) => {
    const bx = x + 34 + i * 40;
    ellipse(c, bx, y - 34, 11, 11, '#241708');
    ellipse(c, bx, y - 34, 8, 8, on ? '#7dd87d' : '#e05a4e');
    if (on) glow(c, bx, y - 34, 26, 'rgba(125,216,125,0.45)');
    else glow(c, bx, y - 34, 20, `rgba(224,90,78,${0.3 + 0.18 * Math.sin(t / 420 + i)})`);
  });
  c.fillStyle = 'rgba(233,223,200,0.85)';
  c.font = 'bold 13px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('THREE BOLTS', x + w / 2, y - 58);
}

function drawPlant(c, s, t) {
  // potted fern; the brass key hides in the soil
  const x = 118, y = 470;
  ellipse(c, x + 40, 592, 62, 12, 'rgba(0,0,0,0.35)');
  poly(c, [[x, y + 60], [x + 80, y + 60], [x + 68, y + 118], [x + 12, y + 118]], '#93502e');
  fillRR(c, x - 4, y + 48, 88, 18, 5, '#a85f36');
  ellipse(c, x + 40, y + 52, 38, 8, '#3a2812');
  c.strokeStyle = '#2f7d4f';
  c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t / 1600 + i) * 0.03;
    const len = 74 + (i % 3) * 22;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(x + 40, y + 52);
    c.quadraticCurveTo(x + 40 + Math.cos(a) * len * 0.6, y + 52 + Math.sin(a) * len * 0.75,
      x + 40 + Math.cos(a) * len, y + 52 + Math.sin(a) * len + 26);
    c.stroke();
    c.fillStyle = '#3f9d63';
    for (let j = 1; j <= 3; j++) {
      const px = x + 40 + Math.cos(a) * len * (j / 3.4);
      const py = y + 52 + Math.sin(a) * len * (j / 3.4) + j * 6;
      ellipse(c, px, py, 9, 4.5, '#3f9d63');
    }
  }
  if (!s.inventory.includes('brassKey') && !s.flags.plantSearched) {
    // a glint in the soil
    const glint = 0.5 + 0.5 * Math.sin(t / 500);
    glow(c, x + 58, y + 50, 16, `rgba(255,220,140,${0.35 * glint})`);
    ellipse(c, x + 58, y + 50, 3.5, 3.5, '#f4e2a8');
  }
}

function drawCat(c, t) {
  // sleeping cat on the rug
  const cx = 402, cy = 620;
  ellipse(c, cx, cy + 16, 56, 13, 'rgba(0,0,0,0.3)');
  ellipse(c, cx, cy, 52, 24, '#4a4a55');
  ellipse(c, cx - 38, cy - 8, 22, 19, '#55555f');
  poly(c, [[cx - 54, cy - 20], [cx - 46, cy - 36], [cx - 38, cy - 20]], '#55555f');
  poly(c, [[cx - 34, cy - 22], [cx - 24, cy - 36], [cx - 18, cy - 20]], '#55555f');
  c.strokeStyle = '#3a3a44';
  c.lineWidth = 3;
  c.beginPath(); c.arc(cx - 44, cy - 8, 5, 0.2, Math.PI - 0.2); c.stroke();
  c.beginPath(); c.arc(cx - 30, cy - 8, 5, 0.2, Math.PI - 0.2); c.stroke();
  const tail = Math.sin(t / 900) * 8;
  c.strokeStyle = '#4a4a55';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(cx + 48, cy + 6);
  c.quadraticCurveTo(cx + 78, cy + 2, cx + 74, cy - 22 + tail);
  c.stroke();
  c.fillStyle = 'rgba(220,228,240,0.65)';
  c.font = 'italic 15px Georgia, serif';
  c.textAlign = 'left';
  const z = (t / 1400) % 1;
  c.globalAlpha = 1 - z;
  c.fillText('z', cx - 58, cy - 34 - z * 22);
  c.globalAlpha = 1;
}

// ---------- item icons (shared by room + inventory) ----------
export function drawKeyIcon(c, x, y, scale, color) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.strokeStyle = color;
  c.lineWidth = 5;
  c.beginPath(); c.arc(-14, 0, 9, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(-5, 0); c.lineTo(22, 0); c.stroke();
  c.beginPath(); c.moveTo(14, 0); c.lineTo(14, 9); c.stroke();
  c.beginPath(); c.moveTo(22, 0); c.lineTo(22, 11); c.stroke();
  c.restore();
}
export function drawCrankIcon(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.strokeStyle = '#c9a24d';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(-16, 10); c.lineTo(2, 10); c.lineTo(2, -12); c.lineTo(18, -12); c.stroke();
  fillRR(c, 12, -19, 16, 14, 6, '#7a5630');
  ellipse(c, -16, 10, 7, 7, '#39414d');
  c.restore();
}
export function drawScrewdriverIcon(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.5);
  c.scale(scale, scale);
  fillRR(c, -24, -6, 26, 12, 6, '#b03a3a');
  fillRR(c, 2, -2.5, 30, 5, 2, '#c7d2e0');
  poly(c, [[32, -3.5], [40, 0], [32, 3.5]], '#9aa7b8');
  c.restore();
}
export function drawNoteIcon(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.08);
  c.scale(scale, scale);
  fillRR(c, -15, -19, 30, 38, 2, '#e9dfc8');
  c.strokeStyle = '#8a7a5c';
  c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(-10, -10 + i * 8); c.lineTo(10, -10 + i * 8); c.stroke();
  }
  c.restore();
}

export function drawRoom(c, s, t) {
  drawWallsAndFloor(c);
  drawWindow(c, t);
  drawPainting(c);
  drawBookshelf(c, s);
  drawPlant(c, s, t);
  drawGrandfatherClock(c, s, t);
  drawSafe(c, s);
  drawDoor(c, s, t);
  drawDesk(c, s, t);
  drawCat(c, t);
  // dust motes in the lamplight
  c.fillStyle = 'rgba(255,230,190,0.5)';
  for (let i = 0; i < 26; i++) {
    const dx = 560 + ((i * 173 + t / 28) % 420);
    const dy = 300 + ((i * 97 + Math.sin(t / 1300 + i) * 26 + 260) % 260);
    c.globalAlpha = 0.16 + 0.2 * Math.sin(t / 800 + i * 2);
    c.beginPath(); c.arc(dx, dy, 1.7, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  // vignette
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,12,0.55)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}
