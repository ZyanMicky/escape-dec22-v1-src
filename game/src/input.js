// input.js — pointer/keyboard hit-testing: hotspots, inventory slots, buttons.
import { HOTSPOTS, ITEMS } from './data.js';
import { slotRect, HINT_BTN, RESTART_BTN } from './render.js';

export const inside = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Smallest hotspot wins, so the door's three locks beat the door-sized areas.
export function hotspotAt(x, y) {
  const hits = HOTSPOTS.filter((h) => inside(x, y, h));
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] ?? null;
}

export function inventoryAt(x, y, state) {
  for (let i = 0; i < ITEMS.length; i++) {
    if (inside(x, y, slotRect(i)) && state.inventory.includes(ITEMS[i].id)) return ITEMS[i].id;
  }
  return null;
}

export function hudButtonAt(x, y) {
  if (inside(x, y, HINT_BTN)) return 'hint';
  if (inside(x, y, RESTART_BTN)) return 'restart';
  return null;
}

export function panelButtonAt(x, y, buttons) {
  return buttons.find((b) => inside(x, y, b)) ?? null;
}

// Map a browser pointer event to 1280x720 game coordinates.
export function pointerToGame(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (1280 / r.width),
    y: (ev.clientY - r.top) * (720 / r.height),
  };
}
