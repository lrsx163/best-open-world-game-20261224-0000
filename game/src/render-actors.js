// Characters and creatures: hero with sword and bow, horse, sailboat, villagers,
// wolves, bandits, slimes, skeletons and the Ash Golem — all drawn as bold sprites.

import { visible } from './render-world.js';

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.34, 0, 0, Math.PI * 2); ctx.fill();
}

function person(ctx, x, y, opts) {
  const { color, hat, facing, walk = 0, scale = 1, hurt = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 4, 24);
  const bob = Math.abs(Math.sin(walk)) * 4;
  const legSwing = Math.sin(walk) * 11;
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -18 - bob); ctx.lineTo(-6 + legSwing, 2);
  ctx.moveTo(7, -18 - bob); ctx.lineTo(7 - legSwing, 2);
  ctx.stroke();
  ctx.fillStyle = hurt ? '#ffffff' : color;
  ctx.beginPath(); ctx.roundRect(-16, -52 - bob, 32, 40, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(-16, -52 - bob, 10, 40);
  // Arms toward facing.
  const ax = Math.cos(facing) * 20, ay = Math.sin(facing) * 12;
  ctx.strokeStyle = hurt ? '#fff' : color;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(10, -44 - bob); ctx.lineTo(10 + ax, -30 - bob + ay);
  ctx.stroke();
  // Head and hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -66 - bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(0, -76 - bob, 21, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-12, -94 - bob, 24, 20, 6); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  const ex = Math.cos(facing) * 5;
  ctx.beginPath(); ctx.arc(-5 + ex, -66 - bob, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6 + ex, -66 - bob, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawVillagers(ctx, state) {
  for (const npc of state.villagers) {
    if (!visible(state, npc.x, npc.y, 160)) continue;
    person(ctx, npc.x, npc.y, { color: npc.color, hat: npc.hat, facing: npc.facing, walk: state.time * 3 + npc.phase, scale: 1.2 });
    ctx.font = '700 22px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(npc.name).width + 18;
    ctx.fillStyle = 'rgba(16,26,36,0.7)';
    ctx.beginPath(); ctx.roundRect(npc.x - w / 2, npc.y - 152, w, 31, 8); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(npc.name, npc.x, npc.y - 129);
    if (npc.id === 'elder' && state.questIndex === 0) {
      ctx.fillStyle = '#ffd76b';
      ctx.font = '900 44px Georgia, serif';
      ctx.fillText('!', npc.x, npc.y - 148 + Math.sin(state.time * 4) * 5);
    }
  }
}

export function drawHorse(ctx, state) {
  const h = state.mounts.horse;
  if (state.hero.mode === 'horse') return;
  if (!visible(state, h.x, h.y, 180)) return;
  drawHorseBody(ctx, h.x, h.y, h.facing, 0);
  ctx.font = '700 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(16,26,36,0.7)';
  ctx.beginPath(); ctx.roundRect(h.x - 62, h.y - 96, 124, 28, 8); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.fillText('🐴 Comet', h.x, h.y - 75);
}

function drawHorseBody(ctx, x, y, facing, walk) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.28, 1.28);
  ctx.rotate(Math.cos(facing) < 0 ? Math.PI : 0);
  shadow(ctx, 0, 16, 52);
  const gallop = Math.sin(walk) * 12;
  ctx.strokeStyle = '#6d4a2f';
  ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [ox, ph] of [[-32, 0], [-20, Math.PI], [26, Math.PI], [38, 0]]) {
    ctx.beginPath();
    ctx.moveTo(ox, -8);
    ctx.lineTo(ox + Math.sin(walk + ph) * 14, 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#8c5f3a';
  ctx.beginPath(); ctx.ellipse(0, -24, 52, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.ellipse(-4, -32, 42, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#8c5f3a';
  ctx.beginPath();
  ctx.moveTo(34, -38); ctx.lineTo(66, -76); ctx.lineTo(86, -66); ctx.lineTo(56, -22);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(80, -68, 24, 13, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(30, -46); ctx.quadraticCurveTo(52, -84, 66, -82);
  ctx.quadraticCurveTo(50, -58, 44, -34); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-50, -34); ctx.quadraticCurveTo(-78, -10 + gallop * 0.4, -70, 18);
  ctx.lineTo(-54, 12); ctx.quadraticCurveTo(-58, -12, -42, -26); ctx.closePath(); ctx.fill();
  // Saddle.
  ctx.fillStyle = '#a84a38';
  ctx.beginPath(); ctx.roundRect(-22, -56, 44, 22, 7); ctx.fill();
  ctx.fillStyle = '#ffd76b'; ctx.fillRect(-22, -40, 44, 5);
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath(); ctx.arc(74, -72, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawBoat(ctx, state) {
  const b = state.mounts.boat;
  if (state.hero.mode === 'boat') return;
  if (!visible(state, b.x, b.y, 220)) return;
  drawBoatBody(ctx, b.x, b.y + Math.sin(state.time * 1.6) * 4, b.facing);
}

function drawBoatBody(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.22, 1.22);
  ctx.rotate(Math.cos(facing) < 0 ? Math.PI : 0);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 26, 84, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a2c';
  ctx.beginPath();
  ctx.moveTo(-78, -6); ctx.lineTo(78, -6); ctx.lineTo(52, 30); ctx.lineTo(-52, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a'; ctx.fillRect(-78, -14, 156, 12);
  ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -128); ctx.stroke();
  ctx.fillStyle = '#f6efdc';
  ctx.beginPath();
  ctx.moveTo(4, -128); ctx.quadraticCurveTo(88, -72, 8, -16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,110,70,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#d94f4f';
  ctx.beginPath();
  ctx.moveTo(-4, -116); ctx.quadraticCurveTo(-62, -68, -6, -18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76b';
  ctx.beginPath(); ctx.moveTo(0, -128); ctx.lineTo(34, -118); ctx.lineTo(0, -108); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawHero(ctx, state) {
  const hero = state.hero;
  const blink = hero.hurtT > 0.25 && Math.floor(state.time * 16) % 2 === 0;
  if (hero.mode === 'horse') {
    drawHorseBody(ctx, hero.x, hero.y, hero.facing, hero.walkCycle);
    person(ctx, hero.x, hero.y - 44, {
      color: '#2e7d5b', hat: '#c94f38', facing: hero.aim, walk: 0, scale: 1.12, hurt: blink,
    });
  } else if (hero.mode === 'boat') {
    drawBoatBody(ctx, hero.x, hero.y + Math.sin(state.time * 1.6) * 4, hero.facing);
    person(ctx, hero.x - 22, hero.y - 8, {
      color: '#2e7d5b', hat: '#c94f38', facing: hero.aim, walk: 0, scale: 1.12, hurt: blink,
    });
  } else {
    // Golden ring so the hero reads instantly at any zoom.
    ctx.strokeStyle = 'rgba(255,215,107,0.95)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(hero.x, hero.y + 7, 38, 15, 0, 0, Math.PI * 2); ctx.stroke();
    person(ctx, hero.x, hero.y, {
      color: '#2e7d5b', hat: '#c94f38', facing: hero.aim, walk: hero.walkCycle, scale: 1.26, hurt: blink,
    });
  }
  // Sword swing arc.
  if (hero.swingT > 0) {
    const progress = 1 - hero.swingT / 0.24;
    const a0 = hero.aim - 1.25 + progress * 2.5;
    ctx.save();
    ctx.translate(hero.x, hero.y - 34);
    ctx.strokeStyle = 'rgba(230,245,255,0.95)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 74, a0 - 0.7, a0); ctx.stroke();
    ctx.strokeStyle = '#dfe9f2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a0) * 26, Math.sin(a0) * 26);
    ctx.lineTo(Math.cos(a0) * 88, Math.sin(a0) * 88);
    ctx.stroke();
    ctx.restore();
  } else if (hero.mode === 'foot') {
    // Sheathed sword glinting at the hip, bow on the back.
    ctx.save();
    ctx.translate(hero.x + 16, hero.y - 36);
    ctx.rotate(0.7);
    ctx.fillStyle = '#dfe9f2'; ctx.fillRect(-3, 0, 6, 44);
    ctx.fillStyle = '#8c5a10'; ctx.fillRect(-9, -5, 18, 6);
    ctx.restore();
    ctx.strokeStyle = '#7a4a2c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(hero.x - 18, hero.y - 44, 26, -1.2, 1.2); ctx.stroke();
  }
  if (hero.dashT > 0) {
    ctx.fillStyle = 'rgba(180,230,255,0.4)';
    ctx.beginPath(); ctx.ellipse(hero.x, hero.y - 30, 44, 30, hero.facing, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWolf(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.scale(Math.cos(e.facing) < 0 ? -1 : 1, 1);
  shadow(ctx, 0, 12, 38);
  const run = Math.sin(time * 13 + e.phase) * 8;
  ctx.strokeStyle = e.hurtT > 0 ? '#fff' : '#565e6a';
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const [ox, ph] of [[-24, 0], [-14, 3], [20, 3], [30, 0]]) {
    ctx.beginPath(); ctx.moveTo(ox, -6); ctx.lineTo(ox + Math.sin(time * 13 + ph) * 9, 16); ctx.stroke();
  }
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : e.color;
  ctx.beginPath(); ctx.ellipse(0, -18, 40, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(42, -30, 20, 14, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#454c57';
  ctx.beginPath(); ctx.moveTo(30, -42); ctx.lineTo(38, -58); ctx.lineTo(46, -42); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-38, -26); ctx.quadraticCurveTo(-62, -16 + run * 0.4, -58, 2); ctx.lineTo(-44, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5a4a';
  ctx.beginPath(); ctx.arc(48, -33, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 6, -20); ctx.lineTo(55 + i * 6, -12); ctx.lineTo(58 + i * 6, -20);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawSlime(ctx, e, time) {
  const squash = 1 + Math.sin(time * 7 + e.phase) * 0.14;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(2 - squash, squash);
  shadow(ctx, 0, 8, 30);
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : 'rgba(95,174,122,0.92)';
  ctx.beginPath(); ctx.ellipse(0, -18, 32, 26, 0, Math.PI, 0); ctx.lineTo(32, 4); ctx.lineTo(-32, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(-11, -32, 10, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e3a28';
  ctx.beginPath(); ctx.arc(-9, -20, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -20, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawGolem(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  const enraged = e.hp < e.maxHp * 0.35;
  shadow(ctx, 0, 22, 96);
  const stomp = Math.sin(time * 4.4) * 7;
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#4a3a34';
  ctx.fillRect(-58, -52 + stomp, 42, 72);
  ctx.fillRect(18, -52 - stomp, 42, 72);
  ctx.beginPath(); ctx.roundRect(-74, -168, 148, 128, 26); ctx.fill();
  ctx.fillStyle = e.hurtT > 0 ? '#ffe9d9' : '#5f4a3e';
  ctx.beginPath(); ctx.roundRect(-58, -152, 116, 92, 20); ctx.fill();
  // Molten cracks and core.
  ctx.strokeStyle = enraged ? '#ff7a2a' : '#e85d2a';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[-44, -140, -16, -96], [40, -146, 18, -100], [-30, -70, 6, -52]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  const core = ctx.createRadialGradient(0, -104, 4, 0, -104, 42);
  core.addColorStop(0, '#ffe98a'); core.addColorStop(0.55, '#ff8a3a'); core.addColorStop(1, 'rgba(232,93,42,0)');
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(0, -104, 42 + Math.sin(time * 5) * 4, 0, Math.PI * 2); ctx.fill();
  // Arms: raised during windup telegraph.
  const raise = e.windup > 0 ? -86 : Math.sin(time * 4.4) * 12;
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#4a3a34';
  ctx.save(); ctx.translate(-78, -148); ctx.rotate((raise - 10) * Math.PI / 180);
  ctx.beginPath(); ctx.roundRect(-24, 0, 46, 118, 20); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 126, 34, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(78, -148); ctx.rotate((-raise + 10) * Math.PI / 180);
  ctx.beginPath(); ctx.roundRect(-22, 0, 46, 118, 20); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 126, 34, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // Head with burning eyes and stone horns.
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#3c2f2a';
  ctx.beginPath(); ctx.roundRect(-40, -226, 80, 64, 16); ctx.fill();
  ctx.fillStyle = '#6d5548';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 36, -218); ctx.lineTo(dir * 82, -258); ctx.lineTo(dir * 48, -196);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(-17, -198, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(17, -198, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8a3a';
  ctx.fillRect(-20, -176, 40, 6);
  if (e.windup > 0) {
    ctx.strokeStyle = 'rgba(255,90,60,0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 16, 130, 44, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawWraith(ctx, e, time) {
  const hover = Math.sin(time * 3.4 + e.phase) * 9;
  ctx.save(); ctx.translate(e.x, e.y + hover);
  shadow(ctx, 0, 16 - hover, 34);
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#5a4390';
  ctx.beginPath();
  ctx.moveTo(-30, 6);
  ctx.quadraticCurveTo(-38, -64, 0, -92);
  ctx.quadraticCurveTo(38, -64, 30, 6);
  for (let i = 0; i < 4; i++) ctx.lineTo(18 - i * 12, -8 - Math.sin(time * 6 + i) * 7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#8a6fd8';
  ctx.beginPath(); ctx.arc(0, -66, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1430';
  ctx.beginPath(); ctx.ellipse(0, -62, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9f2ff';
  ctx.beginPath(); ctx.arc(-6, -68, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -68, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = e.hurtT > 0 ? '#fff' : '#8a6fd8';
  ctx.lineWidth = 9; ctx.lineCap = 'round';
  const reach = e.windup > 0 ? 34 : 16;
  ctx.beginPath();
  ctx.moveTo(-24, -44); ctx.lineTo(-24 - reach, -22);
  ctx.moveTo(24, -44); ctx.lineTo(24 + reach, -22);
  ctx.stroke();
  ctx.restore();
}

function drawBrute(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.scale(Math.cos(e.facing) < 0 ? -1 : 1, 1);
  shadow(ctx, 0, 18, 58);
  const stomp = Math.sin(time * 7 + e.phase) * 6;
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#3c5c2e';
  ctx.fillRect(-38, -34 + stomp, 26, 52);
  ctx.fillRect(14, -34 - stomp, 26, 52);
  ctx.beginPath(); ctx.roundRect(-52, -118, 104, 92, 24); ctx.fill();
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#4e7d3a';
  ctx.beginPath(); ctx.roundRect(-40, -106, 80, 64, 18); ctx.fill();
  // Thorn spikes and moss.
  ctx.fillStyle = '#d9c98a';
  for (const [ox, oy] of [[-36, -112], [-8, -128], [22, -114], [-48, -78], [40, -80]]) {
    ctx.beginPath(); ctx.moveTo(ox - 9, oy + 14); ctx.lineTo(ox, oy - 18); ctx.lineTo(ox + 9, oy + 14); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#3c5c2e';
  ctx.beginPath(); ctx.arc(6, -126, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(-2, -130, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(15, -130, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-6 + i * 9, -112); ctx.lineTo(-2 + i * 9, -100); ctx.lineTo(2 + i * 9, -112); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = e.hurtT > 0 ? '#fff' : '#3c5c2e';
  ctx.lineWidth = 17; ctx.lineCap = 'round';
  const raise = e.windup > 0 ? -52 : 18;
  ctx.beginPath();
  ctx.moveTo(-48, -92); ctx.lineTo(-74, -92 + raise);
  ctx.moveTo(48, -92); ctx.lineTo(74, -92 + raise);
  ctx.stroke();
  ctx.restore();
}

function drawSerpent(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.scale((Math.cos(e.facing) < 0 ? -1 : 1) * 1.35, 1.35);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(-16, 14, 74, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = e.hurtT > 0 ? '#fff' : '#2e8c8c';
  ctx.lineWidth = 24; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-78, 8);
  for (let i = 1; i <= 4; i++) {
    ctx.quadraticCurveTo(-78 + i * 30 - 15, 8 + Math.sin(time * 5 + e.phase + i * 1.6) * 20, -78 + i * 30, 2);
  }
  ctx.stroke();
  ctx.strokeStyle = '#57c4b8';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(0, -18 + Math.sin(time * 5 + e.phase) * 10, 42, -8); ctx.stroke();
  // Head rearing out of the water.
  ctx.fillStyle = e.hurtT > 0 ? '#fff' : '#2e8c8c';
  ctx.beginPath(); ctx.ellipse(56, -30, 27, 18, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e85d4a';
  ctx.beginPath();
  ctx.moveTo(42, -46); ctx.lineTo(56, -74); ctx.lineTo(66, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76b';
  ctx.beginPath(); ctx.arc(62, -36, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(66 + i * 7, -20); ctx.lineTo(69 + i * 7, -9); ctx.lineTo(72 + i * 7, -20); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawEnemies(ctx, state) {
  for (const e of state.enemies) {
    if (e.dead || !visible(state, e.x, e.y, 340)) continue;
    if (e.type === 'wolf') drawWolf(ctx, e, state.time);
    else if (e.type === 'slime') drawSlime(ctx, e, state.time);
    else if (e.type === 'wraith') drawWraith(ctx, e, state.time);
    else if (e.type === 'brute') drawBrute(ctx, e, state.time);
    else if (e.type === 'serpent') drawSerpent(ctx, e, state.time);
    else if (e.type === 'golem') drawGolem(ctx, e, state.time);
    else {
      person(ctx, e.x, e.y, {
        color: e.type === 'skeleton' ? '#e4ddc8' : e.color,
        hat: e.type === 'skeleton' ? '#b8b09a' : '#3a2c24',
        facing: e.facing, walk: state.time * 8 + e.phase, scale: 1.2, hurt: e.hurtT > 0,
      });
      // Bandit dagger / skeleton rusty blade, raised on windup.
      const raise = e.windup > 0 ? -1.9 : 0.5;
      ctx.save();
      ctx.translate(e.x + 14, e.y - 42);
      ctx.rotate(e.facing + raise);
      ctx.fillStyle = '#dfe9f2'; ctx.fillRect(0, -3, 40, 6);
      ctx.restore();
      if (e.type === 'skeleton') {
        ctx.fillStyle = '#2c2c34';
        ctx.beginPath(); ctx.arc(e.x - 6, e.y - 68, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(e.x + 7, e.y - 68, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Health bar + name for anything the hero is fighting.
    const near = Math.hypot(e.x - state.hero.x, e.y - state.hero.y) < 430;
    if ((near || e.hp < e.maxHp) && !e.boss) {
      const w = 76, y = e.y - 104 * e.scale;
      ctx.fillStyle = 'rgba(10,16,24,0.72)';
      ctx.beginPath(); ctx.roundRect(e.x - w / 2 - 3, y - 24, w + 6, 36, 7); ctx.fill();
      ctx.fillStyle = '#fff3cf';
      ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(e.name, e.x, y - 7);
      ctx.fillStyle = '#5a2020'; ctx.fillRect(e.x - w / 2, y - 2, w, 8);
      ctx.fillStyle = '#e85d4a'; ctx.fillRect(e.x - w / 2, y - 2, w * Math.max(0, e.hp / e.maxHp), 8);
    }
  }
}

export function drawPickups(ctx, state) {
  const t = state.time;
  for (const shard of state.pickups.shards) {
    if (shard.taken || !visible(state, shard.x, shard.y, 160)) continue;
    const bobY = Math.sin(t * 2.6) * 8;
    const grad = ctx.createRadialGradient(shard.x, shard.y - 40 + bobY, 4, shard.x, shard.y - 40 + bobY, 86);
    grad.addColorStop(0, 'rgba(255,233,138,0.75)');
    grad.addColorStop(1, 'rgba(255,233,138,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(shard.x, shard.y - 40 + bobY, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76b';
    ctx.strokeStyle = '#a8740a'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shard.x, shard.y - 86 + bobY);
    ctx.lineTo(shard.x + 24, shard.y - 40 + bobY);
    ctx.lineTo(shard.x, shard.y + 2 + bobY);
    ctx.lineTo(shard.x - 24, shard.y - 40 + bobY);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = '900 25px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#7a5200';
    ctx.fillText('☀', shard.x, shard.y - 31 + bobY);
  }
  for (const chest of state.pickups.chests) {
    if (!visible(state, chest.x, chest.y, 140)) continue;
    shadow(ctx, chest.x, chest.y + 14, 38);
    ctx.fillStyle = '#7a4a2c';
    ctx.beginPath(); ctx.roundRect(chest.x - 34, chest.y - 24, 68, 40, 7); ctx.fill();
    ctx.fillStyle = chest.opened ? '#5a3a22' : '#96603a';
    ctx.beginPath(); ctx.roundRect(chest.x - 34, chest.y - (chest.opened ? 44 : 38), 68, 20, 9); ctx.fill();
    ctx.fillStyle = '#ffd76b';
    ctx.fillRect(chest.x - 7, chest.y - 26, 14, 20);
    if (!chest.opened) {
      ctx.font = '900 24px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd76b';
      ctx.fillText('✦', chest.x, chest.y - 52 + Math.sin(t * 3.4) * 4);
    }
  }
  for (const stone of state.pickups.stones) {
    if (!visible(state, stone.x, stone.y, 140)) continue;
    ctx.fillStyle = stone.found ? '#7e8894' : '#5d7d9c';
    ctx.beginPath();
    ctx.moveTo(stone.x - 20, stone.y + 16);
    ctx.lineTo(stone.x - 14, stone.y - 48);
    ctx.lineTo(stone.x + 14, stone.y - 56);
    ctx.lineTo(stone.x + 20, stone.y + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = stone.found ? '#c9d4de' : '#9fe8ff';
    ctx.font = '900 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('♪', stone.x, stone.y - 14);
  }
  for (const herb of state.pickups.herbs) {
    if (herb.taken || !visible(state, herb.x, herb.y, 120)) continue;
    ctx.strokeStyle = '#3f9d6d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const ox of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(herb.x + ox, herb.y + 12);
      ctx.quadraticCurveTo(herb.x + ox * 1.6, herb.y - 14, herb.x + ox * 2, herb.y - 30);
      ctx.stroke();
    }
    ctx.fillStyle = '#b48ce8';
    for (const ox of [-24, 0, 24]) {
      ctx.beginPath(); ctx.arc(herb.x + ox, herb.y - 32, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Waystones: cyan monoliths, lit once attuned, with a beam of light.
  for (const stone of state.pickups.waystones) {
    if (!visible(state, stone.x, stone.y, 260)) continue;
    shadow(ctx, stone.x, stone.y + 18, 46);
    ctx.strokeStyle = stone.attuned ? 'rgba(122,232,224,0.9)' : 'rgba(150,170,190,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(stone.x, stone.y + 14, 58 + Math.sin(t * 2.4) * 5, 19, 0, 0, Math.PI * 2); ctx.stroke();
    if (stone.attuned) {
      const grad = ctx.createLinearGradient(stone.x, stone.y - 330, stone.x, stone.y);
      grad.addColorStop(0, 'rgba(122,232,224,0)');
      grad.addColorStop(1, 'rgba(122,232,224,0.4)');
      ctx.fillStyle = grad;
      ctx.fillRect(stone.x - 13, stone.y - 330, 26, 330);
    }
    ctx.fillStyle = stone.attuned ? '#2e6d7d' : '#5d6d7d';
    ctx.beginPath();
    ctx.moveTo(stone.x - 30, stone.y + 16);
    ctx.lineTo(stone.x - 20, stone.y - 118);
    ctx.lineTo(stone.x + 4, stone.y - 142);
    ctx.lineTo(stone.x + 28, stone.y - 104);
    ctx.lineTo(stone.x + 30, stone.y + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = stone.attuned ? '#7ae8e0' : '#9fb4c4';
    ctx.font = '900 40px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('◆', stone.x, stone.y - 58 + Math.sin(t * 2.4) * 3);
    ctx.font = '700 20px Georgia, serif';
    const w = ctx.measureText(`${stone.name} Waystone`).width + 18;
    ctx.fillStyle = 'rgba(16,26,36,0.72)';
    ctx.beginPath(); ctx.roundRect(stone.x - w / 2, stone.y - 188, w, 30, 8); ctx.fill();
    ctx.fillStyle = '#c9f2ff';
    ctx.fillText(`${stone.name} Waystone`, stone.x, stone.y - 166);
  }
  // Star petals: pink glowing collectibles off the beaten road.
  for (const petal of state.pickups.petals) {
    if (petal.taken || !visible(state, petal.x, petal.y, 130)) continue;
    const bobY = Math.sin(t * 3.1 + petal.id) * 7;
    const grad = ctx.createRadialGradient(petal.x, petal.y - 30 + bobY, 3, petal.x, petal.y - 30 + bobY, 52);
    grad.addColorStop(0, 'rgba(255,170,220,0.8)');
    grad.addColorStop(1, 'rgba(255,170,220,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(petal.x, petal.y - 30 + bobY, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9fd0';
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + t * 0.8;
      ctx.beginPath();
      ctx.ellipse(petal.x + Math.cos(a) * 13, petal.y - 30 + bobY + Math.sin(a) * 13, 11, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(petal.x, petal.y - 30 + bobY, 6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawProjectilesAndParticles(ctx, state) {
  for (const arrow of state.arrows) {
    ctx.save();
    ctx.translate(arrow.x, arrow.y);
    ctx.rotate(Math.atan2(arrow.vy, arrow.vx));
    ctx.strokeStyle = '#8c6a42'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.fillStyle = '#dfe9f2';
    ctx.beginPath(); ctx.moveTo(16, -5); ctx.lineTo(28, 0); ctx.lineTo(16, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-30, -7); ctx.lineTo(-26, 0); ctx.lineTo(-30, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.font = '900 27px Georgia, serif';
    ctx.strokeStyle = 'rgba(10,16,24,0.85)';
    ctx.lineWidth = 5;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
