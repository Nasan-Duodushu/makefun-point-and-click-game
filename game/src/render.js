// The Last Bowl — render: everything the player sees, painted on one canvas
// with 2D shapes. No images, no fonts to fetch: the stall, the rain, Mei and
// the ghost are all drawn here, so the game plays offline from static files.

import { DIALOGUE, FIELD, HOTSPOTS, INVENTORY, ITEMS, LINES, PALETTE, STEPS } from './config.js';

/** Round a rectangle path on ctx. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Wrap text to lines that fit maxWidth, using the canvas font in place. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The night sky and the far street: gradient, rooftops, two neon signs. */
function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Rooftops with lit windows, left and right of the stall.
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(0, 210, 220, 260);
  ctx.fillRect(1080, 180, 200, 300);
  ctx.fillStyle = '#24334d';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(24 + i * 40, 250 + (i % 2) * 60, 18, 24);
    ctx.fillRect(1108 + i * 36, 220 + (i % 3) * 50, 16, 22);
  }

  // Neon signs: abstract glow bars, pink left, teal right.
  ctx.save();
  ctx.shadowColor = PALETTE.neonPink;
  ctx.shadowBlur = 24;
  ctx.fillStyle = PALETTE.neonPink;
  ctx.fillRect(30, 120, 12, 90);
  ctx.fillRect(52, 120, 12, 60);
  ctx.shadowColor = PALETTE.neonTeal;
  ctx.fillStyle = PALETTE.neonTeal;
  ctx.fillRect(1216, 110, 12, 80);
  ctx.fillRect(1194, 110, 12, 55);
  ctx.restore();

  // Wet cobbles along the bottom, with two warm light pools.
  ctx.fillStyle = PALETTE.cobble;
  ctx.fillRect(0, 640, FIELD.width, 160);
  ctx.fillStyle = PALETTE.cobbleWet;
  for (let i = 0; i < 24; i++) {
    const x = (i * 53) % FIELD.width;
    ctx.fillRect(x, 660 + (i % 4) * 32, 40, 4);
  }
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.beginPath();
  ctx.ellipse(1015, 700, 180, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.neonTeal;
  ctx.beginPath();
  ctx.ellipse(200, 710, 120, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Rain streaks, near ones brighter and longer than far ones. */
function drawRain(ctx, world) {
  for (const drop of world.rain) {
    ctx.strokeStyle = drop.far ? PALETTE.rainFar : PALETTE.rain;
    ctx.globalAlpha = drop.far ? 0.35 : 0.6;
    ctx.lineWidth = drop.far ? 1 : 2;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - drop.len * 0.12, drop.y - drop.len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** The stall itself: awning, posts, counter, pot, steamer, lantern. */
function drawStall(ctx, world) {
  // Wooden posts.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(180, 250, 18, 330);
  ctx.fillRect(1060, 250, 18, 330);

  // Striped awning across the top.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    ctx.fillRect(170 + i * 96, 180, 96, 70);
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(170, 246, 960, 10);

  // Counter: top slab and front.
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(200, 540, 880, 26);
  ctx.fillStyle = PALETTE.counterFront;
  ctx.fillRect(200, 566, 880, 120);
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 5; i++) ctx.fillRect(230 + i * 180, 566, 6, 120);

  drawPot(ctx, world);
  drawSteamer(ctx, world);
  drawLantern(ctx, world);
}

/** The steaming pot on the counter's left end, with rising steam wisps. */
function drawPot(ctx, world) {
  const { x, y, w } = { x: HOTSPOTS.pot.x, y: HOTSPOTS.pot.y, w: HOTSPOTS.pot.w };
  // Steam first, behind the pot's rim.
  ctx.save();
  for (const wisp of world.steam) {
    const alpha = world.pouchInPot ? 0.55 : 0.35;
    ctx.globalAlpha = alpha * (0.5 + 0.5 * Math.sin(world.time * 2 + wisp.phase));
    ctx.fillStyle = world.pouchInPot ? '#f2c96a' : PALETTE.steam;
    ctx.beginPath();
    ctx.arc(wisp.x, wisp.y, wisp.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Pot body, rim and broth.
  ctx.fillStyle = PALETTE.potSteel;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 90, w / 2, 55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.potRim;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 45, w / 2, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = world.pouchInPot ? '#e0a83f' : PALETTE.broth;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 45, w / 2 - 10, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ladle resting on the rim.
  ctx.strokeStyle = '#8b93a1';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w - 20, y + 30);
  ctx.lineTo(x + w + 25, y - 25);
  ctx.stroke();
}

/** Three stacked bamboo steamer baskets on the counter. */
function drawSteamer(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.steamer;
  for (let i = 0; i < 3; i++) {
    const by = y + h - 34 - i * 34;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.basket : PALETTE.basketDark;
    roundRect(ctx, x + 10, by, w - 20, 30, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.basketDark;
    ctx.fillRect(x + 10, by + 12, w - 20, 4);
  }
  // The dark wedge between the slats — gone once the pouch is found.
  if (!world.pouchFound) {
    ctx.fillStyle = '#2b1d10';
    ctx.beginPath();
    ctx.moveTo(x + 55, y + h - 40);
    ctx.lineTo(x + 85, y + h - 40);
    ctx.lineTo(x + 70, y + h - 18);
    ctx.closePath();
    ctx.fill();
  }
}

/** The red lantern hanging at the stall's right end; lit or dark. */
function drawLantern(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.lantern;
  const cx = x + w / 2;
  // Glow when lit, spilling over the stall.
  if (world.lanternLit) {
    const g = ctx.createRadialGradient(cx, y + 90, 10, cx, y + 90, 260);
    g.addColorStop(0, 'rgba(255, 179, 71, 0.45)');
    g.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 260, y - 60, 520, 420);
  }
  // Cord, cap, body, tassel.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 40);
  ctx.lineTo(cx, y);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(cx - 18, y, 36, 14);
  ctx.fillStyle = world.lanternLit ? PALETTE.lanternRed : PALETTE.lanternDark;
  ctx.beginPath();
  ctx.ellipse(cx, y + 90, 52, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = world.lanternLit ? '#ffb347' : '#3a1512';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, y + 90, 52, 72, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y + 20);
  ctx.lineTo(cx, y + 160);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(cx - 14, y + 160, 28, 10);
  ctx.fillStyle = PALETTE.lanternRed;
  ctx.fillRect(cx - 3, y + 170, 6, 26);
  // The coin slot, rusted shut until fed.
  if (!world.lanternLit) {
    ctx.fillStyle = '#2b1d10';
    ctx.fillRect(cx - 10, y + 176, 20, 5);
  }
}

/** Mei, the keeper, behind the counter: hair, face, apron, one raised hand. */
function drawMei(ctx, world) {
  const cx = 660;
  const cy = 470;
  // Body and apron, cut by the counter top.
  ctx.fillStyle = PALETTE.meiShirt;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 566);
  ctx.quadraticCurveTo(cx - 58, cy + 10, cx - 30, cy + 22);
  ctx.lineTo(cx + 30, cy + 22);
  ctx.quadraticCurveTo(cx + 58, cy + 10, cx + 52, 566);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.meiApron;
  ctx.fillRect(cx - 34, cy + 30, 68, 566 - cy - 30);
  // Neck and head.
  ctx.fillStyle = PALETTE.meiSkin;
  ctx.fillRect(cx - 10, cy - 6, 20, 22);
  ctx.beginPath();
  ctx.arc(cx, cy - 22, 30, 0, Math.PI * 2);
  ctx.fill();
  // Hair: a bun and a sweep across the forehead.
  ctx.fillStyle = PALETTE.meiHair;
  ctx.beginPath();
  ctx.arc(cx, cy - 34, 31, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - 52, 13, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and a small, tired smile.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(cx - 11, cy - 20, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 11, cy - 20, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy - 8, 8, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Her right hand rests on the counter, holding a cloth.
  ctx.fillStyle = PALETTE.meiSkin;
  ctx.beginPath();
  ctx.arc(cx + 62, 552, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.awningCream;
  ctx.fillRect(cx + 48, 548, 30, 10);
}

/** The pale customer at her stool: a rain-dark coat, a face like paper. */
function drawGhost(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.ghost;
  const cx = x + w / 2;
  const top = y + 30;
  const fade = world.served ? 0.55 : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  // Coat: a long pale bell, no feet under it.
  ctx.fillStyle = PALETTE.ghostCoat;
  ctx.beginPath();
  ctx.moveTo(cx - 14, top + 40);
  ctx.quadraticCurveTo(cx - 78, top + 90, cx - 66, top + h - 70);
  ctx.lineTo(cx + 66, top + h - 70);
  ctx.quadraticCurveTo(cx + 78, top + 90, cx + 14, top + 40);
  ctx.closePath();
  ctx.fill();
  // Shade down one side so she reads as a figure, not a sheet.
  ctx.fillStyle = PALETTE.ghostShade;
  ctx.globalAlpha = fade * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx + 14, top + 40);
  ctx.quadraticCurveTo(cx + 78, top + 90, cx + 66, top + h - 70);
  ctx.lineTo(cx + 30, top + h - 70);
  ctx.quadraticCurveTo(cx + 40, top + 90, cx + 14, top + 40);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = fade;
  // Hood and face.
  ctx.fillStyle = PALETTE.ghostShade;
  ctx.beginPath();
  ctx.arc(cx, top + 22, 34, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.ghostFace;
  ctx.beginPath();
  ctx.arc(cx, top + 30, 26, 0, Math.PI * 2);
  ctx.fill();
  // Closed eyes: she has waited forty years; she is patient.
  ctx.strokeStyle = '#5a6a80';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 15, top + 26);
  ctx.lineTo(cx - 5, top + 26);
  ctx.moveTo(cx + 5, top + 26);
  ctx.lineTo(cx + 15, top + 26);
  ctx.stroke();
  // The stool she sits on.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - 40, top + h - 66, 80, 12);
  ctx.fillRect(cx - 34, top + h - 54, 8, 54);
  ctx.fillRect(cx + 26, top + h - 54, 8, 54);
  ctx.restore();
  // When served, a faint warm light gathers where she fades.
  if (world.served) {
    const g = ctx.createRadialGradient(cx, top + 120, 10, cx, top + 120, 160);
    g.addColorStop(0, 'rgba(255, 217, 160, 0.35)');
    g.addColorStop(1, 'rgba(255, 217, 160, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 160, top - 40, 320, 320);
  }
}

/** Hover glow + label over the hotspot under the cursor. */
function drawHotspotGlow(ctx, world) {
  if (!world.hover || world.screen !== 'play') return;
  const spot = HOTSPOTS[world.hover];
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = PALETTE.lanternGlow;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 3;
  ctx.shadowColor = PALETTE.lanternGlow;
  ctx.shadowBlur = 16;
  roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.restore();
  // Label chip above the hotspot.
  ctx.font = 'bold 20px Georgia, serif';
  const label = spot.label + (world.selected ? ` — use ${ITEMS[world.selected].short}` : '');
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(spot.x + spot.w / 2 - tw / 2 - 12, FIELD.width - tw - 24));
  const ly = Math.max(8, spot.y - 40);
  ctx.fillStyle = 'rgba(16, 24, 39, 0.92)';
  roundRect(ctx, lx, ly, tw + 24, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 12, ly + 16);
}

/** One inventory item's little icon, drawn in its slot. */
function drawItemIcon(ctx, itemId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === ITEMS.chopsticks.id) {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(30, 44);
    ctx.moveTo(20, 6);
    ctx.lineTo(40, 42);
    ctx.stroke();
    ctx.fillStyle = '#8a2f28';
    ctx.fillRect(6, 6, 8, 8);
    ctx.fillRect(18, 4, 8, 8);
  } else if (itemId === ITEMS.coin.id) {
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.arc(24, 24, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a20';
    ctx.beginPath();
    ctx.arc(24, 24, 18, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2b1d10';
    ctx.fillRect(19, 19, 10, 10);
  } else if (itemId === ITEMS.pouch.id) {
    ctx.fillStyle = '#7d5c28';
    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.quadraticCurveTo(40, 16, 38, 32);
    ctx.quadraticCurveTo(36, 44, 24, 46);
    ctx.quadraticCurveTo(12, 44, 10, 32);
    ctx.quadraticCurveTo(8, 16, 24, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2e3c6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.lineTo(34, 12);
    ctx.stroke();
  }
  ctx.restore();
}

/** The inventory strip: two slots, names, and the selected highlight. */
function drawInventory(ctx, world) {
  const { x, y, slot, gap } = INVENTORY;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, y - 8, FIELD.width, slot + 40);
  ctx.fillStyle = PALETTE.hint;
  ctx.font = '16px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Satchel', x, y + 18);
  world.inventory.forEach((itemId, i) => {
    const sx = x + 90 + i * (slot + gap);
    const sy = y;
    ctx.fillStyle = PALETTE.inventorySlot;
    roundRect(ctx, sx, sy, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = world.selected === itemId ? PALETTE.lanternGlow : PALETTE.inventoryBorder;
    ctx.lineWidth = world.selected === itemId ? 3 : 2;
    roundRect(ctx, sx, sy, slot, slot, 8);
    ctx.stroke();
    drawItemIcon(ctx, itemId, sx + 4, sy + 4);
    ctx.fillStyle = PALETTE.hint;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(ITEMS[itemId].short, sx, sy + slot + 18);
  });
  // Journal step, right-aligned on the same strip.
  ctx.fillStyle = PALETTE.hint;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'right';
  const stepText = world.served
    ? 'The bowl is served.'
    : `Step ${Math.min(world.step + 1, STEPS.length)} of ${STEPS.length} — ${STEPS[Math.min(world.step, STEPS.length - 1)]}`;
  ctx.fillText(stepText, FIELD.width - 40, y + 18);
  ctx.textAlign = 'left';
}

/** The dialogue box: speaker name in their colour, wrapped lines. */
function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  const { x, y, w, h } = DIALOGUE;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  const speaker = world.dialogue.speaker === 'ghost' ? 'The pale customer' : 'Mei';
  ctx.fillStyle = world.dialogue.speaker === 'ghost' ? PALETTE.speakerGhost : PALETTE.speakerMei;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(speaker, x + 20, y + 32);
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue.text, w - 40);
  lines.forEach((line, i) => ctx.fillText(line, x + 20, y + 64 + i * 28));
  ctx.fillStyle = PALETTE.hint;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue', x + w - 16, y + h - 12);
  ctx.textAlign = 'left';
}

/** The hint line shown while no dialogue is open. */
function drawHint(ctx, world) {
  if (world.dialogue || world.screen !== 'play') return;
  ctx.fillStyle = PALETTE.hint;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(LINES.hintStart, 40, DIALOGUE.y + 30);
}

/** Title screen over the dimmed stall. */
function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(6, 10, 20, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.title;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Bowl', FIELD.width / 2, 270);
  ctx.fillStyle = PALETTE.subtitle;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A midnight noodle stall. One customer, forty years waiting.', FIELD.width / 2, 318);
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Click to begin — talk, look, and use what you carry.', FIELD.width / 2, 400);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.hint;
  ctx.fillText('Mouse to play · 1 / 2 / 3 pick up an item · Esc close a line · R restart · M sound', FIELD.width / 2, 692);
  ctx.textAlign = 'left';
}

/** Ending screen over the fading scene. */
function drawEnding(ctx, world) {
  ctx.fillStyle = 'rgba(6, 10, 20, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.title;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(LINES.ending, FIELD.width / 2, 340);
  ctx.fillStyle = PALETTE.subtitle;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(LINES.endingSub, FIELD.width / 2, 390);
  if (world.endHold <= 0) {
    ctx.fillStyle = PALETTE.dialogueText;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press R to play again', FIELD.width / 2, 450);
  }
  ctx.textAlign = 'left';
}

/** Paint one frame of the current screen. */
export function render(ctx, world) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, world);
  drawRain(ctx, world);
  drawStall(ctx, world);
  drawMei(ctx, world);
  drawGhost(ctx, world);
  drawHotspotGlow(ctx, world);
  if (world.screen === 'play') {
    drawHint(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
  } else if (world.screen === 'title') {
    drawTitle(ctx, world);
    drawInventory(ctx, world);
  } else if (world.screen === 'ending') {
    drawDialogue(ctx, world);
    drawEnding(ctx, world);
    drawInventory(ctx, world);
  }
}
