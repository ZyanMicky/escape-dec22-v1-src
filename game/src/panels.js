// panels.js — examine close-ups: the UV painting, tide note, keypad, clockwork,
// drawer and the dawn ending. Each returns its clickable buttons for input.js.
import { rr, plate, drawItemIcon } from './room-art.js';
import { KEYPAD_CODE } from './data.js';

function card(c, x, y, w, h, title) {
  c.fillStyle = 'rgba(4,10,16,0.72)'; c.fillRect(0, 0, 1280, 720);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1c2f3e'); g.addColorStop(1, '#101e2a');
  c.fillStyle = g; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  plate(c, x + w / 2, y + 34, title, '#ffe9a8', 21);
  return [{ id: 'close', x: x + w - 52, y: y + 14, w: 38, h: 38, label: '✕' }];
}
function closeBtn(c, b) {
  c.fillStyle = '#5e2436'; rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
  c.fillStyle = '#fff'; c.font = '700 20px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✕', b.x + 19, b.y + 20);
}
function lines(c, x, y, arr, size = 19, color = '#e8eef5', gap = 30) {
  c.font = `${size}px Georgia, serif`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  arr.forEach((ln, i) => c.fillText(ln, x, y + i * gap));
}

function paintingPanel(c, s) {
  const x = 300, y = 78, w = 680, h = 520;
  const btns = card(c, x, y, w, h, s.codeKnown ? 'THE MOTH UNDER UV LIGHT' : '“MOTH OVER LOW WATER”');
  const cx = x + w / 2, cy = y + 252;
  c.fillStyle = s.codeKnown ? '#241040' : '#12233e'; rr(c, x + 36, y + 66, w - 72, 360, 12); c.fill();
  const wings = [
    { dx: -150, dy: -72, rx: 150, ry: 82, rot: -0.5, n: KEYPAD_CODE[0] },
    { dx: 150, dy: -72, rx: 150, ry: 82, rot: 0.5, n: KEYPAD_CODE[1] },
    { dx: -128, dy: 66, rx: 126, ry: 66, rot: 0.42, n: KEYPAD_CODE[2] },
    { dx: 128, dy: 66, rx: 126, ry: 66, rot: -0.42, n: KEYPAD_CODE[3] },
  ];
  for (const wg of wings) {
    const g = c.createRadialGradient(cx + wg.dx, cy + wg.dy, 6, cx + wg.dx, cy + wg.dy, wg.rx);
    if (s.codeKnown) { g.addColorStop(0, '#7a4fd0'); g.addColorStop(1, '#2c1660'); }
    else { g.addColorStop(0, '#e8d9ae'); g.addColorStop(1, '#6e5326'); }
    c.fillStyle = g; c.beginPath(); c.ellipse(cx + wg.dx, cy + wg.dy, wg.rx, wg.ry, wg.rot, 0, 7); c.fill();
    c.strokeStyle = s.codeKnown ? '#c9a7ff' : 'rgba(60,40,14,0.8)'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < wg.n; i++) {
      const a = i * 2.39996, rad = 18 + (i % 4) * 26;
      const sx = cx + wg.dx + Math.cos(a) * rad * 1.3, sy = cy + wg.dy + Math.sin(a) * rad * 0.66;
      c.fillStyle = s.codeKnown ? '#f2e4ff' : '#fff6d8';
      c.beginPath(); c.arc(sx, sy, s.codeKnown ? 8 : 5.5, 0, 7); c.fill();
      if (s.codeKnown) { c.strokeStyle = 'rgba(201,167,255,0.8)'; c.lineWidth = 2;
        c.beginPath(); c.arc(sx, sy, 14, 0, 7); c.stroke(); }
    }
    if (s.codeKnown) plate(c, cx + wg.dx, cy + wg.dy + wg.ry + 6, String(wg.n), '#e6ccff', 24);
  }
  c.fillStyle = s.codeKnown ? '#160a30' : '#4a3418';
  c.beginPath(); c.ellipse(cx, cy + 8, 26, 96, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(cx, cy - 92, 23, 0, 7); c.fill();
  lines(c, cx, y + 462, s.codeKnown
    ? ['Four wings, four counts, left to right:  4 · 2 · 7 · 9', 'The keypad (Lock II) is waiting for exactly that.']
    : ['A giant moth over a black sea. Stars hide in its wings…', 'Some inks only speak under a violet torch.'], 20,
    s.codeKnown ? '#e6ccff' : '#e8eef5');
  btns.forEach((b) => closeBtn(c, b));
  return btns;
}

function notePanel(c) {
  const x = 370, y = 110, w = 540, h = 460;
  const btns = card(c, x, y, w, h, 'THE TIDE NOTE');
  c.fillStyle = '#f3e5c3'; rr(c, x + 60, y + 76, w - 120, h - 170, 8); c.fill();
  c.strokeStyle = '#b08d4f'; c.lineWidth = 2; c.stroke();
  lines(c, x + w / 2, y + 150, [
    'Keeper —', '',
    'The bell tolls low water.', 'Wind the vault to the hour', 'the clock died, no further.', '',
    'The moth counts what the', 'keypad wants. Trust the wings.', '',
    '— E. Vane, 11:47',
  ], 24, '#4a3418', 34);
  btns.forEach((b) => closeBtn(c, b));
  return btns;
}

function keypadPanel(c, s) {
  const x = 440, y = 66, w = 400, h = 560;
  const btns = card(c, x, y, w, h, 'LOCK II · KEYPAD');
  c.fillStyle = '#b8ffd0'; rr(c, x + 70, y + 66, w - 140, 62, 10); c.fill();
  c.fillStyle = '#0c2a16'; c.font = '800 40px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText((s.keypadEntry || '').padEnd(4, '·').split('').join(' '), x + w / 2, y + 98);
  lines(c, x + w / 2, y + 158, [s.codeKnown ? 'Wing order: 4 · 2 · 7 · 9' : 'Four digits. The painting knows them.'], 18, '#bcd6f2');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  keys.forEach((k, i) => {
    const bx = x + 62 + (i % 3) * 96, by = y + 192 + Math.floor(i / 3) * 82;
    c.fillStyle = k === '✓' ? '#2e7d4f' : k === 'C' ? '#7a3049' : '#22303e';
    rr(c, bx, by, 84, 70, 12); c.fill();
    c.strokeStyle = 'rgba(255,217,138,0.6)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff'; c.font = '800 32px monospace';
    c.fillText(k, bx + 42, by + 37);
    btns.push({ id: 'key:' + k, x: bx, y: by, w: 84, h: 70, label: k });
  });
  btns.forEach((b) => { if (b.id === 'close') closeBtn(c, b); });
  return btns;
}

function clockPanel(c, s) {
  const x = 340, y = 84, w = 600, h = 512;
  const btns = card(c, x, y, w, h, 'THE STOPPED CLOCK · 11:47');
  const cx = x + w / 2;
  c.fillStyle = '#f0e3c2'; c.beginPath(); c.arc(cx - 130, y + 196, 104, 0, 7); c.fill();
  c.strokeStyle = '#6d4c26'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#2c2013'; c.font = '700 26px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n * Math.PI / 6 - Math.PI / 2;
    c.fillText(String(n), cx - 130 + Math.cos(a) * 80, y + 196 + Math.sin(a) * 80);
  }
  const ha = (11.78 / 12) * Math.PI * 2 - Math.PI / 2, ma = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#1c1408'; c.lineCap = 'round'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(cx - 130, y + 196); c.lineTo(cx - 130 + Math.cos(ha) * 56, y + 196 + Math.sin(ha) * 56); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 130, y + 196);
  c.lineTo(cx - 130 + Math.cos(ma) * 86, y + 196 + Math.sin(ma) * 86); c.stroke();
  // clockwork belly
  c.fillStyle = '#1a1208'; rr(c, cx + 36, y + 92, 208, 208, 14); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  if (!s.clockOpen) {
    lines(c, cx + 140, y + 176, ['Back panel', 'screwed shut.', '', 'A screwdriver', 'would open it.'], 20, '#ffd98a', 30);
    drawItemIcon(c, 'driver', cx + 140, y + 262, 54, '#ffd98a');
  } else {
    if (s.gearIn) drawItemIcon(c, 'gear', cx + 140, y + 168, 116, '#e3b959');
    else { c.strokeStyle = 'rgba(255,217,138,0.6)'; c.setLineDash([7, 7]); c.lineWidth = 3;
      c.beginPath(); c.arc(cx + 140, y + 168, 48, 0, 7); c.stroke(); c.setLineDash([]);
      lines(c, cx + 140, y + 168, ['GEAR', 'MISSING'], 17, '#ffd98a', 24); }
    if (s.crankIn) drawItemIcon(c, 'crank', cx + 140, y + 262, 62, '#ffd98a');
    else lines(c, cx + 140, y + 262, ['crank missing'], 17, 'rgba(255,217,138,0.75)');
  }
  lines(c, cx, y + 356, [
    `Panel ${s.clockOpen ? 'open ✓' : 'shut'}   ·   Gear ${s.gearIn ? 'seated ✓' : 'missing'}   ·   Crank ${s.crankIn ? 'fitted ✓' : 'missing'}`,
    'Select a tool below, close this, then click the clock.',
    'When whole, wind Lock III\'s tide dial to 11.',
  ], 19, '#e8eef5', 32);
  btns.forEach((b) => closeBtn(c, b));
  return btns;
}

function drawerPanel(c, s) {
  const x = 320, y = 110, w = 640, h = 470;
  const btns = card(c, x, y, w, h, 'THE DESK DRAWER');
  c.fillStyle = '#3c2712'; rr(c, x + 44, y + 76, w - 88, 250, 14); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  drawItemIcon(c, 'torch', x + 190, y + 196, 130, '#c9a7ff');
  drawItemIcon(c, 'note', x + 450, y + 196, 130, '#f3e5c3');
  plate(c, x + 190, y + 300, 'UV TORCH ✓', '#e6ccff', 18);
  plate(c, x + 450, y + 300, 'TIDE NOTE ✓', '#ffe9a8', 18);
  lines(c, x + w / 2, y + 372, [
    'Both are in your inventory now (bottom bar).',
    'Select the UV torch, then click the moth painting.',
  ], 20);
  btns.forEach((b) => closeBtn(c, b));
  return btns;
}

function endingPanel(c, s, elapsed, score) {
  const x = 300, y = 96, w = 680, h = 500;
  const btns = card(c, x, y, w, h, '🌅 YOU ESCAPED THE MOTHLIGHT VAULT');
  const g = c.createLinearGradient(0, y + 70, 0, y + 300);
  g.addColorStop(0, '#ffe9bb'); g.addColorStop(1, '#e07f4a');
  c.fillStyle = g; rr(c, x + 60, y + 72, w - 120, 220, 14); c.fill();
  c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x + w / 2, y + 196, 52, 0, 7); c.fill();
  c.strokeStyle = 'rgba(120,60,30,0.8)'; c.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    for (let px = 0; px <= w - 180; px += 14) {
      const py = y + 252 + i * 18 + Math.sin(px * 0.06 + i) * 4;
      px === 0 ? c.moveTo(x + 90 + px, py) : c.lineTo(x + 90 + px, py);
    }
    c.stroke();
  }
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  lines(c, x + w / 2, y + 340, [
    'All three locks open. The ferry bell tolls low water,',
    'and a moth rides your shoulder into the dawn.',
    `Time ${mm}:${ss}   ·   Moves ${s.moves}   ·   Hints ${s.hintsUsed}   ·   SCORE ${score}`,
  ], 21, '#ffe9a8', 34);
  c.fillStyle = '#2e7d4f'; rr(c, x + w / 2 - 110, y + h - 66, 220, 48, 12); c.fill();
  c.fillStyle = '#fff'; c.font = '800 21px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('↻ PLAY AGAIN', x + w / 2, y + h - 41);
  btns.push({ id: 'restart', x: x + w / 2 - 110, y: y + h - 66, w: 220, h: 48, label: 'restart' });
  btns.forEach((b) => { if (b.id === 'close') closeBtn(c, b); });
  return btns;
}

export function drawPanel(c, s, elapsed, score) {
  switch (s.panel) {
    case 'painting': return paintingPanel(c, s);
    case 'note': return notePanel(c);
    case 'keypad': return keypadPanel(c, s);
    case 'clock': return clockPanel(c, s);
    case 'drawer': return drawerPanel(c, s);
    case 'ending': return endingPanel(c, s, elapsed, score);
    default: return [];
  }
}
