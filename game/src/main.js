// The Clockmaker's Study — a one-room escape game.
// Three bolts seal the door. Each bolt answers to a lock in the room:
// the desk drawer, the wall safe, and the door itself. The grandfather clock
// stopped at 7:24, and that stopped time is the clue hiding in plain sight.

import { drawRoom, drawKeyIcon, drawCrankIcon, drawScrewdriverIcon, drawNoteIcon, fillRR, rr, W, H } from './room.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const ITEMS = {
  brassKey: { name: 'Brass key', desc: 'A small brass key, still gritty with soil. It looks desk-drawer sized.', draw: (c, x, y) => drawKeyIcon(c, x, y, 1, '#d9b45c') },
  note: { name: 'Torn note', desc: '“Seven, then the minutes. The safe remembers when I stopped.” Click the painting to look closer.', draw: (c, x, y) => drawNoteIcon(c, x, y, 1) },
  screwdriver: { name: 'Screwdriver', desc: 'A clockmaker’s screwdriver. Something in this room is screwed shut.', draw: (c, x, y) => drawScrewdriverIcon(c, x, y, 1) },
  crank: { name: 'Winding crank', desc: 'A heavy brass crank. It fits a clock, if the socket is uncovered.', draw: (c, x, y) => drawCrankIcon(c, x, y, 1) },
  goldKey: { name: 'Golden key', desc: 'The door key, warm from the clock’s secret compartment.', draw: (c, x, y) => drawKeyIcon(c, x, y, 1.1, '#f0cd5e') },
};

const state = {
  started: false,
  overlay: 'intro', // intro | keypad | note | painting | win | null
  inventory: [],
  selected: null,
  flags: {
    plantSearched: false,
    drawerOpen: false,
    safeOpen: false,
    plateRemoved: false,
    clockWound: false,
    doorOpen: false,
  },
  anim: { drawer: 0, safe: 0, door: 0 },
  keypadEntry: '',
  message: 'The door slammed. Three red bolts. Find a way out.',
  hintsUsed: 0,
  clicks: 0,
  startTime: 0,
  endTime: 0,
  shake: 0,
};
window.__escape = state; // lets automated play-tests read progress

function say(text) {
  state.message = text;
  statusEl.textContent = text;
}
function give(item, text) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  sfx.pickup();
  say(text);
}
function has(item) { return state.inventory.includes(item); }

// ---------- puzzle logic ----------
const HOTSPOTS = [
  { id: 'safe', x: 618, y: 300, w: 154, h: 150, label: 'Wall safe' },
  { id: 'painting', x: 584, y: 98, w: 220, h: 196, label: 'Painting' },
  { id: 'drawer', x: 588, y: 484, w: 184, h: 58, label: 'Desk drawer' },
  { id: 'clock', x: 204, y: 92, w: 140, h: 462, label: 'Grandfather clock' },
  { id: 'books', x: 350, y: 104, w: 220, h: 398, label: 'Bookshelf' },
  { id: 'door', x: 882, y: 62, w: 174, h: 486, label: 'Sealed door' },
  { id: 'plant', x: 96, y: 372, w: 124, h: 224, label: 'Fern' },
  { id: 'cat', x: 336, y: 592, w: 160, h: 84, label: 'Cat' },
  { id: 'window', x: 28, y: 108, w: 118, h: 440, label: 'Window' },
  { id: 'desk', x: 480, y: 356, w: 400, h: 262, label: 'Workbench' },
];

function interact(id) {
  state.clicks++;
  const f = state.flags;
  switch (id) {
    case 'plant':
      if (!has('brassKey')) {
        f.plantSearched = true;
        give('brassKey', 'Buried in the fern’s soil: a small brass key. Someone hid it in plain sight.');
      } else say('Just soil and roots now. The fern forgives you.');
      break;
    case 'drawer':
      if (f.drawerOpen) { state.overlay = 'note'; sfx.click(); }
      else if (has('brassKey')) {
        f.drawerOpen = true;
        sfx.unlock(); setTimeout(() => sfx.drawer(), 180);
        give('note', 'Bolt one clicks green! In the drawer: a torn note — and a screwdriver.');
        if (!has('screwdriver')) state.inventory.push('screwdriver');
      } else { sfx.locked(); state.shake = 6; say('Locked. A small brass keyhole. The key must be somewhere in this room.'); }
      break;
    case 'painting':
      state.overlay = 'painting';
      sfx.click();
      break;
    case 'safe':
      if (f.safeOpen) say('The safe stands open: banknotes, coins — and one empty crank-shaped space.');
      else { state.overlay = 'keypad'; state.keypadEntry = ''; sfx.click(); }
      break;
    case 'clock':
      if (f.clockWound && !has('goldKey')) {
        give('goldKey', 'In the clock’s secret compartment: the golden door key!');
      } else if (f.clockWound) say('The clock ticks again, pendulum swinging. 7:24, moving at last.');
      else if (!f.plateRemoved) {
        if (has('screwdriver')) {
          f.plateRemoved = true;
          sfx.unlock();
          say('Four screws out. The plate falls away, revealing a winding socket.');
        } else { sfx.locked(); say('Stopped at 7:24. A screwed plate covers the winding socket. You need a screwdriver.'); }
      } else if (has('crank')) {
        f.clockWound = true;
        sfx.chime();
        say('The crank turns… the clock chimes four notes, and a compartment clicks open at its base!');
      } else { sfx.locked(); say('The winding socket is bare. It wants a crank — the kind kept in a safe.'); }
      break;
    case 'door': {
      const bolts = [f.drawerOpen, f.safeOpen].filter(Boolean).length;
      if (f.doorOpen) break;
      if (!has('goldKey')) {
        sfx.locked(); state.shake = 6;
        say(`Sealed by three bolts (${bolts} of 2 room-locks open) and a golden keyhole. No key, no exit.`);
      } else if (bolts < 2) {
        sfx.locked();
        say('The golden key turns, but the bolts hold. Every lock in the room must open first.');
      } else {
        f.doorOpen = true;
        state.endTime = performance.now();
        sfx.unlock(); setTimeout(() => sfx.creak(), 250); setTimeout(() => sfx.win(), 900);
        say('All three bolts green. Morning light pours in — you are out!');
        setTimeout(() => { state.overlay = 'win'; }, 1600);
      }
      break;
    }
    case 'books':
      sfx.click();
      say('Clockmaking, astronomy, one cookbook. A bookmark reads: “Time is the only honest lock.”');
      break;
    case 'cat':
      sfx.purr();
      say('The cat opens one eye, judges you, and goes back to sleep. No help there.');
      break;
    case 'window':
      sfx.click();
      say('Barred, and three floors up. The moon is not an exit.');
      break;
    case 'desk':
      sfx.click();
      say('Gears, blueprints, cold tea. The clockmaker left in a hurry — or was locked in too.');
      break;
  }
}

function hint() {
  const f = state.flags;
  state.hintsUsed++;
  sfx.click();
  if (!has('brassKey')) say('Hint: something glints in the fern’s soil, bottom left.');
  else if (!f.drawerOpen) say('Hint: the brass key fits the desk drawer. Bolt one.');
  else if (!f.safeOpen) say('Hint: the note + the stopped clock. “Seven, then the minutes” — try 7-2-4 on the safe keypad.');
  else if (!f.plateRemoved) say('Hint: the screwdriver opens the plate on the grandfather clock.');
  else if (!f.clockWound) say('Hint: wind the clock with the crank from the safe.');
  else if (!has('goldKey')) say('Hint: check the compartment at the clock’s base.');
  else say('Hint: golden key, sealed door. You know the rest.');
}

// ---------- HUD ----------
function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
const BUTTONS = {
  hint: { x: 1092, y: 14, w: 82, h: 38, label: '💡 Hint' },
  restart: { x: 1184, y: 14, w: 82, h: 38, label: '↺ Reset' },
};
function drawButton(c, b) {
  fillRR(c, b.x, b.y, b.w, b.h, 10, 'rgba(20,26,40,0.82)');
  c.strokeStyle = 'rgba(217,180,92,0.65)';
  c.lineWidth = 1.6;
  rr(c, b.x, b.y, b.w, b.h, 10);
  c.stroke();
  c.fillStyle = '#e9dfc8';
  c.font = 'bold 16px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}
function drawHUD(c, t) {
  // title plate
  fillRR(c, 16, 14, 330, 52, 12, 'rgba(14,18,30,0.78)');
  c.strokeStyle = 'rgba(217,180,92,0.5)';
  c.lineWidth = 1.6;
  rr(c, 16, 14, 330, 52, 12);
  c.stroke();
  c.fillStyle = '#f0e3c0';
  c.font = 'bold 23px Georgia, serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('🕰  The Clockmaker’s Study', 30, 41);
  // timer
  const elapsed = state.started ? (state.endTime || t) - state.startTime : 0;
  fillRR(c, 972, 14, 108, 38, 10, 'rgba(14,18,30,0.78)');
  c.fillStyle = '#e9dfc8';
  c.font = 'bold 19px ui-monospace, monospace';
  c.textAlign = 'center';
  c.fillText('⏱ ' + formatTime(elapsed), 1026, 34);
  drawButton(c, BUTTONS.hint);
  drawButton(c, BUTTONS.restart);
  // bottom bar: message + inventory
  fillRR(c, 0, 652, W, 68, 0, 'rgba(10,13,22,0.88)');
  c.fillStyle = 'rgba(217,180,92,0.55)';
  c.fillRect(0, 652, W, 2);
  c.fillStyle = '#f0e3c0';
  c.font = '19px Georgia, serif';
  c.textAlign = 'left';
  wrapText(c, state.message, 24, 678, 760, 23);
  c.font = 'bold 13px Georgia, serif';
  c.fillStyle = 'rgba(233,223,200,0.7)';
  c.fillText('INVENTORY', 824, 668);
  const slots = Object.keys(ITEMS);
  slots.forEach((id, i) => {
    const x = 824 + i * 88;
    const owned = has(id);
    fillRR(c, x, 676, 76, 40, 9, owned ? 'rgba(60,48,24,0.95)' : 'rgba(28,34,50,0.7)');
    c.strokeStyle = state.selected === id ? '#f0cd5e' : 'rgba(217,180,92,0.4)';
    c.lineWidth = state.selected === id ? 2.6 : 1.4;
    rr(c, x, 676, 76, 40, 9);
    c.stroke();
    if (owned) {
      ITEMS[id].draw(c, x + 38, 696);
    } else {
      c.fillStyle = 'rgba(233,223,200,0.28)';
      c.font = '17px Georgia, serif';
      c.textAlign = 'center';
      c.fillText('· · ·', x + 38, 697);
      c.textAlign = 'left';
    }
  });
}
function wrapText(c, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (c.measureText(test).width > maxWidth && line) {
      c.fillText(line, x, ly);
      line = word;
      ly += lineHeight;
      if (ly > y + lineHeight) break;
    } else line = test;
  }
  c.fillText(line, x, ly);
}

// ---------- overlays ----------
function panel(c, w, h) {
  c.fillStyle = 'rgba(6,8,14,0.62)';
  c.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  fillRR(c, x, y, w, h, 18, '#1c2334');
  c.strokeStyle = '#c9a24d';
  c.lineWidth = 2.4;
  rr(c, x, y, w, h, 18);
  c.stroke();
  return { x, y, w, h };
}
const keypadButtons = [];
function drawKeypad(c) {
  const p = panel(c, 380, 520);
  c.textAlign = 'center';
  c.fillStyle = '#f0e3c0';
  c.font = 'bold 27px Georgia, serif';
  c.fillText('🔐  Wall Safe', W / 2, p.y + 48);
  c.font = 'italic 16px Georgia, serif';
  c.fillStyle = 'rgba(233,223,200,0.8)';
  c.fillText('Three digits. The room remembers when time stopped.', W / 2, p.y + 78);
  // display
  fillRR(c, p.x + 70, p.y + 98, 240, 58, 10, '#0d1524');
  c.strokeStyle = 'rgba(125,216,125,0.6)';
  c.lineWidth = 1.6;
  rr(c, p.x + 70, p.y + 98, 240, 58, 10);
  c.stroke();
  c.fillStyle = '#7dd87d';
  c.font = 'bold 38px ui-monospace, monospace';
  const shown = (state.keypadEntry + '···').slice(0, 3).split('').join(' ');
  c.fillText(shown, W / 2, p.y + 128);
  keypadButtons.length = 0;
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((label, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = p.x + 62 + col * 92, by = p.y + 178 + row * 72;
    keypadButtons.push({ label, x: bx, y: by, w: 76, h: 58 });
    fillRR(c, bx, by, 76, 58, 12, label === '⏎' ? '#2f5d50' : '#2a3550');
    c.strokeStyle = 'rgba(217,180,92,0.45)';
    c.lineWidth = 1.4;
    rr(c, bx, by, 76, 58, 12);
    c.stroke();
    c.fillStyle = '#f0e3c0';
    c.font = 'bold 26px Georgia, serif';
    c.fillText(label, bx + 38, by + 30);
  });
  c.font = '15px Georgia, serif';
  c.fillStyle = 'rgba(233,223,200,0.65)';
  c.fillText('Click outside or press Esc to step back', W / 2, p.y + 492);
}
function pressKeypad(label) {
  if (label === 'C') { state.keypadEntry = ''; sfx.click(); return; }
  if (label === '⏎') { submitCode(); return; }
  if (state.keypadEntry.length < 3) {
    state.keypadEntry += label;
    sfx.keypad();
    if (state.keypadEntry.length === 3) setTimeout(submitCode, 260);
  }
}
function submitCode() {
  if (state.keypadEntry === '724') {
    state.flags.safeOpen = true;
    state.overlay = null;
    sfx.safe();
    give('crank', 'Bolt two clicks green! Inside the safe, beside the money: a winding crank.');
  } else {
    sfx.wrong();
    state.shake = 8;
    say('The safe buzzes red. Wrong code. When did time stop in this room?');
    state.keypadEntry = '';
  }
}
function drawNote(c) {
  const p = panel(c, 520, 400);
  c.save();
  c.translate(W / 2, p.y + 190);
  c.rotate(-0.02);
  fillRR(c, -200, -140, 400, 280, 4, '#e9dfc8');
  c.fillStyle = '#3a2c18';
  c.textAlign = 'center';
  c.font = 'italic bold 30px Georgia, serif';
  c.fillText('“Seven, then the minutes.', 0, -62);
  c.fillText('The safe remembers', 0, -18);
  c.fillText('when I stopped.”', 0, 26);
  c.font = 'italic 21px Georgia, serif';
  c.fillStyle = '#6e5c3e';
  c.fillText('— M., clockmaker', 0, 84);
  c.restore();
  c.fillStyle = 'rgba(233,223,200,0.75)';
  c.font = '16px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('Click anywhere to put the note back', W / 2, p.y + 366);
}
function drawPaintingZoom(c) {
  const p = panel(c, 640, 480);
  const x = p.x + 40, y = p.y + 36, w = 560, h = 360;
  fillRR(c, x - 10, y - 10, w + 20, h + 20, 5, '#8a6a33');
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#14264a');
  sky.addColorStop(1, '#2c4a72');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  c.beginPath(); c.arc(x + 440, y + 92, 52, 0, Math.PI * 2); c.fillStyle = '#eef2f8'; c.fill();
  c.beginPath(); c.arc(x + 416, y + 78, 46, 0, Math.PI * 2); c.fillStyle = '#1b3358'; c.fill();
  c.fillStyle = '#1d3350';
  c.beginPath();
  c.moveTo(x, y + 290); c.lineTo(x + 200, y + 210); c.lineTo(x + 400, y + 276); c.lineTo(x + w, y + 230); c.lineTo(x + w, y + h); c.lineTo(x, y + h);
  c.closePath(); c.fill();
  fillRR(c, x + 330, y + 252, 84, 62, 3, '#0f1e33');
  c.fillStyle = '#0a1626';
  c.beginPath(); c.moveTo(x + 318, y + 256); c.lineTo(x + 372, y + 214); c.lineTo(x + 426, y + 256); c.closePath(); c.fill();
  fillRR(c, x + 356, y + 272, 22, 26, 2, '#ffca7a');
  const stars = [[70, 70], [170, 44], [270, 92], [120, 150], [350, 60], [490, 180], [440, 232], [220, 180]];
  c.fillStyle = '#e8eef7';
  for (const [sx, sy] of stars) { c.beginPath(); c.arc(x + sx, y + sy, 3.4, 0, Math.PI * 2); c.fill(); }
  const bright = [[88, 112], [196, 82], [300, 122]];
  c.strokeStyle = 'rgba(255,240,200,0.55)';
  c.lineWidth = 2;
  c.setLineDash([6, 6]);
  c.beginPath();
  bright.forEach(([sx, sy], i) => (i ? c.lineTo(x + sx, y + sy) : c.moveTo(x + sx, y + sy)));
  c.stroke();
  c.setLineDash([]);
  for (const [sx, sy] of bright) {
    c.beginPath(); c.arc(x + sx, y + sy, 8, 0, Math.PI * 2); c.fillStyle = '#fff3cf'; c.fill();
  }
  c.fillStyle = '#f0e3c0';
  c.font = 'italic 21px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('Three bright stars, joined in order. The plaque reads:', W / 2, p.y + 428);
  c.font = 'italic bold 23px Georgia, serif';
  c.fillText('“Seven, then the minutes.”', W / 2, p.y + 458);
}
function drawIntro(c) {
  const p = panel(c, 680, 470);
  c.textAlign = 'center';
  c.fillStyle = '#f0e3c0';
  c.font = 'bold 44px Georgia, serif';
  c.fillText('🕰  The Clockmaker’s Study', W / 2, p.y + 76);
  c.font = '20px Georgia, serif';
  c.fillStyle = 'rgba(233,223,200,0.92)';
  const lines = [
    'You woke on the rug. The door is sealed by three bolts,',
    'and each bolt answers to a lock somewhere in this room:',
    'a desk drawer, a wall safe, and the door itself.',
    '',
    'The grandfather clock stopped at 7:24.',
    'Nothing here is decoration. Search everything,',
    'read the clues hiding in plain sight, and get out.',
  ];
  lines.forEach((line, i) => c.fillText(line, W / 2, p.y + 132 + i * 31));
  fillRR(c, W / 2 - 130, p.y + 372, 260, 60, 14, '#2f5d50');
  c.strokeStyle = '#c9a24d';
  c.lineWidth = 2.2;
  rr(c, W / 2 - 130, p.y + 372, 260, 60, 14);
  c.stroke();
  c.fillStyle = '#fff3cf';
  c.font = 'bold 25px Georgia, serif';
  c.fillText('▶  Start escaping', W / 2, p.y + 403);
  c.font = '15px Georgia, serif';
  c.fillStyle = 'rgba(233,223,200,0.65)';
  c.fillText('Mouse to search · H for a hint · Esc to step back', W / 2, p.y + 452);
}
function drawWin(c) {
  const p = panel(c, 600, 430);
  c.textAlign = 'center';
  c.font = '64px Georgia, serif';
  c.fillText('🌅', W / 2, p.y + 92);
  c.fillStyle = '#f0e3c0';
  c.font = 'bold 42px Georgia, serif';
  c.fillText('You escaped!', W / 2, p.y + 158);
  c.font = '21px Georgia, serif';
  c.fillStyle = 'rgba(233,223,200,0.92)';
  const secs = Math.round((state.endTime - state.startTime) / 1000);
  c.fillText(`Out in ${formatTime(secs * 1000)} · ${state.clicks} searches · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}`, W / 2, p.y + 206);
  c.fillText('Behind you, the clock ticks on — 7:24, moving at last.', W / 2, p.y + 242);
  const stars = state.hintsUsed === 0 ? '★★★' : state.hintsUsed <= 2 ? '★★☆' : '★☆☆';
  c.font = '40px Georgia, serif';
  c.fillStyle = '#f0cd5e';
  c.fillText(stars, W / 2, p.y + 300);
  fillRR(c, W / 2 - 120, p.y + 330, 240, 56, 14, '#2f5d50');
  c.strokeStyle = '#c9a24d';
  c.lineWidth = 2.2;
  rr(c, W / 2 - 120, p.y + 330, 240, 56, 14);
  c.stroke();
  c.fillStyle = '#fff3cf';
  c.font = 'bold 23px Georgia, serif';
  c.fillText('↺  Play again', W / 2, p.y + 359);
}
function drawOverlay(c) {
  if (state.overlay === 'intro') drawIntro(c);
  else if (state.overlay === 'keypad') drawKeypad(c);
  else if (state.overlay === 'note') drawNote(c);
  else if (state.overlay === 'painting') drawPaintingZoom(c);
  else if (state.overlay === 'win') drawWin(c);
}

// ---------- input ----------
function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
function inside(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

function reset() {
  state.started = true;
  state.overlay = null;
  state.inventory = [];
  state.selected = null;
  state.flags = { plantSearched: false, drawerOpen: false, safeOpen: false, plateRemoved: false, clockWound: false, doorOpen: false };
  state.anim = { drawer: 0, safe: 0, door: 0 };
  state.keypadEntry = '';
  state.hintsUsed = 0;
  state.clicks = 0;
  state.startTime = performance.now();
  state.endTime = 0;
  say('The door slammed. Three red bolts. Find a way out.');
}

canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(event);
  if (state.overlay === 'intro') {
    if (inside(p, { x: W / 2 - 130, y: (H - 470) / 2 + 372, w: 260, h: 60 })) { reset(); sfx.click(); }
    return;
  }
  if (state.overlay === 'win') {
    if (inside(p, { x: W / 2 - 120, y: (H - 430) / 2 + 330, w: 240, h: 56 })) reset();
    return;
  }
  if (state.overlay === 'keypad') {
    const btn = keypadButtons.find((b) => inside(p, b));
    if (btn) pressKeypad(btn.label);
    else if (!inside(p, { x: (W - 380) / 2, y: (H - 520) / 2, w: 380, h: 520 })) state.overlay = null;
    return;
  }
  if (state.overlay === 'note' || state.overlay === 'painting') { state.overlay = null; sfx.click(); return; }

  if (inside(p, BUTTONS.hint)) { hint(); return; }
  if (inside(p, BUTTONS.restart)) { reset(); return; }
  // inventory slots
  const slots = Object.keys(ITEMS);
  for (let i = 0; i < slots.length; i++) {
    if (inside(p, { x: 824 + i * 88, y: 676, w: 76, h: 40 })) {
      const id = slots[i];
      if (has(id)) {
        state.selected = state.selected === id ? null : id;
        sfx.click();
        say(`${ITEMS[id].name} — ${ITEMS[id].desc}`);
        if (id === 'note') state.overlay = 'note';
      }
      return;
    }
  }
  const spot = HOTSPOTS.find((h) => inside(p, h));
  if (spot) interact(spot.id);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.overlay && state.overlay !== 'intro' && state.overlay !== 'win') state.overlay = null;
  else if (state.overlay === 'keypad' && /^[0-9]$/.test(event.key)) pressKeypad(event.key);
  else if (state.overlay === 'keypad' && event.key === 'Enter') pressKeypad('⏎');
  else if (state.overlay === 'keypad' && event.key === 'Backspace') state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if ((event.key === 'h' || event.key === 'H') && !state.overlay) hint();
  else if ((event.key === 'r' || event.key === 'R') && state.overlay !== 'intro') reset();
  else if (event.key === 'Enter' && state.overlay === 'intro') reset();
});

// hover cursor + label
let hoverLabel = '';
canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  const spot = !state.overlay ? HOTSPOTS.find((h) => inside(p, h)) : null;
  hoverLabel = spot ? spot.label : '';
  canvas.style.cursor = spot || state.overlay ? 'pointer' : 'default';
  canvas.title = hoverLabel;
});

// ---------- main loop ----------
function ease(current, target, dt) {
  return current + (target - current) * Math.min(1, dt / 260);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  state.anim.drawer = ease(state.anim.drawer, state.flags.drawerOpen ? 1 : 0, dt);
  state.anim.safe = ease(state.anim.safe, state.flags.safeOpen ? 1 : 0, dt);
  state.anim.door = ease(state.anim.door, state.flags.doorOpen ? 1 : 0, dt);
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake = Math.max(0, state.shake - dt / 28);
  }
  drawRoom(ctx, state, now);
  ctx.restore();
  drawHUD(ctx, now);
  drawOverlay(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say(state.message);
