// The Last Bowl — world: the whole game state and what happens when the
// player touches it. Pure logic, no drawing, no DOM: render.js paints this
// state, input.js feeds it clicks and keys, and the Node unit tests drive it
// directly. Nothing here knows about the canvas or the browser.

import { FIELD, ITEMS, LINES, STEPS } from './config.js';

/** How many rain streaks fall across the scene (split near/far for depth). */
export const RAIN_NEAR = 90;
export const RAIN_FAR = 60;

/** How many steam wisps rise from the pot. */
export const STEAM_COUNT = 14;

/** Seconds the ending screen holds before it offers restart. */
export const END_HOLD = 1.2;

/**
 * A fresh world. `next` is the seeded random function from random.js, so a
 * `?seed=N` run always rains the same way.
 */
export function createWorld(next) {
  const rain = [];
  for (let i = 0; i < RAIN_NEAR + RAIN_FAR; i++) {
    rain.push({
      x: next() * FIELD.width,
      y: next() * FIELD.height,
      len: 14 + next() * 18,
      speed: 340 + next() * 220,
      far: i >= RAIN_NEAR,
    });
  }
  const steam = [];
  for (let i = 0; i < STEAM_COUNT; i++) {
    steam.push({
      x: 300 + next() * 70,
      y: 420 + next() * 30,
      r: 6 + next() * 10,
      rise: 18 + next() * 22,
      drift: (next() - 0.5) * 12,
      phase: next() * Math.PI * 2,
    });
  }
  return {
    screen: 'title',
    time: 0,
    endHold: 0,
    rain,
    steam,
    // Puzzle flags, in chain order.
    talked: false,
    pouchFound: false,
    pouchInPot: false,
    lanternLit: false,
    served: false,
    // Inventory starts with the two objects the screenshots must show.
    inventory: [ITEMS.chopsticks.id, ITEMS.coin.id],
    selected: null,
    // { speaker: 'mei' | 'ghost' | 'note', text } or null.
    dialogue: null,
    // Which journal step the player is on (0..STEPS.length).
    step: 0,
    // Last hotspot hovered, for the cursor/label (set by input.js).
    hover: null,
    // Last action, for the status line / screen readers.
    lastAction: LINES.intro,
    muted: false,
  };
}

/** The journal line for the current step, or the ending line when done. */
export function journalLine(world) {
  if (world.served) return LINES.ending;
  return STEPS[Math.min(world.step, STEPS.length - 1)];
}

/** Put a line in the dialogue box and remember it as the last action. */
export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
  world.lastAction = text;
  return world.dialogue;
}

/** Close the dialogue box. Returns true when one was open. */
export function dismissDialogue(world) {
  if (!world.dialogue) return false;
  world.dialogue = null;
  return true;
}

/** Advance rain and steam; count down the ending hold. dt is seconds. */
export function step(world, dt) {
  world.time += dt;
  for (const drop of world.rain) {
    drop.y += drop.speed * dt;
    drop.x += drop.speed * dt * 0.12;
    if (drop.y > FIELD.height + 30) {
      drop.y = -30;
      drop.x -= FIELD.width * 0.12;
      if (drop.x < -30) drop.x += FIELD.width + 60;
    }
  }
  for (const wisp of world.steam) {
    wisp.y -= wisp.rise * dt;
    wisp.x += wisp.drift * dt;
    if (wisp.y < 380) {
      wisp.y = 440;
      wisp.x = 300 + ((wisp.x - 300) % 70);
    }
  }
  if (world.screen === 'ending' && world.endHold > 0) {
    world.endHold -= dt;
  }
}

/** Start a new game from the title screen. */
export function startGame(world) {
  world.screen = 'play';
  world.dialogue = null;
  say(world, 'mei', LINES.intro);
}

/** Back to the title screen with a fresh puzzle; rain and steam keep falling. */
export function restart(world) {
  world.screen = 'title';
  world.talked = false;
  world.pouchFound = false;
  world.pouchInPot = false;
  world.lanternLit = false;
  world.served = false;
  world.inventory = [ITEMS.chopsticks.id, ITEMS.coin.id];
  world.selected = null;
  world.dialogue = null;
  world.step = 0;
  world.endHold = 0;
  world.lastAction = LINES.intro;
}

/** Select an inventory item (or deselect it by clicking it again). */
export function selectItem(world, itemId) {
  if (!world.inventory.includes(itemId)) return false;
  world.selected = world.selected === itemId ? null : itemId;
  return true;
}

/**
 * The ghost's answer when clicked with nothing selected. The chain is the
 * heart of the game: talk, then cook, then light, then serve.
 */
function talkToGhost(world) {
  if (world.served) return say(world, 'ghost', LINES.ghostServed);
  if (!world.talked) {
    world.talked = true;
    world.step = 1;
    return say(world, 'ghost', LINES.ghostFirst);
  }
  if (!world.pouchInPot) return say(world, 'ghost', LINES.ghostWaiting);
  if (!world.lanternLit) return say(world, 'ghost', LINES.ghostSpiced);
  // The bowl is ready and the lantern burns: serve her.
  world.served = true;
  world.step = STEPS.length;
  world.screen = 'ending';
  world.endHold = END_HOLD;
  world.selected = null;
  say(world, 'ghost', LINES.ghostServed);
  return world.dialogue;
}

/** Examine a hotspot with nothing selected. */
function lookAt(world, id) {
  switch (id) {
    case 'ghost':
      return talkToGhost(world);
    case 'pot':
      if (world.served) return say(world, 'mei', LINES.potServed);
      if (world.pouchInPot) return say(world, 'mei', LINES.potSpiced);
      return say(world, 'mei', LINES.potPlain);
    case 'steamer':
      if (world.pouchFound) return say(world, 'mei', LINES.steamerEmpty);
      return say(world, 'mei', LINES.steamerPlain);
    case 'lantern':
      if (world.lanternLit) return say(world, 'mei', LINES.lanternAlready);
      return say(world, 'mei', LINES.lanternDark);
    default:
      return null;
  }
}

/** Use the selected inventory item on a hotspot. */
function useOn(world, itemId, id) {
  // Chopsticks fish the pouch out of the steamer — step two of the chain.
  if (itemId === ITEMS.chopsticks.id && id === 'steamer') {
    if (world.pouchFound) return say(world, 'mei', LINES.steamerEmpty);
    world.pouchFound = true;
    world.step = 2;
    world.inventory.push(ITEMS.pouch.id);
    world.selected = null;
    return say(world, 'mei', LINES.foundPouch);
  }
  // The pouch goes into the pot — the broth turns gold.
  if (itemId === ITEMS.pouch.id && id === 'pot') {
    if (world.pouchInPot) return say(world, 'mei', LINES.potSpiced);
    world.pouchInPot = true;
    world.selected = null;
    world.inventory = world.inventory.filter((it) => it !== ITEMS.pouch.id);
    return say(world, 'mei', LINES.usePouch);
  }
  // The coin feeds the lantern — step three.
  if (itemId === ITEMS.coin.id && id === 'lantern') {
    if (world.lanternLit) return say(world, 'mei', LINES.lanternAlready);
    world.lanternLit = true;
    world.selected = null;
    world.inventory = world.inventory.filter((it) => it !== ITEMS.coin.id);
    return say(world, 'mei', LINES.lightLantern);
  }
  // Everything else is a deadpan refusal, not a dead end.
  const key =
    `wrong${itemId === ITEMS.chopsticks.id ? 'Chopsticks' : itemId === ITEMS.coin.id ? 'Coin' : 'Pouch'}` +
    (id === 'pot' ? 'Pot' : id === 'steamer' ? 'Steamer' : id === 'lantern' ? 'Lantern' : 'Ghost');
  const line = LINES[key];
  if (line) return say(world, 'mei', line);
  // No refusal written for this pair: fall back to looking at the thing.
  return lookAt(world, id);
}

/**
 * A click on a hotspot. When a dialogue box is open, the click only closes
 * it — the player reads first, acts second. Returns the dialogue line shown,
 * or null when the click only dismissed one.
 */
export function clickHotspot(world, id) {
  if (world.screen !== 'play') return null;
  if (world.dialogue) {
    dismissDialogue(world);
    return null;
  }
  if (world.selected) return useOn(world, world.selected, id);
  return lookAt(world, id);
}

/** A click on an inventory slot: select that item. */
export function clickInventory(world, index) {
  if (world.screen !== 'play') return false;
  if (world.dialogue) {
    dismissDialogue(world);
    return false;
  }
  const itemId = world.inventory[index];
  if (!itemId) return false;
  return selectItem(world, itemId);
}

/** Clicking the dialogue box itself just closes it. */
export function clickDialogue(world) {
  return dismissDialogue(world);
}

/** Is the game won (the bowl served and the ending showing)? */
export function isWon(world) {
  return world.served && world.screen === 'ending';
}
