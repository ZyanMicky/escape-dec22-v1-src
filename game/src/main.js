// main.js — game loop and wiring: room + HUD + panels, click-to-examine,
// select-tool-then-target, stall-only hints, storm lightning, ?shot= staging.
import { createState, interact, pressKeypad, turnDial, selectItem, takeHint, stageShot } from './state.js';
import { drawRoom } from './room-art.js';
import { drawHud, drawToast, drawInventory } from './render.js';
import { drawPanel } from './panels.js';
import { hotspotAt, inventoryAt, hudButtonAt, panelButtonAt, pointerToGame } from './input.js';
import { playSound } from './audio.js';
import { ITEMS } from './data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = shot ? stageShot(shot) : createState();
let startedAt = performance.now() - (shot === 'ending' ? 214_000 : shot ? 96_000 : 0);
let lastProgressAt = performance.now();
let hover = null, panelButtons = [], flash = 0, nextBolt = performance.now() + 7000;
let stallHintShown = false;

const elapsed = () => state.escaped && shot === 'ending' ? 214
  : Math.max(0, (performance.now() - startedAt) / 1000);
const score = () => Math.max(100, 1000 - Math.floor(elapsed()) - state.hintsUsed * 50 - state.moves * 2);

function act(result) {
  if (!result) return;
  playSound(result.sound);
  if (result.ok) { lastProgressAt = performance.now(); stallHintShown = false; }
}
function restart() {
  state = createState();
  startedAt = performance.now(); lastProgressAt = performance.now();
  playSound('click');
}

canvas.addEventListener('pointermove', (ev) => {
  const p = pointerToGame(canvas, ev);
  hover = state.panel ? null : hotspotAt(p.x, p.y);
  canvas.style.cursor = hover || inventoryAt(p.x, p.y, state) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = pointerToGame(canvas, ev);
  if (state.panel) {
    const b = panelButtonAt(p.x, p.y, panelButtons);
    if (b?.id === 'close') { state.panel = null; playSound('click'); return; }
    if (b?.id === 'restart') { restart(); return; }
    if (b?.id.startsWith('key:')) {
      const k = b.id.slice(4);
      act(pressKeypad(state, k));
      return;
    }
    const item = inventoryAt(p.x, p.y, state); // tools stay selectable under a panel
    if (item) { act(selectItem(state, item)); if (item !== 'tideNote') state.panel = state.panel; }
    return;
  }
  const hud = hudButtonAt(p.x, p.y);
  if (hud === 'hint') { act(takeHint(state)); return; }
  if (hud === 'restart') { restart(); return; }
  const item = inventoryAt(p.x, p.y, state);
  if (item) { act(selectItem(state, item)); return; }
  const hs = hotspotAt(p.x, p.y);
  if (!hs) return;
  if (hs.id === 'dial' && state.lock2 && state.gearIn && state.crankIn && !state.lock3) {
    act(turnDial(state, p.x < hs.x + hs.w / 2 ? -1 : 1)); // click a side to wind that way
    return;
  }
  const before = state.inventory.length + (state.lock1 ? 1 : 0) + (state.lock2 ? 1 : 0);
  act(interact(state, hs.id));
  const after = state.inventory.length + (state.lock1 ? 1 : 0) + (state.lock2 ? 1 : 0);
  if (after > before) state.selected = null; // fresh loot: hands free again
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (k === 'Escape') { state.panel = null; return; }
  if (k === 'h' || k === 'H') { act(takeHint(state)); return; }
  if (k >= '1' && k <= '6') {
    const item = ITEMS[Number(k) - 1];
    if (item && state.inventory.includes(item.id)) act(selectItem(state, item.id));
    return;
  }
  if (state.panel === 'keypad' && k >= '0' && k <= '9') { act(pressKeypad(state, k)); return; }
  if (k === 'ArrowLeft') act(turnDial(state, -1));
  if (k === 'ArrowRight') act(turnDial(state, 1));
});

function frame(now) {
  if (!shot && now > nextBolt) { // storm: lightning, then thunder a breath later
    flash = 1; nextBolt = now + 6000 + Math.random() * 9000;
    setTimeout(() => playSound('thunder'), 350);
  }
  flash = Math.max(0, flash - 0.06);
  // a hint is offered only once the room has truly stalled (45s, no progress)
  if (!shot && !state.escaped && !stallHintShown && now - lastProgressAt > 45_000) {
    stallHintShown = true;
    state.message = 'The moths stir… press 💡 HINT (or H) if the room has stalled.';
    playSound('chime');
  }
  drawRoom(ctx, state, now, hover?.id ?? null, flash);
  drawHud(ctx, state, elapsed(), hover?.name ?? null);
  drawInventory(ctx, state);
  panelButtons = state.panel ? drawPanel(ctx, state, elapsed(), score()) : [];
  if (!state.panel) drawToast(ctx, state);
  else drawToast(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
