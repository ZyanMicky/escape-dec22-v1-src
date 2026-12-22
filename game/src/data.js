// data.js — every fact of the Mothlight Vault: items, hotspots, locks, clue chains.
// The title's numbers are counted from these tables by the self-test, never typed by hand.

export const TITLE = 'MOTHLIGHT VAULT';

export const ITEMS = [
  { id: 'mothKey',     name: 'Moth Key',     icon: 'key',    blurb: 'A brass key whose bow is a moth with folded wings.' },
  { id: 'uvTorch',     name: 'UV Torch',     icon: 'torch',  blurb: 'A violet torch. Some inks only speak under it.' },
  { id: 'tideNote',    name: 'Tide Note',    icon: 'note',   blurb: '"The bell tolls low water. Wind the vault to the hour the clock died."' },
  { id: 'screwdriver', name: 'Screwdriver',  icon: 'driver', blurb: 'A clockmaker\'s driver, handle worn smooth.' },
  { id: 'crank',       name: 'Crank',        icon: 'crank',  blurb: 'A heavy winding crank, smelling of machine oil.' },
  { id: 'gear',        name: 'Brass Gear',   icon: 'gear',   blurb: 'One missing tooth, filed bright. It wants its clock back.' },
];

export const LOCKS = [
  { id: 'lock1', numeral: 'I',   name: 'LOCK I · MOTH PADLOCK',  kind: 'padlock' },
  { id: 'lock2', numeral: 'II',  name: 'LOCK II · KEYPAD',       kind: 'keypad' },
  { id: 'lock3', numeral: 'III', name: 'LOCK III · TIDE DIAL',   kind: 'dial' },
];

// The moth constellation over the painting hides these four digits, in wing order.
export const KEYPAD_CODE = [4, 2, 7, 9];
// The stopped clock died at 11:47; the tide note says wind the dial to that hour.
export const DIAL_TARGET = 11;
export const CLOCK_STOPPED = '11:47';

export const HOTSPOTS = [
  { id: 'rug',      name: 'Woven Rug',       x: 500, y: 548, w: 430, h: 96 },
  { id: 'drawer',   name: 'Desk Drawer',     x: 128, y: 452, w: 330, h: 118 },
  { id: 'plant',    name: 'Fern Pot',        x: 852, y: 462, w: 110, h: 150 },
  { id: 'painting', name: 'Moth Painting',   x: 452, y: 84,  w: 330, h: 252 },
  { id: 'clock',    name: 'Stopped Clock',   x: 806, y: 78,  w: 138, h: 238 },
  { id: 'padlock',  name: 'Lock I · Padlock', x: 1006, y: 190, w: 92, h: 104 },
  { id: 'keypad',   name: 'Lock II · Keypad', x: 1112, y: 312, w: 104, h: 134 },
  { id: 'dial',     name: 'Lock III · Dial',  x: 1002, y: 478, w: 140, h: 140 },
  { id: 'window',   name: 'Storm Window',    x: 44,  y: 84,  w: 252, h: 300 },
];

export const CLUE_CHAINS = [
  'rug -> moth key -> Lock I padlock',
  'drawer -> UV torch -> moth painting -> keypad code -> Lock II',
  'keypad compartment -> crank + gear -> stopped clock',
  'tide note + stopped clock 11:47 -> Lock III dial at 11 -> open door',
];

export const HINTS = [
  'Something flat and brass sleeps where feet land softest. Try the rug.',
  'The desk drawer is not locked. Its torch is not for seeing the room.',
  'Shine the UV torch on the moth painting. Count each wing, left to right.',
  'Four digits, wing order. The keypad wants them exactly.',
  'Behind the keypad: a crank and a gear. The clock is missing both.',
  'A fern pot is a fine hiding place for a screwdriver.',
  'Open the clock, seat the gear, fit the crank — then read the tide note.',
  'The clock died at 11:47. Wind the tide dial to 11 and pull.',
];

export const itemById = (id) => ITEMS.find((i) => i.id === id);
export const hotspotById = (id) => HOTSPOTS.find((h) => h.id === id);
