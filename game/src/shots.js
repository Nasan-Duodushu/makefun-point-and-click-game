// The Last Bowl — shots: deterministic staging for the screenshots the
// bounty asks for. Each shot sets the world to one exact scene, so the same
// `?shot=…&seed=1` URL always renders the same picture. The cover (1-start)
// shows the title scene with the stall, the ghost and two inventory objects;
// 2-play shows a dialogue line open mid-puzzle; 3-end shows the ending.

import { LINES } from './config.js';
import { say } from './world.js';

/**
 * Stage one named scene on a fresh world. Returns false for an unknown name.
 * The caller renders one frame after this and sets window.__shotReady.
 */
export function stageShot(world, name) {
  if (name === 'start') {
    // Title screen over the stall: the ghost waits, inventory holds two.
    world.screen = 'title';
    world.dialogue = null;
    return true;
  }
  if (name === 'play') {
    // Mid-puzzle: talked to the ghost, pouch still missing, her waiting line
    // open in the dialogue box, two objects in the satchel.
    world.screen = 'play';
    world.talked = true;
    world.step = 1;
    world.selected = null;
    say(world, 'ghost', LINES.ghostWaiting);
    return true;
  }
  if (name === 'end') {
    // The bowl served: she fades, the ending line shows.
    world.screen = 'ending';
    world.talked = true;
    world.pouchFound = true;
    world.pouchInPot = true;
    world.lanternLit = true;
    world.served = true;
    world.step = 3;
    world.endHold = 0;
    world.inventory = ['chopsticks'];
    world.selected = null;
    say(world, 'ghost', LINES.ghostServed);
    return true;
  }
  return false;
}
