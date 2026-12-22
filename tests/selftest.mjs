// selftest.mjs — headless proof: title numbers counted from game data, and the
// full escape played through the pure state machine, wrong turns included.
import assert from 'node:assert/strict';
import { ITEMS, LOCKS, HOTSPOTS, CLUE_CHAINS, KEYPAD_CODE, DIAL_TARGET } from '../game/src/data.js';
import { createState, interact, pressKeypad, turnDial, selectItem, takeHint, locksOpen, stageShot } from '../game/src/state.js';

// Title numbers are real: counted from the tables the game itself uses.
assert.equal(LOCKS.length, 3, 'title promises 3 locks');
assert.equal(ITEMS.length, 6, 'title promises 6 tools');
assert.equal(HOTSPOTS.length, 9, 'title promises 9 hotspots');
assert.equal(CLUE_CHAINS.length, 4, 'title promises 4 clue chains');
assert.equal(new Set(HOTSPOTS.map((h) => h.id)).size, 9, 'hotspot ids unique');
assert.equal(KEYPAD_CODE.length, 4, 'keypad code is 4 digits');

const s = createState();
// Locked order is enforced: keypad dead before Lock I, dial stuck before Lock II.
assert.equal(interact(s, 'keypad').ok, false);
assert.equal(interact(s, 'padlock').ok, false, 'padlock needs its key first');
// Chain 1: rug -> moth key -> Lock I.
interact(s, 'rug'); assert.ok(s.inventory.includes('mothKey'));
assert.equal(interact(s, 'padlock').ok, false, 'key must be selected, not just owned');
selectItem(s, 'mothKey'); interact(s, 'padlock');
assert.equal(s.lock1, true); assert.equal(locksOpen(s), 1);
// Chain 2: drawer -> UV -> painting -> code -> Lock II (wrong code rejected first).
interact(s, 'drawer');
assert.ok(s.inventory.includes('uvTorch') && s.inventory.includes('tideNote'));
interact(s, 'painting'); assert.equal(s.codeKnown, false, 'painting alone hides the code');
selectItem(s, 'uvTorch'); interact(s, 'painting');
assert.equal(s.codeKnown, true);
interact(s, 'keypad');
for (const d of [1, 1, 1, 1]) pressKeypad(s, d);
assert.equal(s.lock2, false, 'wrong code must not open Lock II');
for (const d of KEYPAD_CODE) pressKeypad(s, d);
assert.equal(s.lock2, true);
assert.ok(s.inventory.includes('crank') && s.inventory.includes('gear'));
// Chain 3: fern -> screwdriver -> open clock -> gear + crank.
assert.equal(turnDial(s, 1).ok, false, 'dial does nothing until clockwork is whole');
interact(s, 'plant'); assert.ok(s.inventory.includes('screwdriver'));
selectItem(s, 'gear'); interact(s, 'clock');
assert.equal(s.gearIn, false, 'gear cannot seat in a shut clock');
selectItem(s, 'screwdriver'); interact(s, 'clock'); assert.equal(s.clockOpen, true);
selectItem(s, 'gear'); interact(s, 'clock'); assert.equal(s.gearIn, true);
selectItem(s, 'crank'); interact(s, 'clock'); assert.equal(s.crankIn, true);
assert.equal(s.inventory.length, 6, 'all 6 tools collected');
// Chain 4: tide note + stopped clock -> dial to 11 -> escape.
selectItem(s, 'tideNote'); assert.equal(s.panel, 'note');
for (let i = 0; i < DIAL_TARGET - 1; i++) turnDial(s, 1);
assert.equal(s.escaped, false, 'dial at 10 is not the hour the clock died');
turnDial(s, 1);
assert.equal(s.dial, DIAL_TARGET); assert.equal(s.lock3, true); assert.equal(s.escaped, true);
assert.equal(locksOpen(s), 3);

// Hints escalate and are counted; staged screenshot states are reachable states.
const h = createState(); takeHint(h); takeHint(h);
assert.equal(h.hintsUsed, 2); assert.notEqual(h.message, '');
for (const name of ['cover', 'keypad', 'drawer', 'ending']) {
  const st = stageShot(name);
  assert.ok(st.inventory.length >= 3, `${name} shot shows a real inventory`);
}
assert.equal(stageShot('ending').escaped, true);
assert.equal(stageShot('cover').lock1, true);

console.log(`SELFTEST PASS — 3 locks · 6 tools · 9 hotspots · 4 clue chains; full solve in ${s.moves} moves`);
