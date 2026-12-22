// state.js — the pure puzzle state machine. No canvas, no DOM: the self-test
// plays the whole escape through these functions headlessly.
import { KEYPAD_CODE, DIAL_TARGET, HINTS } from './data.js';

export function createState() {
  return {
    inventory: [], selected: null,
    rugMoved: false, drawerLooted: false, plantLooted: false,
    lock1: false, codeKnown: false, keypadEntry: '', lock2: false,
    clockOpen: false, gearIn: false, crankIn: false,
    dial: 0, lock3: false, escaped: false,
    moves: 0, hintsUsed: 0, hintIndex: 0,
    message: 'Storm outside. Three locks between you and the dawn ferry.',
    panel: null, // 'painting' | 'note' | 'keypad' | 'clock' | 'drawer' | 'ending' | null
  };
}

const has = (s, id) => s.inventory.includes(id);
function give(s, id) { if (!has(s, id)) s.inventory.push(id); }
function say(s, message, sound = 'click', panel = undefined) {
  s.message = message;
  if (panel !== undefined) s.panel = panel;
  return { ok: true, message, sound, panel: s.panel };
}
function deny(s, message) { s.message = message; return { ok: false, message, sound: 'thunk', panel: s.panel }; }

// Clicking a hotspot, optionally with the selected inventory item in hand.
export function interact(s, hotspotId) {
  if (s.escaped) return deny(s, 'You are already out. The moths keep the vault now.');
  s.moves++;
  const tool = s.selected;
  switch (hotspotId) {
    case 'rug': {
      if (!s.rugMoved) {
        s.rugMoved = true; give(s, 'mothKey');
        return say(s, 'Under the rug: a brass MOTH KEY, cold as a coin in a well.', 'pickup');
      }
      return say(s, 'Bare boards and a moth-shaped dust print. Nothing more.');
    }
    case 'drawer': {
      if (!s.drawerLooted) {
        s.drawerLooted = true; give(s, 'uvTorch'); give(s, 'tideNote');
        return say(s, 'Drawer: a UV TORCH and a TIDE NOTE in a keeper\'s hand.', 'pickup', 'drawer');
      }
      return say(s, 'Empty but for pencil stubs and a smell of cedar.', 'click', 'drawer');
    }
    case 'plant': {
      if (!s.plantLooted) {
        s.plantLooted = true; give(s, 'screwdriver');
        return say(s, 'Buried in the fern soil: a SCREWDRIVER. Of course.', 'pickup');
      }
      return say(s, 'The fern rustles. It has given up its secret.');
    }
    case 'painting': {
      if (tool === 'uvTorch' && has(s, 'uvTorch')) {
        s.codeKnown = true;
        return say(s, 'Under UV the moth burns violet: four star-counts — 4 · 2 · 7 · 9.', 'uv', 'painting');
      }
      return say(s, 'A giant moth over a black sea. Its wings are full of stars…', 'click', 'painting');
    }
    case 'padlock': {
      if (s.lock1) return say(s, 'Lock I hangs open. One bolt down, two to go.');
      if (tool === 'mothKey' && has(s, 'mothKey')) {
        s.lock1 = true;
        return say(s, 'The moth key turns. LOCK I springs open with a brass sigh.', 'unlock');
      }
      return deny(s, has(s, 'mothKey')
        ? 'Select the Moth Key in your inventory, then use it here.'
        : 'A padlock shaped like a moth. It wants its key.');
    }
    case 'keypad': {
      if (s.lock2) return say(s, 'Lock II is open; its compartment gave up crank and gear.');
      if (!s.lock1) return deny(s, 'The keypad is dead until Lock I frees the door\'s power chain.');
      return say(s, s.codeKnown
        ? 'The keypad wakes. Four digits, wing order: 4 · 2 · 7 · 9.'
        : 'The keypad wakes, hungry for four digits you do not know yet.', 'beep', 'keypad');
    }
    case 'clock': {
      if (tool === 'screwdriver' && has(s, 'screwdriver') && !s.clockOpen) {
        s.clockOpen = true;
        return say(s, 'Four screws out. The clock\'s belly is open — a gear is missing.', 'screw', 'clock');
      }
      if (tool === 'gear' && has(s, 'gear') && s.clockOpen && !s.gearIn) {
        s.gearIn = true;
        return say(s, 'The brass gear seats with a soft, certain click.', 'clack', 'clock');
      }
      if (tool === 'crank' && has(s, 'crank') && s.clockOpen && !s.crankIn) {
        s.crankIn = true;
        return say(s, 'The crank fits the winding square. The vault can be wound.', 'clack', 'clock');
      }
      return say(s, s.clockOpen
        ? `Open clockwork. Gear ${s.gearIn ? 'seated' : 'MISSING'} · crank ${s.crankIn ? 'fitted' : 'MISSING'}.`
        : 'A tall clock, stopped at 11:47. Its back panel is screwed shut.', 'click', 'clock');
    }
    case 'dial': {
      if (s.lock3) return say(s, 'Lock III is wound open. The door stands ajar.');
      if (!s.lock2) return deny(s, 'The tide dial will not budge while Lock II holds the chain.');
      if (!s.gearIn || !s.crankIn) {
        return deny(s, 'The dial turns freely and does nothing — the clockwork behind it is incomplete.');
      }
      return say(s, 'The dial is live. Click its left or right half, or press ← →, to wind it.', 'ratchet');
    }
    case 'window': {
      return say(s, 'Lightning. The ferry bell, far off. Low water is coming — hurry, gently.');
    }
    default:
      return deny(s, 'Nothing there but shadow.');
  }
}

export function pressKeypad(s, digit) {
  if (s.lock2) return deny(s, 'Lock II is already open.');
  if (digit === 'C') { s.keypadEntry = ''; return say(s, 'Keypad cleared.', 'beep', 'keypad'); }
  if (digit === '✓') return deny(s, 'The keypad judges the moment four digits land. Keep typing.');
  if (s.keypadEntry.length >= 4) return deny(s, 'Four digits only. Press C to clear.');
  s.keypadEntry += String(digit);
  if (s.keypadEntry.length < 4) return say(s, `Keypad: ${s.keypadEntry}…`, 'beep', 'keypad');
  if (s.keypadEntry === KEYPAD_CODE.join('')) {
    s.lock2 = true; give(s, 'crank'); give(s, 'gear'); s.keypadEntry = '';
    return say(s, 'LOCK II clicks open — a CRANK and a BRASS GEAR inside!', 'unlock', null);
  }
  s.keypadEntry = '';
  return deny(s, 'Wrong code. The keypad buzzes, offended. (The painting knows.)');
}

// Wind the tide dial one hour either way; landing on the target with the
// clockwork complete throws Lock III and opens the door.
export function turnDial(s, delta) {
  if (!s.lock2 || !s.gearIn || !s.crankIn) return interact(s, 'dial');
  if (s.lock3) return say(s, 'Already open.');
  s.moves++;
  s.dial = (s.dial + delta + 12) % 12;
  if (s.dial === DIAL_TARGET) {
    s.lock3 = true; s.escaped = true;
    return say(s, 'Eleven. The bell tolls low water — LOCK III throws, and the vault door swings wide!', 'fanfare', 'ending');
  }
  return say(s, `The dial ratchets to ${s.dial === 0 ? 12 : s.dial}. The note said: the hour the clock died.`, 'ratchet');
}

export function selectItem(s, id) {
  if (!has(s, id)) return deny(s, 'You do not have that.');
  s.selected = s.selected === id ? null : id;
  if (id === 'tideNote' && s.selected) {
    return say(s, 'Tide note: "Wind the vault to the hour the clock died."', 'paper', 'note');
  }
  return say(s, s.selected ? `${id} in hand. Click where it belongs.` : 'Hands empty.', 'click');
}

export function takeHint(s) {
  const text = HINTS[Math.min(s.hintIndex, HINTS.length - 1)];
  s.hintIndex++; s.hintsUsed++;
  return say(s, `Hint: ${text}`, 'chime');
}

export function locksOpen(s) { return [s.lock1, s.lock2, s.lock3].filter(Boolean).length; }

// Staged states for the maker's screenshots (?shot=...): real states reached
// by playing the same actions, so every screenshot is the game's own render.
export function stageShot(name) {
  const s = createState();
  const play = (fn) => fn(s);
  if (name === 'cover' || name === 'keypad' || name === 'drawer' || name === 'ending') {
    play((x) => interact(x, 'rug'));
    play((x) => interact(x, 'drawer')); x_close(s);
    play((x) => interact(x, 'plant'));
    selectItem(s, 'mothKey'); interact(s, 'padlock'); s.selected = null;
  }
  if (name === 'keypad' || name === 'ending') {
    selectItem(s, 'uvTorch'); interact(s, 'painting'); s.selected = null;
    interact(s, 'keypad'); pressKeypad(s, 4); pressKeypad(s, 2);
  }
  if (name === 'drawer') { s.panel = 'drawer'; s.message = 'Drawer: a UV TORCH and a TIDE NOTE in a keeper\'s hand.'; }
  if (name === 'cover') {
    s.message = 'Lock I open. The moth painting is hiding something in plain sight.';
    s.panel = null;
  }
  if (name === 'ending') {
    pressKeypad(s, 7); pressKeypad(s, 9);
    selectItem(s, 'screwdriver'); interact(s, 'clock');
    selectItem(s, 'gear'); interact(s, 'clock');
    selectItem(s, 'crank'); interact(s, 'clock'); s.selected = null;
    for (let i = 0; i < DIAL_TARGET; i++) turnDial(s, 1);
  }
  s.moves = Math.max(s.moves, 7);
  return s;
}
function x_close(s) { s.panel = null; }
