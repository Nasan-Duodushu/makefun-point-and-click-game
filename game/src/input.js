// The Last Bowl — input: mouse and keyboard, translated into world calls.
// No DOM here except the canvas rectangle for coordinate mapping: handleClick
// and handleKey take field coordinates and a key, so the Node unit tests can
// drive them exactly like a player would.

import { DIALOGUE, FIELD, HOTSPOTS, INVENTORY } from './config.js';
import { clickDialogue, clickHotspot, clickInventory, dismissDialogue, restart, selectItem, startGame } from './world.js';

/** Canvas client coordinates into the fixed 1280x800 field. */
export function fieldPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

/** Which hotspot (if any) holds this field point. */
export function hotspotAt(x, y) {
  for (const [id, spot] of Object.entries(HOTSPOTS)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return id;
  }
  return null;
}

/** Which inventory slot (if any) holds this field point. */
export function inventoryIndexAt(x, y, world) {
  const { x: ix, y: iy, slot, gap } = INVENTORY;
  if (y < iy || y > iy + slot) return -1;
  for (let i = 0; i < world.inventory.length; i++) {
    const sx = ix + 90 + i * (slot + gap);
    if (x >= sx && x <= sx + slot) return i;
  }
  return -1;
}

/** Is this field point inside the dialogue box? */
export function dialogueAt(x, y, world) {
  if (!world.dialogue) return false;
  return x >= DIALOGUE.x && x <= DIALOGUE.x + DIALOGUE.w && y >= DIALOGUE.y && y <= DIALOGUE.y + DIALOGUE.h;
}

/** The flags handleClick watches to name the sound the action should make. */
function flagsOf(world) {
  return {
    talked: world.talked,
    pouchFound: world.pouchFound,
    pouchInPot: world.pouchInPot,
    lanternLit: world.lanternLit,
    served: world.served,
    selected: world.selected,
  };
}

/** Name the sound for a hotspot action from what changed. */
function soundFor(before, after) {
  if (after.served && !before.served) return 'serve';
  if (after.lanternLit && !before.lanternLit) return 'light';
  if (after.pouchInPot && !before.pouchInPot) return 'pour';
  if (after.pouchFound && !before.pouchFound) return 'find';
  if (after.talked && !before.talked) return 'talk';
  return 'click';
}

/**
 * A click at field coordinates. Returns { action, sound } where action is one
 * of start, dismiss, talk, look, use, select, restart, none — main.js plays
 * the sound and updates the status line from it.
 */
export function handleClick(world, x, y) {
  if (world.screen === 'title') {
    startGame(world);
    return { action: 'start', sound: 'click' };
  }
  if (world.screen === 'ending') {
    if (world.endHold <= 0) {
      restart(world);
      return { action: 'restart', sound: 'click' };
    }
    return { action: 'none', sound: null };
  }
  // A dialogue box is open: any click just closes it and reads no further.
  if (world.dialogue) {
    clickDialogue(world);
    return { action: 'dismiss', sound: 'click' };
  }
  const slot = inventoryIndexAt(x, y, world);
  if (slot >= 0) {
    clickInventory(world, slot);
    return { action: 'select', sound: 'click' };
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    const before = flagsOf(world);
    const hadSelection = world.selected !== null;
    clickHotspot(world, spot);
    const after = flagsOf(world);
    return { action: hadSelection ? 'use' : 'talk', sound: soundFor(before, after) };
  }
  return { action: 'none', sound: null };
}

/**
 * A key press. Returns { action, sound } like handleClick; 'mute' toggles the
 * sound flag in the world and main.js honours it.
 */
export function handleKey(world, key) {
  if (key === 'm' || key === 'M') {
    world.muted = !world.muted;
    return { action: 'mute', sound: null };
  }
  if (key === 'r' || key === 'R') {
    if (world.screen === 'ending' || world.screen === 'play') {
      restart(world);
      return { action: 'restart', sound: 'click' };
    }
    return { action: 'none', sound: null };
  }
  if (key === 'Escape') {
    if (dismissDialogue(world)) return { action: 'dismiss', sound: 'click' };
    return { action: 'none', sound: null };
  }
  if (world.screen === 'play' && /^[123]$/.test(key)) {
    const index = Number(key) - 1;
    if (index < world.inventory.length) {
      selectItem(world, world.inventory[index]);
      return { action: 'select', sound: 'click' };
    }
  }
  if (world.screen === 'title' && (key === 'Enter' || key === ' ')) {
    startGame(world);
    return { action: 'start', sound: 'click' };
  }
  return { action: 'none', sound: null };
}

/** Mouse move: track the hovered hotspot for its glow and label. */
export function handleHover(world, x, y) {
  world.hover = world.screen === 'play' && !world.dialogue ? hotspotAt(x, y) : null;
}
