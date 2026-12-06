// The Last Bowl — every tuning number, colour, layout rect and line of dialogue
// in one place. The playfield is a fixed 1280x800 logical area; the renderer
// scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds the ending screen holds before it offers restart. */
export const END_HOLD = 1.2;

export const PALETTE = {
  skyTop: '#0a1120',
  skyBottom: '#16233d',
  rain: '#7fa8d9',
  rainFar: '#4a6a94',
  cobble: '#1c2436',
  cobbleWet: '#232f47',
  neonPink: '#ff5d8f',
  neonTeal: '#39d0c4',
  awningRed: '#b3312a',
  awningCream: '#f2e3c6',
  wood: '#6b4226',
  woodDark: '#4a2c17',
  counterTop: '#8a5a33',
  counterFront: '#5d3a1e',
  potSteel: '#3a3f4a',
  potRim: '#565d6b',
  broth: '#c98a3d',
  steam: '#e8ecf2',
  basket: '#a9803e',
  basketDark: '#7d5c28',
  lanternRed: '#d43a2e',
  lanternGlow: '#ffb347',
  lanternDark: '#5a2320',
  ghostCoat: '#dfe8f2',
  ghostShade: '#9fb4cc',
  ghostFace: '#f4f7fb',
  meiSkin: '#e8b98d',
  meiHair: '#2b2118',
  meiApron: '#2f6f6a',
  meiShirt: '#e8dcc8',
  dialogueBg: '#101827',
  dialogueBorder: '#ffb347',
  dialogueText: '#f2e9d8',
  speakerGhost: '#bcd6f5',
  speakerMei: '#ffd9a0',
  inventoryBg: '#141d2e',
  inventorySlot: '#1f2c44',
  inventoryBorder: '#3d5478',
  hint: '#c9d6e8',
  title: '#ffd9a0',
  subtitle: '#c9d6e8',
};

/** Hotspot rectangles in field coordinates, with their labels. */
export const HOTSPOTS = {
  pot: { x: 250, y: 430, w: 170, h: 150, label: 'Steaming pot' },
  steamer: { x: 470, y: 440, w: 150, h: 130, label: 'Steamer basket' },
  lantern: { x: 950, y: 60, w: 130, h: 190, label: 'Red lantern' },
  ghost: { x: 900, y: 330, w: 170, h: 270, label: 'The pale customer' },
};

/** Inventory strip: two slots at the bottom, drawn left to right. */
export const INVENTORY = {
  x: 40, y: 718, slot: 56, gap: 12, labelH: 18,
};

/** Dialogue box: full-width bar above the inventory strip. */
export const DIALOGUE = { x: 40, y: 560, w: 1200, h: 148 };

export const ITEMS = {
  chopsticks: { id: 'chopsticks', name: 'Lacquered chopsticks', short: 'Chopsticks' },
  coin: { id: 'coin', name: 'Copper coin', short: 'Coin' },
  pouch: { id: 'pouch', name: 'Star-anise pouch', short: 'Spice pouch' },
};

/** Every line the game can say. Speaker 'mei' is the keeper's narration,
 *  'ghost' is the pale customer, 'note' is a found note. */
export const LINES = {
  intro: 'Rain on the awning, broth on the boil, and one customer who has waited forty years.',
  ghostLook: 'A woman in a rain-dark coat, dry as bone under a wet sky. She has not touched her tea. She has not blinked.',
  ghostFirst: '“One bowl of the midnight noodles. My grandmother made them, forty years ago, at a stall exactly like this one.”',
  ghostWaiting: '“The noodles, please. I have waited forty years. I can wait a little longer — but not forever.”',
  ghostSpiced: '“That smell. That is the smell. Hurry, keeper — the rain will not wait for me.”',
  ghostServed: '“That is it. That is the taste.” She closes her eyes. “Thank you, keeper. I can go home now.”',
  potPlain: 'The broth is ready. But the star anise is gone — the pouch must have slipped into the steamer.',
  potSpiced: 'The broth smells like forty years ago. One bowl, coming up.',
  potServed: 'The pot is empty now, and the stall feels lighter for it.',
  steamerPlain: 'Bamboo baskets, stacked three high. Something small and dark is wedged between the slats.',
  steamerEmpty: 'The baskets are empty now, still steaming. The pouch is in your hand.',
  lanternDark: 'The red lantern is dark. A coin slot rusts under the tassel — feed it, and it burns all night.',
  lanternLit: 'The lantern burns. In its light, a recipe card on the counter reads: a pinch of star anise, and remember her.',
  lanternAlready: 'The lantern burns steady. Its light reaches all the way to the end of the street.',
  wrongChopsticksLantern: 'The lantern does not eat chopsticks.',
  wrongCoinPot: 'The broth does not take tips.',
  wrongCoinGhost: 'She looks at the coin the way rain looks at a roof.',
  wrongPouchGhost: 'She shakes her head. Spices first, then the bowl.',
  wrongPouchLantern: 'The lantern wants a coin, not a spice pouch.',
  wrongChopsticksPot: 'You stir the broth. It is ready — it is the spice that is missing.',
  wrongCoinSteamer: 'The coin will not fit between the slats.',
  foundPouch: 'With the chopsticks you fish out the star-anise pouch, damp and dark and smelling of forty years.',
  usePouch: 'You tip the pouch into the pot. The steam turns gold, and the whole street smells like a grandmother’s kitchen.',
  lightLantern: 'The coin drops. The lantern catches, flares, and burns warm over the whole stall.',
  serve: 'You set the bowl down in front of her. Steam curls up between you like a held breath.',
  ending: 'She finally went home.',
  endingSub: 'The rain stops. Stall Nine keeps its light on.',
  hintStart: 'Click the pale customer to talk. Click anything that glows when you hover it.',
};

/** The three puzzle steps, in order, for the journal line. */
export const STEPS = [
  'Talk to the pale customer',
  'Find the star-anise pouch',
  'Light the red lantern, then serve the bowl',
];
