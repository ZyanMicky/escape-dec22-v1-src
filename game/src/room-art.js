// room-art.js — the whole vault room, drawn procedurally on one canvas:
// storm window, moth painting, stopped clock, desk, rug, fern, sleeping cat,
// and the steel door carrying all three labelled locks.

export const W = 1280, H = 720;

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function plate(c, x, y, text, fg = '#ffd98a', size = 16) {
  c.font = `700 ${size}px Georgia, serif`;
  const w = c.measureText(text).width + 22;
  c.fillStyle = 'rgba(8,14,22,0.88)'; rr(c, x - w / 2, y - size - 7, w, size + 14, 6); c.fill();
  c.strokeStyle = 'rgba(255,201,102,0.75)'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y + 1);
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function drawItemIcon(c, icon, x, y, s, color = '#ffd98a') {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = s * 0.09;
  c.lineCap = 'round';
  if (icon === 'key') {
    c.beginPath(); c.arc(-s * 0.22, 0, s * 0.24, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.42, 0); c.moveTo(s * 0.3, 0); c.lineTo(s * 0.3, s * 0.2);
    c.moveTo(s * 0.42, 0); c.lineTo(s * 0.42, s * 0.26); c.stroke();
    c.beginPath(); c.ellipse(-s * 0.22, -s * 0.22, s * 0.2, s * 0.1, -0.6, 0, 7); c.fill();
    c.beginPath(); c.ellipse(-s * 0.22, s * 0.22, s * 0.2, s * 0.1, 0.6, 0, 7); c.fill();
  } else if (icon === 'torch') {
    c.fillRect(-s * 0.12, -s * 0.05, s * 0.24, s * 0.45);
    c.beginPath(); c.moveTo(-s * 0.2, -s * 0.05); c.lineTo(s * 0.2, -s * 0.05); c.lineTo(s * 0.12, -s * 0.34);
    c.lineTo(-s * 0.12, -s * 0.34); c.closePath(); c.fill();
    c.strokeStyle = '#c9a7ff';
    for (const dx of [-0.28, 0, 0.28]) { c.beginPath(); c.moveTo(dx * s * 0.5, -s * 0.42); c.lineTo(dx * s, -s * 0.62); c.stroke(); }
  } else if (icon === 'note') {
    c.fillStyle = '#f3e5c3'; rr(c, -s * 0.3, -s * 0.42, s * 0.6, s * 0.84, 3); c.fill();
    c.strokeStyle = '#7a5c2e'; c.lineWidth = s * 0.05;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-s * 0.2, -s * 0.24 + i * s * 0.17); c.lineTo(s * 0.2, -s * 0.24 + i * s * 0.17); c.stroke(); }
  } else if (icon === 'driver') {
    c.beginPath(); c.moveTo(-s * 0.4, s * 0.4); c.lineTo(s * 0.12, -s * 0.12); c.stroke();
    c.fillStyle = '#b5542d'; rr(c, s * 0.08, -s * 0.46, s * 0.2, s * 0.42, s * 0.09);
    c.save(); c.translate(s * 0.18, -s * 0.25); c.rotate(0.78); c.fillRect(-s * 0.1, -s * 0.22, s * 0.2, s * 0.44); c.restore();
  } else if (icon === 'crank') {
    c.beginPath(); c.moveTo(-s * 0.35, -s * 0.35); c.lineTo(s * 0.1, -s * 0.35); c.lineTo(s * 0.1, s * 0.15); c.stroke();
    c.fillStyle = '#8a5a33'; rr(c, s * 0.02, s * 0.12, s * 0.34, s * 0.16, s * 0.08); c.fill();
    c.beginPath(); c.arc(-s * 0.35, -s * 0.35, s * 0.13, 0, 7); c.stroke();
  } else if (icon === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.save(); c.rotate(a); c.fillRect(-s * 0.09, -s * 0.46, s * 0.18, s * 0.2); c.restore();
    }
    c.beginPath(); c.arc(0, 0, s * 0.34, 0, 7); c.fill();
    c.fillStyle = '#14202e'; c.beginPath(); c.arc(0, 0, s * 0.15, 0, 7); c.fill();
  }
  c.restore();
}

function drawWindow(c, t, flash) {
  const x = 44, y = 84, w = 252, h = 300;
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, flash > 0 ? '#9db8d8' : '#16283e'); sky.addColorStop(1, '#0a1626');
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  c.fillStyle = flash > 0 ? '#e8f2ff' : '#cfd9e8';
  c.beginPath(); c.arc(x + 196, y + 52, 24, 0, 7); c.fill(); // moon
  c.fillStyle = 'rgba(10,22,38,0.85)';
  c.beginPath(); c.arc(x + 184, y + 46, 21, 0, 7); c.fill();
  // lighthouse beam sweeping the storm
  const bx = x + 40, by = y + 238, ang = -0.5 + Math.sin(t * 0.0004) * 0.35;
  const beam = c.createLinearGradient(bx, by, bx + Math.cos(ang) * 260, by + Math.sin(ang) * 260);
  beam.addColorStop(0, 'rgba(255,230,160,0.5)'); beam.addColorStop(1, 'rgba(255,230,160,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(bx, by);
  c.lineTo(bx + Math.cos(ang - 0.09) * 280, by + Math.sin(ang - 0.09) * 280);
  c.lineTo(bx + Math.cos(ang + 0.09) * 280, by + Math.sin(ang + 0.09) * 280); c.closePath(); c.fill();
  c.fillStyle = '#0d1a2a'; // lighthouse silhouette + sea
  c.fillRect(bx - 9, by, 18, 62); c.fillStyle = '#ffe9a8'; c.fillRect(bx - 6, by - 10, 12, 10);
  c.strokeStyle = 'rgba(150,190,225,0.55)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const py = y + h - 34 + i * 8 + Math.sin(px * 0.06 + t * 0.004 + i) * 3;
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(190,215,245,0.5)'; c.lineWidth = 1.4; // rain
  c.beginPath();
  for (let i = 0; i < 46; i++) {
    const rx = x + ((i * 67 + t * 0.35) % w), ry = y + ((i * 113 + t * 0.9) % h);
    c.moveTo(rx, ry); c.lineTo(rx - 5, ry + 15);
  }
  c.stroke();
  c.strokeStyle = '#3d2c1c'; c.lineWidth = 10; c.strokeRect(x, y, w, h);
  c.lineWidth = 6; c.beginPath();
  c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
  plate(c, x + w / 2, y + 24, 'STORM · LOW WATER COMING', '#bcd6f2', 14);
}

function drawPainting(c, s, t) {
  const x = 452, y = 84, w = 330, h = 252;
  c.fillStyle = '#6d4c26'; rr(c, x - 12, y - 12, w + 24, h + 24, 8); c.fill();
  c.fillStyle = '#c9a24d'; rr(c, x - 5, y - 5, w + 10, h + 10, 5); c.fill();
  const sea = c.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#1b2f52'); sea.addColorStop(0.62, '#12233e'); sea.addColorStop(1, '#081426');
  c.fillStyle = sea; c.fillRect(x, y, w, h);
  c.fillStyle = '#e9eef7'; c.beginPath(); c.arc(x + w - 38, y + 40, 20, 0, 7); c.fill();
  c.strokeStyle = 'rgba(160,200,240,0.6)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 14) {
      const py = y + h - 26 - i * 13 + Math.sin(px * 0.05 + i * 2) * 3;
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    }
    c.stroke();
  }
  // the moth: four wing panels carrying 4 · 2 · 7 · 9 stars, hidden in plain sight
  const cx = x + w / 2, cy = y + 118, flap = Math.sin(t * 0.0016) * 0.04;
  const wings = [
    { dx: -88, dy: -46, rx: 92, ry: 52, rot: -0.5 - flap, stars: 4 },
    { dx: 88, dy: -46, rx: 92, ry: 52, rot: 0.5 + flap, stars: 2 },
    { dx: -74, dy: 40, rx: 76, ry: 42, rot: 0.42 + flap, stars: 7 },
    { dx: 74, dy: 40, rx: 76, ry: 42, rot: -0.42 - flap, stars: 9 },
  ];
  for (const wg of wings) {
    const g = c.createRadialGradient(cx + wg.dx, cy + wg.dy, 4, cx + wg.dx, cy + wg.dy, wg.rx);
    g.addColorStop(0, '#e8d9ae'); g.addColorStop(0.7, '#b08d4f'); g.addColorStop(1, '#6e5326');
    c.fillStyle = g; c.beginPath(); c.ellipse(cx + wg.dx, cy + wg.dy, wg.rx, wg.ry, wg.rot, 0, 7); c.fill();
    c.strokeStyle = 'rgba(60,40,14,0.8)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = s.codeKnown ? '#e6ccff' : '#fff6d8';
    for (let i = 0; i < wg.stars; i++) {
      const a = i * 2.39996, rad = 12 + (i % 4) * 15;
      const sx = cx + wg.dx + Math.cos(a) * rad * 1.25, sy = cy + wg.dy + Math.sin(a) * rad * 0.62;
      c.beginPath(); c.arc(sx, sy, s.codeKnown ? 4.4 : 3.2, 0, 7); c.fill();
    }
  }
  c.fillStyle = '#4a3418'; c.beginPath(); c.ellipse(cx, cy + 6, 17, 62, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(cx, cy - 58, 15, 0, 7); c.fill();
  c.strokeStyle = '#4a3418'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 6, cy - 70); c.quadraticCurveTo(cx - 44, cy - 104, cx - 66, cy - 92);
  c.moveTo(cx + 6, cy - 70); c.quadraticCurveTo(cx + 44, cy - 104, cx + 66, cy - 92); c.stroke();
  c.fillStyle = '#ffd98a';
  c.beginPath(); c.arc(cx - 6, cy - 60, 3.4, 0, 7); c.arc(cx + 6, cy - 60, 3.4, 0, 7); c.fill();
  plate(c, cx, y + h + 30, '“MOTH OVER LOW WATER” — A CLUE IN PLAIN SIGHT', '#ffd98a', 15);
}

function drawClock(c, s, t) {
  const x = 806, y = 78, w = 138, h = 238;
  c.fillStyle = '#4c3420'; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#f0e3c2'; c.beginPath(); c.arc(x + w / 2, y + 66, 50, 0, 7); c.fill();
  c.strokeStyle = '#6d4c26'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#2c2013'; c.font = '700 17px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n * Math.PI / 6 - Math.PI / 2;
    c.fillText(String(n), x + w / 2 + Math.cos(a) * 38, y + 66 + Math.sin(a) * 38);
  }
  const ha = (11.78 / 12) * Math.PI * 2 - Math.PI / 2, ma = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#1c1408'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(x + w / 2, y + 66);
  c.lineTo(x + w / 2 + Math.cos(ha) * 27, y + 66 + Math.sin(ha) * 27); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(x + w / 2, y + 66);
  c.lineTo(x + w / 2 + Math.cos(ma) * 41, y + 66 + Math.sin(ma) * 41); c.stroke();
  // pendulum case: gears show once opened
  c.fillStyle = s.clockOpen ? '#1a1208' : 'rgba(140,190,220,0.18)';
  rr(c, x + 26, y + 130, w - 52, 88, 8); c.fill();
  c.strokeStyle = '#6d4c26'; c.lineWidth = 3; c.stroke();
  if (s.clockOpen) {
    if (s.gearIn) drawItemIcon(c, 'gear', x + w / 2, y + 164, 62, '#e3b959');
    else { c.strokeStyle = 'rgba(255,217,138,0.5)'; c.setLineDash([5, 5]);
      c.beginPath(); c.arc(x + w / 2, y + 164, 26, 0, 7); c.stroke(); c.setLineDash([]); }
    if (s.crankIn) drawItemIcon(c, 'crank', x + w / 2, y + 206, 44, '#ffd98a');
  } else {
    const sw = Math.sin(t * 0.0009) * 0.16; // barely breathing: it died at 11:47
    c.strokeStyle = '#c9a24d'; c.lineWidth = 4; c.beginPath();
    c.moveTo(x + w / 2, y + 132);
    c.lineTo(x + w / 2 + Math.sin(sw) * 66, y + 132 + Math.cos(sw) * 66); c.stroke();
    c.fillStyle = '#e3b959'; c.beginPath();
    c.arc(x + w / 2 + Math.sin(sw) * 66, y + 132 + Math.cos(sw) * 66, 13, 0, 7); c.fill();
  }
  plate(c, x + w / 2 - 10, y + h + 24, 'STOPPED 11:47', '#ffd98a', 14);
}

function drawDesk(c, s, t) {
  const x = 104, y = 428;
  c.fillStyle = '#5a3d22'; rr(c, x, y, 392, 22, 5); c.fill(); // top
  c.fillStyle = '#4a3018'; c.fillRect(x + 14, y + 22, 364, 158);
  // drawer front (hotspot) with brass pull
  const dx = 128, dy = 452;
  c.fillStyle = s.drawerLooted ? '#3c2712' : '#66462a'; rr(c, dx, dy, 330, 118, 8); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = '#2c1c0c'; c.lineWidth = 3; rr(c, dx + 16, dy + 14, 298, 90, 6); c.stroke();
  c.fillStyle = '#e3b959'; rr(c, dx + 118, dy + 50, 94, 13, 6); c.fill();
  c.fillRect(dx + 128, dy + 38, 10, 14); c.fillRect(dx + 192, dy + 38, 10, 14);
  if (s.drawerLooted) { // drawer stands ajar: dark gap + a forgotten pencil
    c.fillStyle = '#160d04'; c.fillRect(dx + 16, dy + 8, 298, 12);
    c.strokeStyle = '#e8c56a'; c.lineWidth = 4; c.beginPath();
    c.moveTo(dx + 60, dy + 92); c.lineTo(dx + 128, dy + 84); c.stroke();
  } else {
    drawItemIcon(c, 'torch', dx + 62, dy + 60, 42, 'rgba(201,167,255,0.5)');
    drawItemIcon(c, 'note', dx + 268, dy + 60, 42, 'rgba(243,229,195,0.55)');
  }
  plate(c, dx + 165, dy + 140, 'DESK DRAWER', '#ffd98a', 14);
  // lamp with flicker, papers, ink bottle on top
  const flick = 0.9 + Math.sin(t * 0.02) * 0.05 + Math.sin(t * 0.11) * 0.04;
  glow(c, x + 66, y - 66, 190 * flick, 'rgba(255,190,90,0.30)');
  c.fillStyle = '#2c2013'; c.fillRect(x + 60, y - 52, 12, 52);
  c.fillStyle = '#ffb84d'; c.beginPath();
  c.moveTo(x + 30, y - 52); c.lineTo(x + 102, y - 52); c.lineTo(x + 84, y - 96); c.lineTo(x + 48, y - 96);
  c.closePath(); c.fill();
  c.fillStyle = '#f3e5c3'; c.save(); c.translate(x + 210, y - 8); c.rotate(-0.06); c.fillRect(-52, -8, 104, 16); c.restore();
  c.save(); c.translate(x + 300, y - 8); c.rotate(0.09); c.fillRect(-44, -7, 88, 14); c.restore();
  c.fillStyle = '#14202e'; rr(c, x + 356, y - 26, 20, 26, 4); c.fill();
}

function drawShelfAndCat(c, t) {
  const x = 330, y = 150;
  c.fillStyle = '#4a3018'; c.fillRect(x, y + 96, 104, 10); c.fillRect(x, y + 196, 104, 10);
  const bottleCols = ['#2e6f6a', '#7a4a8c', '#b5542d', '#3f6fb5', '#8c8a3a', '#a03a4a'];
  bottleCols.forEach((col, i) => {
    const bx = x + 8 + (i % 3) * 34, by = y + (i < 3 ? 96 : 196);
    c.fillStyle = col; rr(c, bx, by - 44, 22, 44, 6); c.fill();
    c.fillRect(bx + 7, by - 58, 8, 16);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(bx + 4, by - 40, 4, 32);
  });
  // the keeper's cat, asleep on the floorboards, breathing — unbothered by locks
  const cx = 72, cy = 624, br = Math.sin(t * 0.0022) * 1.6;
  c.fillStyle = '#232a36'; c.beginPath(); c.ellipse(cx, cy, 46, 20 + br, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(cx - 40, cy - 8, 16, 0, 7); c.fill();
  c.beginPath(); c.moveTo(cx - 52, cy - 20); c.lineTo(cx - 48, cy - 34); c.lineTo(cx - 40, cy - 22);
  c.moveTo(cx - 36, cy - 22); c.lineTo(cx - 30, cy - 34); c.lineTo(cx - 26, cy - 20); c.fill();
  c.strokeStyle = '#232a36'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.arc(cx + 34, cy - 4, 26, -0.4, 1.7); c.stroke();
  c.strokeStyle = 'rgba(255,217,138,0.8)'; c.lineWidth = 2;
  c.beginPath(); c.arc(cx - 46, cy - 8, 5, 0.2, Math.PI - 0.2); c.stroke(); // closed eye
  c.fillStyle = 'rgba(188,214,242,0.85)'; c.font = 'italic 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('z z', cx - 58, cy - 34 + Math.sin(t * 0.002) * 3);
}

function drawRugPlant(c, s, t) {
  // rug (hotspot 500,548,430,96) — corner folds back once searched
  const x = 500, y = 548, w = 430, h = 96;
  c.fillStyle = '#5e2436'; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 3; rr(c, x + 10, y + 10, w - 20, h - 20, 8); c.stroke();
  c.strokeStyle = 'rgba(255,217,138,0.55)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const dx = x + 52 + i * 56;
    c.beginPath(); c.moveTo(dx, y + 24); c.lineTo(dx + 20, y + 48); c.lineTo(dx, y + 72); c.lineTo(dx - 20, y + 48);
    c.closePath(); c.stroke();
  }
  if (s.rugMoved) {
    c.fillStyle = '#7a3049'; c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x + 128, y + h); c.lineTo(x, y + 6); c.closePath(); c.fill();
    c.strokeStyle = '#c9a24d'; c.stroke();
    drawItemIcon(c, 'key', x + 52, y + 66, 40, 'rgba(255,217,138,0.35)');
  }
  plate(c, x + w / 2, y - 12, s.rugMoved ? 'RUG · SEARCHED' : 'WOVEN RUG', '#f0c9d4', 13);
  // fern in a brass pot (hotspot 852,462,110,150)
  const px = 888, py = 596;
  c.fillStyle = '#8a5a26'; c.beginPath();
  c.moveTo(px - 40, py - 62); c.lineTo(px + 40, py - 62); c.lineTo(px + 28, py); c.lineTo(px - 28, py);
  c.closePath(); c.fill();
  c.fillStyle = '#c9a24d'; c.fillRect(px - 44, py - 72, 88, 12);
  c.strokeStyle = '#2e7d5b'; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 0.0013 + i) * 0.03;
    c.lineWidth = 5 - Math.abs(i - 4) * 0.4;
    c.beginPath(); c.moveTo(px, py - 70);
    c.quadraticCurveTo(px + Math.cos(a) * 52, py - 70 + Math.sin(a) * 62,
      px + Math.cos(a) * 86, py - 58 + Math.sin(a) * 92);
    c.stroke();
  }
  plate(c, px - 58, py - 128, 'FERN POT', '#a8e0c0', 13);
}

function drawDoor(c, s, t) {
  const x = 962, y = 62, w = 278, h = 584;
  if (s.escaped) glow(c, x + w / 2, y + h / 2, 330, 'rgba(255,214,140,0.5)');
  const steel = c.createLinearGradient(x, 0, x + w, 0);
  steel.addColorStop(0, '#26343f'); steel.addColorStop(0.5, '#3a4c59'); steel.addColorStop(1, '#1e2a34');
  c.fillStyle = '#141e28'; rr(c, x - 14, y - 14, w + 28, h + 28, 16); c.fill();
  c.fillStyle = s.escaped ? '#ffe3ae' : steel; rr(c, x, y, w, h, 12); c.fill();
  if (s.escaped) { // dawn through the open door
    const dawn = c.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#ffe9bb'); dawn.addColorStop(0.6, '#ffb877'); dawn.addColorStop(1, '#e07f4a');
    c.fillStyle = dawn; rr(c, x + 18, y + 18, w - 120, h - 36, 10); c.fill();
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x + 92, y + 190, 40, 0, 7); c.fill();
    c.strokeStyle = 'rgba(120,60,30,0.7)'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      for (let px = 0; px <= w - 140; px += 12) {
        const py = y + h - 90 - i * 26 + Math.sin(px * 0.07 + i) * 4;
        px === 0 ? c.moveTo(x + 26 + px, py) : c.lineTo(x + 26 + px, py);
      }
      c.stroke();
    }
    c.fillStyle = '#33424f'; rr(c, x + w - 96, y + 10, 86, h - 20, 10); c.fill(); // swung door slab
  }
  c.strokeStyle = 'rgba(201,162,77,0.85)'; c.lineWidth = 3; rr(c, x + 10, y + 10, w - 20, h - 20, 10); c.stroke();
  c.fillStyle = '#c9d6e2';
  for (let i = 0; i < 8; i++) { // rivets
    c.beginPath(); c.arc(x + 22, y + 40 + i * 72, 4.5, 0, 7); c.fill();
    c.beginPath(); c.arc(x + w - 22, y + 40 + i * 72, 4.5, 0, 7); c.fill();
  }
  plate(c, x + w / 2, y + 44, s.escaped ? 'THE VAULT — OPEN!' : 'VAULT DOOR · 3 LOCKS', '#ffe9a8', 19);
  // bolt lamps I II III
  const bolts = [s.lock1, s.lock2, s.lock3];
  bolts.forEach((open, i) => {
    const bx = x + 66 + i * 74, by = y + 92;
    c.fillStyle = open ? '#57d977' : '#e05252';
    c.beginPath(); c.arc(bx, by, 15, 0, 7); c.fill();
    c.strokeStyle = '#0c141e'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#0c141e'; c.font = '800 14px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(['I', 'II', 'III'][i], bx, by + 1);
  });

  // LOCK I — brass moth padlock (hotspot 1006,196,92,104)
  const px = 1050, py = 246;
  c.strokeStyle = '#8a8f96'; c.lineWidth = 11; c.beginPath();
  if (s.lock1) c.arc(px, py - 34, 30, Math.PI * 0.95, Math.PI * 2.25);
  else c.arc(px, py - 30, 30, Math.PI, 0);
  c.stroke();
  const brass = c.createLinearGradient(px - 42, py, px + 42, py + 60);
  brass.addColorStop(0, '#e8c56a'); brass.addColorStop(1, '#9a742e');
  c.fillStyle = brass; rr(c, px - 42, py - 28, 84, 66, 12); c.fill();
  c.strokeStyle = '#5e4514'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#3a2a08'; c.beginPath(); c.arc(px, py + 2, 9, 0, 7); c.fill();
  c.fillRect(px - 4, py + 2, 8, 18);
  c.fillStyle = 'rgba(58,42,8,0.85)';
  c.beginPath(); c.ellipse(px - 24, py - 12, 15, 8, -0.6, 0, 7); c.fill();
  c.beginPath(); c.ellipse(px + 24, py - 12, 15, 8, 0.6, 0, 7); c.fill();
  plate(c, px, py + 62, s.lock1 ? 'LOCK I ✓ OPEN' : 'LOCK I · PADLOCK', s.lock1 ? '#8ff0a8' : '#ffd98a', 14);

  // LOCK II — keypad (hotspot 1112,300,104,150)
  const kx = 1112, ky = 312;
  c.fillStyle = '#101a24'; rr(c, kx, ky, 104, 134, 10); c.fill();
  c.strokeStyle = s.lock2 ? '#57d977' : '#c9a24d'; c.lineWidth = 3; c.stroke();
  c.fillStyle = s.lock1 ? '#b8ffd0' : '#33424f'; rr(c, kx + 12, ky + 10, 80, 26, 5); c.fill();
  c.fillStyle = '#0c2a16'; c.font = '800 19px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(s.lock2 ? 'OPEN' : (s.keypadEntry || '····').padEnd(4, '·'), kx + 52, ky + 24);
  c.font = '700 16px monospace';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    const bx = kx + 14 + col * 30, by = ky + 44 + r * 22;
    c.fillStyle = '#22303e'; rr(c, bx, by, 24, 18, 4); c.fill();
    c.fillStyle = '#d7e5f2';
    c.fillText('123456789C0✓'[r * 3 + col], bx + 12, by + 10);
  }
  plate(c, kx + 52, ky + 154, s.lock2 ? 'LOCK II ✓ OPEN' : 'LOCK II · KEYPAD', s.lock2 ? '#8ff0a8' : '#ffd98a', 14);

  // LOCK III — tide dial wheel (hotspot 1002,452,150,150)
  const dx = 1072, dy = 548, dr = 59;
  c.fillStyle = '#101a24'; c.beginPath(); c.arc(dx, dy, dr + 14, 0, 7); c.fill();
  c.strokeStyle = s.lock3 ? '#57d977' : '#c9a24d'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#f0e3c2'; c.font = '800 16px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 0; n < 12; n++) {
    const a = n * Math.PI / 6 - Math.PI / 2;
    c.fillStyle = n === 11 ? '#ffd98a' : '#aebfd0';
    c.fillText(String(n === 0 ? 12 : n), dx + Math.cos(a) * (dr - 4), dy + Math.sin(a) * (dr - 4));
  }
  const wa = s.dial * Math.PI / 6 - Math.PI / 2;
  c.strokeStyle = '#e3b959'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.arc(dx, dy, dr - 26, 0, 7); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = wa + i * Math.PI / 2;
    c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + Math.cos(a) * (dr - 26), dy + Math.sin(a) * (dr - 26)); c.stroke();
  }
  c.fillStyle = '#e05252'; c.beginPath();
  c.moveTo(dx + Math.cos(wa) * (dr - 12), dy + Math.sin(wa) * (dr - 12));
  c.lineTo(dx + Math.cos(wa + 0.16) * (dr - 30), dy + Math.sin(wa + 0.16) * (dr - 30));
  c.lineTo(dx + Math.cos(wa - 0.16) * (dr - 30), dy + Math.sin(wa - 0.16) * (dr - 30));
  c.closePath(); c.fill();
  c.fillStyle = '#8a5a26'; c.beginPath(); c.arc(dx, dy, 13, 0, 7); c.fill();
  plate(c, dx + 8, dy + dr + 30, s.lock3 ? 'LOCK III · OPEN ✓' : `LOCK III · TIDE DIAL ${s.dial === 0 ? 12 : s.dial}`,
    s.lock3 ? '#8ff0a8' : '#ffd98a', 15);
}

export function drawRoom(c, s, t, hoverId, flash) {
  const wall = c.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#17303c'); wall.addColorStop(0.62, '#10222e'); wall.addColorStop(1, '#0a161f');
  c.fillStyle = wall; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.045)'; c.lineWidth = 2; // wall panels
  for (let x = 60; x < W; x += 118) { c.beginPath(); c.moveTo(x, 46); c.lineTo(x, 500); c.stroke(); }
  c.fillStyle = '#0d1c26'; c.fillRect(0, 492, W, 12); // dado rail
  const floor = c.createLinearGradient(0, 504, 0, 660);
  floor.addColorStop(0, '#3a2a1a'); floor.addColorStop(1, '#241809');
  c.fillStyle = floor; c.fillRect(0, 504, W, 156);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 524 + i * 21); c.lineTo(W, 524 + i * 21); c.stroke(); }
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 118 - 40, 504); c.lineTo(i * 118 - 90, 660); c.stroke(); }

  drawWindow(c, t, flash);
  drawShelfAndCat(c, t);
  drawPainting(c, s, t);
  drawClock(c, s, t);
  drawDesk(c, s, t);
  drawRugPlant(c, s, t);
  drawDoor(c, s, t);

  glow(c, 640, 300, 620, 'rgba(255,180,90,0.07)');
  // dust motes drifting in the lamplight
  c.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 42; i++) {
    const mx = (i * 173 + t * 0.012 * (1 + (i % 3))) % W;
    const my = 90 + ((i * 97 + Math.sin(t * 0.0006 + i) * 22) % 520);
    c.beginPath(); c.arc(mx, my, i % 3 === 0 ? 2.2 : 1.3, 0, 7); c.fill();
  }
  if (hoverId) {
    const hs = { rug: [500, 548, 430, 96], drawer: [128, 452, 330, 118], plant: [852, 462, 110, 150],
      painting: [452, 84, 330, 252], clock: [806, 78, 138, 238], padlock: [1006, 190, 92, 104],
      keypad: [1112, 312, 104, 134], dial: [1002, 478, 140, 140], window: [44, 84, 252, 300] }[hoverId];
    if (hs) {
      c.strokeStyle = 'rgba(255,217,138,0.95)'; c.lineWidth = 3.5;
      c.setLineDash([10, 7]); rr(c, hs[0] - 6, hs[1] - 6, hs[2] + 12, hs[3] + 12, 12); c.stroke(); c.setLineDash([]);
    }
  }
  const vig = c.createRadialGradient(640, 350, 380, 640, 350, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.5)');
  c.fillStyle = vig; c.fillRect(0, 0, W, H);
  if (flash > 0) { c.fillStyle = `rgba(210,230,255,${flash * 0.22})`; c.fillRect(0, 0, W, H); }
}
