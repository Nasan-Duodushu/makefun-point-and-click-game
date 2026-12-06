// The Last Bowl — main: the fixed-step loop, screens, sound and the URL
// parameters (`?seed=N` fixes the rain, `?shot=start|play|end` stages a
// screenshot scene and sets window.__shotReady after the first frame).

import { FIELD, STEP } from './config.js';
import { mulberry32 } from './random.js';
import { createWorld, step as stepWorld } from './world.js';
import { render } from './render.js';
import { fieldPoint, handleClick, handleHover, handleKey } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');
const rng = mulberry32(seed);
const world = createWorld(rng);
if (shot) stageShot(world, shot);

/** Tiny synthesized sounds: no audio files, just WebAudio oscillators. */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const ac = ensureAudio();
  if (!ac || world.muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + when);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.02);
}
function playSound(name) {
  if (!name || world.muted) return;
  switch (name) {
    case 'click':
      tone(660, 0.06, 'square', 0.04);
      break;
    case 'talk':
      tone(392, 0.12, 'sine', 0.06);
      tone(523, 0.14, 'sine', 0.05, 0.1);
      break;
    case 'find':
      tone(523, 0.1, 'triangle', 0.07);
      tone(784, 0.16, 'triangle', 0.06, 0.09);
      break;
    case 'pour':
      tone(330, 0.2, 'sine', 0.06);
      tone(262, 0.24, 'sine', 0.05, 0.12);
      break;
    case 'light':
      tone(880, 0.12, 'sine', 0.06);
      tone(1174, 0.2, 'sine', 0.06, 0.1);
      tone(1568, 0.3, 'sine', 0.05, 0.2);
      break;
    case 'serve':
      tone(523, 0.2, 'sine', 0.07);
      tone(659, 0.2, 'sine', 0.07, 0.12);
      tone(784, 0.4, 'sine', 0.07, 0.24);
      break;
    default:
      break;
  }
}

/** Keep the screen-reader status line on the game's last spoken line. */
let lastStatus = '';
function syncStatus() {
  const text = world.dialogue ? world.dialogue.text : world.lastAction;
  if (text !== lastStatus) {
    lastStatus = text;
    if (statusEl) statusEl.textContent = text;
  }
}

canvas.addEventListener('click', (event) => {
  const point = fieldPoint(canvas, event.clientX, event.clientY);
  const result = handleClick(world, point.x, point.y);
  playSound(result.sound);
  syncStatus();
});
canvas.addEventListener('mousemove', (event) => {
  const point = fieldPoint(canvas, event.clientX, event.clientY);
  handleHover(world, point.x, point.y);
  canvas.style.cursor = world.hover ? 'pointer' : 'default';
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') return;
  const result = handleKey(world, event.key);
  playSound(result.sound);
  syncStatus();
});

// Fixed 1/60 s steps, whatever the display's rate; render every frame.
let last = performance.now();
let accumulator = 0;
let frames = 0;
function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.25);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    stepWorld(world, STEP);
    accumulator -= STEP;
  }
  render(ctx, world);
  frames += 1;
  if (shot && frames === 1) window.__shotReady = true;
  requestAnimationFrame(frame);
}
syncStatus();
requestAnimationFrame(frame);
