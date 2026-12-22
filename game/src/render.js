// render.js — HUD, message toast and the inventory bar over the room art.
import { rr, plate, drawItemIcon } from './room-art.js';
import { ITEMS, itemById } from './data.js';
import { locksOpen } from './state.js';

export const INV_Y = 652, INV_H = 68;
export const slotRect = (i) => ({ x: 316 + i * 108, y: INV_Y + 7, w: 100, h: 54 });
export const HINT_BTN = { x: 1096, y: 8, w: 84, h: 36 };
export const RESTART_BTN = { x: 1190, y: 8, w: 82, h: 36 };

const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export function drawHud(c, s, elapsed, hoverName) {
  c.fillStyle = 'rgba(6,14,22,0.9)'; c.fillRect(0, 0, 1280, 50);
  c.strokeStyle = 'rgba(201,162,77,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 50); c.lineTo(1280, 50); c.stroke();
  c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillStyle = '#ffe9a8'; c.font = '800 26px Georgia, serif';
  c.fillText('🦋 MOTHLIGHT VAULT', 18, 26);
  c.fillStyle = '#bcd6f2'; c.font = '700 17px Georgia, serif';
  c.fillText(`🔒 LOCKS ${locksOpen(s)}/3`, 408, 26);
  c.fillText(`⏱ ${fmt(elapsed)}`, 548, 26);
  c.fillText(`👣 MOVES ${s.moves}`, 648, 26);
  c.fillText(`💡 HINTS ${s.hintsUsed}`, 782, 26);
  // the next objective, so the chain always reads at a glance
  const objective = s.escaped ? '🌅 OUT — dawn ferry caught'
    : !s.lock1 ? '🎯 Find the moth key'
    : !s.codeKnown ? '🎯 UV the moth painting'
    : !s.lock2 ? '🎯 Keypad: wing order'
    : !(s.gearIn && s.crankIn) ? '🎯 Mend the stopped clock'
    : '🎯 Wind the dial to 11';
  c.fillStyle = hoverName ? '#ffd98a' : '#a8e0c0';
  c.font = 'italic 700 16px Georgia, serif';
  c.fillText(hoverName ? `▸ ${hoverName}` : objective, 902, 26);
  for (const [b, label, col] of [[HINT_BTN, '💡 HINT', '#7a5c14'], [RESTART_BTN, '↻ RESET', '#5e2436']]) {
    c.fillStyle = col; rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
    c.strokeStyle = 'rgba(255,217,138,0.8)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#fff'; c.font = '800 15px Georgia, serif'; c.textAlign = 'center';
    c.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    c.textAlign = 'left';
  }
}

export function drawToast(c, s) {
  if (!s.message) return;
  c.font = '600 19px Georgia, serif';
  const w = Math.min(1120, c.measureText(s.message).width + 44);
  const x = (1280 - w) / 2, y = INV_Y - 46;
  c.fillStyle = 'rgba(6,14,22,0.92)'; rr(c, x, y, w, 38, 10); c.fill();
  c.strokeStyle = 'rgba(255,217,138,0.85)'; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = '#ffeec4'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(s.message, 640, y + 20);
}

export function drawInventory(c, s) {
  c.fillStyle = 'rgba(6,14,22,0.94)'; c.fillRect(0, INV_Y, 1280, INV_H);
  c.strokeStyle = 'rgba(201,162,77,0.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, INV_Y); c.lineTo(1280, INV_Y); c.stroke();
  c.fillStyle = '#ffe9a8'; c.font = '800 19px Georgia, serif';
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('🎒 INVENTORY', 20, INV_Y + 24);
  c.fillStyle = '#8fb3cc'; c.font = '600 14px Georgia, serif';
  c.fillText(s.selected ? `in hand: ${itemById(s.selected).name}` : 'click a tool, then its target · keys 1–6', 20, INV_Y + 48);
  ITEMS.forEach((item, i) => {
    const r = slotRect(i), owned = s.inventory.includes(item.id), sel = s.selected === item.id;
    c.fillStyle = sel ? '#6d5214' : owned ? '#1d303e' : 'rgba(20,32,44,0.55)';
    rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = sel ? '#ffd98a' : owned ? 'rgba(201,162,77,0.9)' : 'rgba(120,140,160,0.35)';
    c.lineWidth = sel ? 3.5 : 2; c.stroke();
    if (owned) {
      drawItemIcon(c, item.icon, r.x + 27, r.y + 29, 35, sel ? '#ffe9a8' : '#ffd98a');
      c.fillStyle = '#f2e8d0'; c.font = '700 13.5px Georgia, serif'; c.textAlign = 'left';
      const words = item.name === 'Screwdriver' ? ['Screw', 'driver'] : item.name.split(' ');
      if (words.length > 1) { c.fillText(words[0], r.x + 52, r.y + 19); c.fillText(words.slice(1).join(' '), r.x + 52, r.y + 37); }
      else c.fillText(item.name, r.x + 52, r.y + 28);
    } else {
      c.fillStyle = 'rgba(150,170,190,0.5)'; c.font = '700 20px Georgia, serif'; c.textAlign = 'center';
      c.fillText('?', r.x + r.w / 2, r.y + 28);
    }
    c.fillStyle = 'rgba(188,214,242,0.85)'; c.font = '700 12px monospace'; c.textAlign = 'left';
    c.fillText(String(i + 1), r.x + 6, r.y + 12);
  });
  plate(c, 1218, INV_Y + 36, `${s.inventory.length}/6 TOOLS`, '#bcd6f2', 14);
}
