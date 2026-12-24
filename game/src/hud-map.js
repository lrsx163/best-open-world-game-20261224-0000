// Screen-space UI: health/stamina/XP bars, quest tracker, compass, minimap,
// full world map, quest journal, dialogue, title, pause and victory screens.
// Big type throughout so every panel stays readable in a shrunken screenshot.

import { WORLD, LANDMARKS, ROADS, RIVER, CONTROLS, REGIONS } from './world-data.js';
import { regionAt } from './world-gen.js';
import { weatherLabel, discoveryPercent, objectiveDistance, objectiveBearing } from './expedition.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(14,24,34,${alpha})`;
  ctx.strokeStyle = 'rgba(255,215,107,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
  ctx.fillStyle = '#3a2028';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h * 0.42);
  ctx.font = '900 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.lineWidth = 4;
  ctx.strokeText(label, x + 9, y + h - 4);
  ctx.fillText(label, x + 9, y + h - 4);
}

export function drawHud(ctx, state) {
  const hero = state.hero;
  // Top-left: hero vitals.
  panel(ctx, 18, 16, 392, 132);
  ctx.font = '900 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`⚔ Lv ${hero.level}  Hero of Aurelia`, 36, 54);
  bar(ctx, 36, 66, 344, 24, hero.hp / hero.maxHp, '#e85d4a', `♥ ${Math.ceil(hero.hp)} / ${hero.maxHp}`);
  bar(ctx, 36, 98, 344, 20, hero.stamina / hero.maxStamina, '#5fae7a', '⚡ STAMINA');
  bar(ctx, 36, 124, 344, 14, hero.xp / hero.xpNext, '#b48ce8', '');

  // Top-center: compass + region + clock + weather front + objective range.
  panel(ctx, 440, 16, 400, 92);
  ctx.textAlign = 'center';
  ctx.font = '900 28px Georgia, serif';
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(regionAt(hero.x, hero.y), 640, 50);
  ctx.font = '700 21px Georgia, serif';
  ctx.fillStyle = '#cfe3f2';
  const hours = Math.floor(state.dayTime * 24);
  const mins = Math.floor((state.dayTime * 24 - hours) * 60);
  const clock = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  ctx.fillText(`${weatherLabel(state)}  ${clock}   N ↑`, 640, 78);
  const range = objectiveDistance(state);
  if (range !== null) {
    ctx.font = '900 21px Georgia, serif';
    ctx.fillStyle = '#ffd76b';
    ctx.fillText(`◆ ${state.objective.label} · ${range}m ${objectiveBearing(state)}`, 640, 102);
  }

  // Top-right: quest tracker.
  const quest = state.currentQuest;
  panel(ctx, 846, 16, 416, 132);
  ctx.textAlign = 'left';
  ctx.font = '900 24px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText('◆ MAIN QUEST', 866, 48);
  ctx.font = '900 28px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(quest ? quest.title : 'Aurelia is safe!', 866, 82);
  ctx.font = '600 20px Georgia, serif';
  ctx.fillStyle = '#d9e8f2';
  wrapText(ctx, state.questHint, 866, 110, 380, 24, 2);

  // Bottom-left: satchel + expedition progress (discovery, chain, collectibles).
  panel(ctx, 18, 646, 472, 136);
  ctx.font = '900 27px Georgia, serif';
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`🪙 ${hero.gold} gold   🧪 ${hero.potions} potions [Q]`, 36, 684);
  ctx.font = '700 23px Georgia, serif';
  ctx.fillStyle = '#ffe98a';
  ctx.fillText(`☀ Shards ${hero.shards}/3 · Lore ${hero.stones}/12 · ⚔ Sword +${hero.sword}`, 36, 718);
  const attuned = state.pickups.waystones.filter((w) => w.attuned).length;
  ctx.fillStyle = '#ffb7dd';
  ctx.fillText(`🌸 Petals ${hero.petals}/18  ◆ Waystones ${attuned}/6  ✦ Found ${discoveryPercent(state)}%`, 36, 748);
  ctx.font = '600 19px Georgia, serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText(state.chain.n >= 2
    ? `✦ CHAIN x${state.chain.n} — ${Math.ceil(state.chain.t)}s left!`
    : hero.mode === 'horse' ? '🐴 Riding Comet — Shift gallop · E dismount' :
      hero.mode === 'boat' ? '⛵ Sailing Gullwing — E to dock' :
        'WASD move · Click sword · K bow · M map · Tab journal', 36, 774);
  if (state.chain.n >= 2) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(292, 760, 178, 11);
    ctx.fillStyle = '#ffd76b';
    ctx.fillRect(292, 760, 178 * Math.max(0, state.chain.t / 45), 11);
  }

  drawMinimap(ctx, state);
  if (state.interactPrompt) {
    ctx.font = '900 30px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(state.interactPrompt).width + 44;
    panel(ctx, 640 - w / 2, 664, w, 54, 0.88);
    ctx.fillStyle = '#ffd76b';
    ctx.fillText(state.interactPrompt, 640, 701);
  }
  if (state.banner && state.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerT);
    ctx.textAlign = 'center';
    ctx.font = '900 54px Georgia, serif';
    ctx.strokeStyle = 'rgba(10,16,24,0.9)';
    ctx.lineWidth = 10;
    ctx.strokeText(state.banner.text, 640, 196);
    ctx.fillStyle = '#ffd76b';
    ctx.fillText(state.banner.text, 640, 196);
    ctx.font = '700 27px Georgia, serif';
    ctx.strokeText(state.banner.sub || '', 640, 236);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.banner.sub || '', 640, 236);
    ctx.globalAlpha = 1;
  }
  // Boss health bar.
  const boss = state.enemies.find((e) => e.boss && !e.dead);
  if (boss && Math.hypot(boss.x - hero.x, boss.y - hero.y) < 720) {
    panel(ctx, 508, 716, 524, 66, 0.85);
    ctx.textAlign = 'center';
    ctx.font = '900 28px Georgia, serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('▲ THE ASH GOLEM ▲', 770, 748);
    bar(ctx, 536, 756, 468, 16, boss.hp / boss.maxHp, '#e85d2a', '');
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = String(text).split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawMinimap(ctx, state) {
  const cx = 1148, cy = 664, r = 104;
  const scale = 0.085;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(14,24,34,0.85)'; ctx.fill();
  ctx.strokeStyle = '#ffd76b'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const toMap = (x, y) => [cx + (x - state.hero.x) * scale, cy + (y - state.hero.y) * scale];
  // Real terrain: the six regions in their own colours, sea, lake and canal.
  for (const region of REGIONS) {
    const [rx, ry] = toMap(region.x, region.y);
    ctx.fillStyle = region.ground;
    ctx.fillRect(rx, ry, region.w * scale, region.h * scale);
  }
  ctx.fillStyle = '#3d7ea6';
  let [seaX] = toMap(4780, 0);
  ctx.fillRect(seaX, cy - r, r * 2, r * 2);
  const [lakeX, lakeY] = toMap(2850, 2050);
  ctx.beginPath(); ctx.ellipse(lakeX, lakeY, 430 * scale, 300 * scale, 0, 0, Math.PI * 2); ctx.fill();
  const [canalX, canalY] = toMap(3980, 2428);
  ctx.fillRect(canalX, canalY, 1220 * scale, 184 * scale);
  ctx.strokeStyle = '#4a90b8'; ctx.lineWidth = 9;
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => { const [mx, my] = toMap(x, y); i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); });
  ctx.stroke();
  ctx.strokeStyle = '#cdb07c'; ctx.lineWidth = 5;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => { const [mx, my] = toMap(x, y); i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); });
    ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    const [mx, my] = toMap(lm.x, lm.y);
    ctx.fillStyle = state.discovered[lm.id] ? '#ffd76b' : 'rgba(255,243,207,0.65)';
    ctx.font = '900 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(lm.icon, mx, my + 6);
  }
  for (const stone of state.pickups.waystones) {
    const [mx, my] = toMap(stone.x, stone.y);
    ctx.fillStyle = stone.attuned ? '#7ae8e0' : 'rgba(160,190,210,0.7)';
    ctx.font = '900 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('◆', mx, my + 6);
  }
  ctx.fillStyle = '#ff9fd0';
  for (const petal of state.pickups.petals) {
    if (petal.taken) continue;
    const [mx, my] = toMap(petal.x, petal.y);
    ctx.beginPath(); ctx.arc(mx, my, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const e of state.enemies) {
    if (e.dead) continue;
    const [mx, my] = toMap(e.x, e.y);
    ctx.fillStyle = e.boss ? '#ff7a2a' : '#e85d4a';
    ctx.beginPath(); ctx.arc(mx, my, e.boss ? 8 : 4.5, 0, Math.PI * 2); ctx.fill();
  }
  if (state.objective) {
    const [mx, my] = toMap(state.objective.x, state.objective.y);
    const clampedX = Math.max(cx - r + 14, Math.min(cx + r - 14, mx));
    const clampedY = Math.max(cy - r + 14, Math.min(cy + r - 14, my));
    ctx.fillStyle = '#ffd76b';
    ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('◆', clampedX, clampedY + 10);
  }
  // Hero arrow.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.hero.facing + Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1c4d33'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -15); ctx.lineTo(10, 11); ctx.lineTo(0, 5); ctx.lineTo(-10, 11);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.font = '900 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3cf';
  ctx.fillText('N', cx, cy - r - 14);
}

export function drawWorldMap(ctx, state) {
  ctx.fillStyle = 'rgba(8,14,22,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 90, 46, 1100, 708, 0.94);
  ctx.textAlign = 'center';
  ctx.font = '900 44px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText(`🗺  MAP OF AURELIA — ✦ ${discoveryPercent(state)}% discovered`, 640, 104);
  const mx = 150, my = 132, mw = 980, mh = 520;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  const px = (x) => mx + x * sx, py = (y) => my + y * sy;
  // Regions.
  ctx.fillStyle = '#79a85b';
  ctx.fillRect(mx, my, mw, mh);
  const fills = [
    ['#4e7d46', 0, 0, 2100, 1700], ['#b9c9c4', 1900, 0, 1900, 1400],
    ['#6b5548', 3600, 0, 1600, 1700], ['#79a85b', 0, 1500, 2400, 2300],
    ['#8fb573', 3300, 1400, 1900, 1300], ['#d9b96f', 2300, 2300, 2900, 1500],
  ];
  for (const [color, x, y, w, h] of fills) {
    ctx.fillStyle = color;
    ctx.fillRect(px(x), py(y), w * sx, h * sy);
  }
  ctx.fillStyle = '#3d7ea6';
  ctx.fillRect(px(4780), my, mw - 4780 * sx, mh);
  ctx.fillRect(mx, py(3620), mw, mh - 3620 * sy);
  ctx.fillRect(px(3980), py(2428), (WORLD.w - 3980) * sx, 184 * sy); // harbor canal
  ctx.beginPath(); ctx.ellipse(px(2850), py(2050), 430 * sx, 300 * sy, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a90b8'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)));
  ctx.stroke();
  ctx.strokeStyle = '#e8d9a0'; ctx.lineWidth = 5;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)));
    ctx.stroke();
  }
  // Region names.
  ctx.font = '900 25px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(10,20,30,0.65)'; ctx.lineWidth = 5;
  for (const [name, x, y] of [
    ['Whisperwood', 620, 420], ['Frostpeak Range', 2450, 240], ['Ashen Caldera', 4150, 1250],
    ['Sunmeadow', 620, 3050], ['Golden Dunes', 3300, 3550], ['Tidewater Coast', 3950, 1950],
  ]) {
    ctx.strokeText(name, px(x), py(y));
    ctx.fillText(name, px(x), py(y));
  }
  // Landmarks with labels.
  for (const lm of LANDMARKS) {
    const x = px(lm.x), y = py(lm.y);
    ctx.fillStyle = '#14222f';
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd76b'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffd76b';
    ctx.font = '900 20px Georgia, serif';
    ctx.fillText(lm.icon, x, y + 7);
    ctx.font = '700 19px Georgia, serif';
    ctx.strokeStyle = 'rgba(10,20,30,0.8)'; ctx.lineWidth = 5;
    ctx.strokeText(lm.name, x, y - 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(lm.name, x, y - 24);
  }
  // Waystones (cyan) and star petals (pink) on the world map.
  for (const stone of state.pickups.waystones) {
    ctx.fillStyle = stone.attuned ? '#7ae8e0' : 'rgba(170,200,220,0.75)';
    ctx.font = '900 24px Georgia, serif';
    ctx.fillText('◆', px(stone.x), py(stone.y) + 8);
  }
  ctx.fillStyle = '#ff9fd0';
  for (const petal of state.pickups.petals) {
    if (petal.taken) continue;
    ctx.beginPath(); ctx.arc(px(petal.x), py(petal.y), 4.6, 0, Math.PI * 2); ctx.fill();
  }
  // Objective and hero.
  if (state.objective) {
    const x = px(state.objective.x), y = py(state.objective.y);
    ctx.strokeStyle = '#ffd76b'; ctx.lineWidth = 5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(px(state.hero.x), py(state.hero.y));
    ctx.lineTo(x, y);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd76b';
    ctx.font = '900 42px Georgia, serif';
    ctx.fillText('◆', x, y - 34 + Math.sin(state.time * 4) * 4);
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1c4d33'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(px(state.hero.x), py(state.hero.y), 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = '900 22px Georgia, serif';
  ctx.fillStyle = '#14222f';
  ctx.fillText('★', px(state.hero.x), py(state.hero.y) + 8);
  ctx.font = '700 24px Georgia, serif';
  ctx.fillStyle = '#d9e8f2';
  ctx.fillText('★ You   ◆ Objective   ◆ Waystone (fast travel)   🌸 Star petal   ⌂ Town   ⚓ Harbor   [M] close', 640, 706);
}

export function drawJournal(ctx, state) {
  ctx.fillStyle = 'rgba(8,14,22,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 250, 70, 780, 660, 0.95);
  ctx.textAlign = 'left';
  ctx.font = '900 42px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText('📜 QUEST JOURNAL', 300, 134);
  let y = 186;
  for (const [i, quest] of state.quests.entries()) {
    const done = i < state.questIndex;
    const active = i === state.questIndex;
    ctx.font = '900 27px Georgia, serif';
    ctx.fillStyle = done ? '#7ac74f' : active ? '#ffffff' : '#8fa5b5';
    ctx.fillText(`${done ? '✔' : active ? '◆' : '○'} ${quest.title}`, 310, y);
    ctx.font = '600 20px Georgia, serif';
    ctx.fillStyle = done ? '#9db8a8' : '#d9e8f2';
    wrapText(ctx, quest.text, 348, y + 27, 620, 24, 1);
    y += 62;
  }
  ctx.font = '900 27px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText(`SIDE QUESTS — ✦ ${discoveryPercent(state)}% discovered · best chain x${state.chain.best}`, 310, y + 4);
  y += 40;
  for (const side of state.sideQuests) {
    ctx.font = '700 23px Georgia, serif';
    ctx.fillStyle = side.done ? '#7ac74f' : '#ffffff';
    ctx.fillText(`${side.done ? '✔' : '○'} ${side.title}  ${Math.min(side.progress, side.goal)}/${side.goal}   (${side.reward} gold)`, 310, y);
    y += 34;
  }
  ctx.font = '600 21px Georgia, serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText('[Tab] close journal', 310, 700);
}

export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  panel(ctx, 190, 556, 900, 196, 0.94);
  ctx.textAlign = 'left';
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText(`${d.name}  ·  ${d.role}`, 232, 612);
  ctx.font = '600 27px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  wrapText(ctx, d.lines[d.line] || '', 232, 656, 820, 34, 2);
  ctx.font = '700 21px Georgia, serif';
  ctx.fillStyle = '#9fe8ff';
  ctx.fillText('[E] continue', 232, 730);
}

export function drawTitle(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, 'rgba(10,22,38,0.18)');
  grad.addColorStop(0.62, 'rgba(10,22,38,0.08)');
  grad.addColorStop(1, 'rgba(10,22,38,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = '900 96px Georgia, serif';
  ctx.strokeStyle = 'rgba(10,20,30,0.92)';
  ctx.lineWidth = 14;
  ctx.strokeText('AURELIA WILDS', 640, 168);
  const titleGrad = ctx.createLinearGradient(0, 90, 0, 180);
  titleGrad.addColorStop(0, '#fff3cf');
  titleGrad.addColorStop(1, '#f2b84b');
  ctx.fillStyle = titleGrad;
  ctx.fillText('AURELIA WILDS', 640, 168);
  ctx.font = 'italic 700 36px Georgia, serif';
  ctx.strokeStyle = 'rgba(10,20,30,0.9)';
  ctx.lineWidth = 8;
  ctx.strokeText('An open world expedition — town, wilds, harbor and volcano', 640, 224);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('An open world expedition — town, wilds, harbor and volcano', 640, 224);

  panel(ctx, 300, 452, 680, 286, 0.86);
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  const pulse = 1 + Math.sin(state.time * 3.2) * 0.03;
  ctx.save();
  ctx.translate(640, 512);
  ctx.scale(pulse, pulse);
  ctx.fillText('▶  CLICK OR PRESS ENTER TO EXPLORE', 0, 0);
  ctx.restore();
  ctx.font = '600 23px Georgia, serif';
  ctx.fillStyle = '#e8f2fa';
  CONTROLS.forEach((line, i) => ctx.fillText(line, 640, 562 + i * 31));
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(8,14,22,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 390, 210, 500, 380, 0.95);
  ctx.textAlign = 'center';
  ctx.font = '900 58px Georgia, serif';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText('⏸ PAUSED', 640, 300);
  ctx.font = '600 25px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  CONTROLS.forEach((line, i) => ctx.fillText(line, 640, 356 + i * 34));
  ctx.font = '900 27px Georgia, serif';
  ctx.fillStyle = '#9fe8ff';
  ctx.fillText('[P] resume', 640, 566);
}

export function drawEndScreen(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(20,34,18,0.62)' : 'rgba(30,10,12,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 290, 150, 700, 500, 0.95);
  ctx.textAlign = 'center';
  ctx.font = '900 74px Georgia, serif';
  ctx.fillStyle = won ? '#ffd76b' : '#ff8a7a';
  ctx.fillText(won ? '☀ AURELIA SAVED!' : '☾ THE WILDS CLAIM YOU', 640, 262);
  ctx.font = '600 28px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  wrapText(ctx, won
    ? 'Starfall Lighthouse burns again, the Ash Golem is stone, and every road in Aurelia is open.'
    : 'The expedition ends here — but Emberford will raise another hero.',
  390, 316, 500, 36, 3);
  const hero = state.hero;
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60);
  ctx.font = '900 31px Georgia, serif';
  ctx.fillStyle = '#fff3cf';
  const rows = [
    `Level ${hero.level}      Gold ${hero.gold}      Kills ${hero.kills}`,
    `☀ Shards ${hero.shards}/3      ♪ Lore ${hero.stones}/12      🌸 Petals ${hero.petals}/18`,
    `✦ Discovered ${discoveryPercent(state)}%      Best chain x${state.chain.best}      Time ${mins}:${String(secs).padStart(2, '0')}`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, 640, 452 + i * 48));
  ctx.font = '900 32px Georgia, serif';
  ctx.fillStyle = '#9fe8ff';
  ctx.fillText('Press ENTER to explore again', 640, 612);
}

export function drawDayNightAndWeather(ctx, state) {
  const t = state.dayTime;
  let darkness = 0;
  if (t > 0.8) darkness = Math.min(0.52, (t - 0.8) / 0.12 * 0.52);
  else if (t < 0.22) darkness = 0.52;
  else if (t < 0.3) darkness = (0.3 - t) / 0.08 * 0.52;
  if (t > 0.68 && t <= 0.8) {
    ctx.fillStyle = `rgba(240,130,60,${(t - 0.68) / 0.12 * 0.16})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (darkness > 0) {
    ctx.fillStyle = `rgba(10,16,44,${darkness})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Hero lantern glow.
    const heroScreen = state.heroScreen;
    if (heroScreen) {
      const grad = ctx.createRadialGradient(heroScreen.x, heroScreen.y, 20, heroScreen.x, heroScreen.y, 300);
      grad.addColorStop(0, 'rgba(255,214,120,0.34)');
      grad.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(heroScreen.x, heroScreen.y, 300, 0, Math.PI * 2); ctx.fill();
    }
    // Stars.
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % VIEW_W, y = (i * 97) % 300;
      if (Math.sin(state.time * 2 + i) > 0) ctx.fillRect(x, y, 3, 3);
    }
  }
  if (state.weather === 'wind') {
    // Tailwind streaks and drifting leaves.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 34; i++) {
      const x = ((i * 263 + state.time * 640) % (VIEW_W + 240)) - 120;
      const y = (i * 149 + Math.sin(state.time * 2 + i) * 22) % VIEW_H;
      ctx.moveTo(x, y); ctx.lineTo(x + 74, y - 8);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(150,220,120,0.85)';
    for (let i = 0; i < 22; i++) {
      const x = ((i * 311 + state.time * 520) % (VIEW_W + 80)) - 40;
      const y = (i * 181 + Math.sin(state.time * 3.4 + i) * 30) % VIEW_H;
      ctx.beginPath(); ctx.ellipse(x, y, 7, 3.6, state.time * 2 + i, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.weather === 'rain' || state.weather === 'storm') {
    const storm = state.weather === 'storm';
    ctx.strokeStyle = 'rgba(170,210,240,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < (storm ? 210 : 130); i++) {
      const x = ((i * 211 + state.time * 420) % (VIEW_W + 80)) - 40;
      const y = (i * 137 + state.time * 760) % VIEW_H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 24);
    }
    ctx.stroke();
    ctx.fillStyle = storm ? 'rgba(24,34,64,0.26)' : 'rgba(40,60,90,0.14)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (storm && Math.sin(state.time * 0.9) > 0.985) {
      ctx.fillStyle = 'rgba(230,240,255,0.5)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }
}
