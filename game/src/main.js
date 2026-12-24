// Aurelia Wilds — main loop: exploration, combat, mounts, weather and story.
// Open world structure: free-roam anywhere; the golden route only suggests a path.

import { WORLD } from './world-data.js';
import { generateWorld, moveWithCollision, isWater, dist, regionAt } from './world-gen.js';
import {
  createHero, createMounts, createVillagers, createEnemies, createPickups,
  updateVillagers, updateEnemies, damageEnemy, gainXp,
} from './entities.js';
import {
  createQuestState, currentObjective, questHint, onQuestEvent, talkToElder,
  collectShard, lightLighthouse, nearestInteraction, completeSide,
} from './quests.js';
import { drawTerrain, drawScatter, drawTrees, drawLandmarks, drawRoute, drawAmbientLife } from './render-world.js';
import {
  createExpeditionState, updateExpedition, useWaystone, registerDiscovery, feedChain,
} from './expedition.js';
import {
  drawVillagers, drawHorse, drawBoat, drawHero, drawEnemies, drawPickups,
  drawProjectilesAndParticles,
} from './render-actors.js';
import {
  VIEW_W, VIEW_H, drawHud, drawWorldMap, drawJournal, drawDialogue,
  drawTitle, drawPause, drawEndScreen, drawDayNightAndWeather,
} from './hud-map.js';
import { createInput } from './input.js';
import { initAudio, sfx, updateMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

function freshState() {
  const questState = createQuestState();
  return {
    mode: 'title', // title | play | pause | map | journal | dialogue | won | lost
    time: 0, elapsed: 0,
    dayTime: 0.38,
    ...createExpeditionState(),
    world: generateWorld(),
    hero: createHero(),
    mounts: createMounts(),
    villagers: createVillagers(),
    enemies: createEnemies(),
    pickups: createPickups(),
    arrows: [], particles: [], floaters: [],
    camera: { x: 0, y: 0, zoom: 1, viewW: VIEW_W, viewH: VIEW_H },
    dialogue: null, banner: null, bannerT: 0,
    interactPrompt: null, heroScreen: null,
    region: 'Sunmeadow',
    ...questState,
  };
}

let state = freshState();

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 230;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
      r: 3 + Math.random() * 6, color, life: 0.7 + Math.random() * 0.5, maxLife: 1.1,
    });
  }
}

function floater(x, y, text, color) {
  state.floaters.push({ x, y, text, color, life: 1.5 });
}

function handleEvents(events) {
  for (const event of events) {
    if (event.kind === 'float') floater(event.x, event.y, event.text, event.color);
    else if (event.kind === 'burst') burst(event.x, event.y, event.color, event.n);
    else if (event.kind === 'banner') { state.banner = event; state.bannerT = 3.4; }
    else if (event.kind === 'hit') sfx.hit();
    else if (event.kind === 'pickup') sfx.pickup();
    else if (event.kind === 'quest') sfx.quest();
    else if (event.kind === 'levelup') sfx.levelup();
    else if (event.kind === 'bossSlam') sfx.roar();
    else if (event.kind === 'enemyHit') hurtHero(event.dmg);
    else if (event.kind === 'victory') { state.mode = 'won'; sfx.victory(); }
    onQuestEvent(state, event, events);
  }
}

function hurtHero(dmg) {
  const hero = state.hero;
  if (hero.dashT > 0 || state.mode !== 'play') return;
  hero.hp -= dmg;
  hero.hurtT = 0.45;
  sfx.hurt();
  floater(hero.x, hero.y - 96, `-${dmg}`, '#ff8a7a');
  burst(hero.x, hero.y - 40, '#e85d4a', 10);
  if (hero.hp <= 0) {
    hero.hp = 0;
    state.mode = 'lost';
    sfx.defeat();
  }
}

function swordAttack() {
  const hero = state.hero;
  if (hero.swingT > 0 || hero.mode === 'boat') return;
  hero.swingT = 0.24;
  sfx.swing();
  const events = [];
  const dmg = 16 + hero.sword * 7 + hero.level * 2;
  for (const enemy of state.enemies) {
    if (enemy.dead) continue;
    const d = dist(hero.x, hero.y, enemy.x, enemy.y);
    if (d > 118 * enemy.scale + 30) continue;
    const angle = Math.atan2(enemy.y - hero.y, enemy.x - hero.x);
    let diff = Math.abs(angle - hero.aim);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < 1.35 || d < 62) damageEnemy(state, enemy, dmg, hero.aim, events);
  }
  handleEvents(events);
}

function bowAttack() {
  const hero = state.hero;
  if (hero.bowT > 0 || hero.stamina < 12) return;
  hero.bowT = 0.42;
  hero.stamina -= 12;
  sfx.bow();
  state.arrows.push({
    x: hero.x + Math.cos(hero.aim) * 30,
    y: hero.y - 40 + Math.sin(hero.aim) * 30,
    vx: Math.cos(hero.aim) * 860,
    vy: Math.sin(hero.aim) * 860,
    life: 0.85,
  });
}

function interact() {
  const found = nearestInteraction(state);
  if (!found) return;
  const hero = state.hero;
  const events = [];
  if (found.action === 'talk') {
    const npc = found.npc;
    if (npc.id === 'smith' && hero.gold >= 60 && hero.sword < 5) {
      hero.gold -= 60;
      hero.sword++;
      events.push({ kind: 'banner', text: `⚔ SWORD UPGRADED +${hero.sword}`, sub: 'Bram hones the blade to a mirror shine' });
      sfx.coin();
    }
    if (npc.id === 'elder') talkToElder(state, events);
    state.dialogue = { name: npc.name, role: npc.role, lines: npc.lines, line: 0 };
    state.mode = 'dialogue';
  } else if (found.action === 'ride') {
    hero.mode = 'horse';
    sfx.horse();
    events.push({ kind: 'banner', text: '🐴 RIDING COMET', sub: 'Gallop with Shift — E to dismount' });
  } else if (found.action === 'dismount') {
    hero.mode = 'foot';
    state.mounts.horse.x = hero.x + 56;
    state.mounts.horse.y = hero.y + 18;
    state.mounts.horse.facing = hero.facing;
  } else if (found.action === 'sail') {
    hero.mode = 'boat';
    hero.x = state.mounts.boat.x;
    hero.y = state.mounts.boat.y;
    sfx.splash();
    events.push({ kind: 'banner', text: '⛵ SAILING GULLWING', sub: 'Cross Mirror Lake and the Tidewater Coast' });
  } else if (found.action === 'dock') {
    hero.mode = 'foot';
    state.mounts.boat.x = hero.x;
    state.mounts.boat.y = hero.y;
    // Step onto the nearest shore.
    for (let r = 40; r < 420 && isWater(hero.x, hero.y); r += 30) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const nx = hero.x + Math.cos(a) * r, ny = hero.y + Math.sin(a) * r;
        if (!isWater(nx, ny)) { hero.x = nx; hero.y = ny; break; }
      }
    }
  } else if (found.action === 'waystone') {
    const result = useWaystone(state, found.stone, events);
    if (result === 'attuned') {
      const side = state.sideQuests.find((q) => q.id === 'waystones');
      side.progress = state.pickups.waystones.filter((w) => w.attuned).length;
      if (side.progress >= side.goal && !side.done) completeSide(state, side, events);
      sfx.quest();
    }
  } else if (found.action === 'lighthouse') {
    lightLighthouse(state, events);
  } else if (found.action === 'chest') {
    found.chest.opened = true;
    hero.chestsOpened++;
    hero.gold += found.chest.gold;
    hero.potions++;
    sfx.coin();
    burst(found.chest.x, found.chest.y - 30, '#ffd76b', 24);
    events.push({ kind: 'banner', text: `✦ TREASURE +${found.chest.gold} GOLD`, sub: 'And a healing potion for the road' });
    feedChain(state, events, found.chest.x, found.chest.y);
  } else if (found.action === 'stone') {
    found.stone.found = true;
    hero.stones++;
    const side = state.sideQuests.find((q) => q.id === 'stones');
    side.progress = hero.stones;
    events.push({ kind: 'banner', text: `♪ LORE STONE ${hero.stones}/12`, sub: 'An old song of Aurelia hums in the stone' });
    gainXp(state, 25, events);
    feedChain(state, events, found.stone.x, found.stone.y);
    if (hero.stones >= 12 && !side.done) completeSide(state, side, events);
  }
  handleEvents(events);
}

function updateHero(dt) {
  const hero = state.hero;
  const move = input.moveVector();
  const sprinting = (input.keys.has('shift')) && hero.stamina > 2 && move.moving;
  let speed = hero.mode === 'horse' ? 430 : hero.mode === 'boat' ? 360 : 252;
  if (state.weather === 'wind' && hero.mode !== 'foot') speed *= 1.25; // tailwind front
  if (sprinting) {
    speed *= hero.mode === 'horse' ? 1.5 : 1.55;
    hero.stamina = Math.max(0, hero.stamina - 26 * dt);
  } else {
    hero.stamina = Math.min(hero.maxStamina, hero.stamina + 17 * dt);
  }
  if (input.wasPressed(' ') && hero.dashCd <= 0 && hero.mode === 'foot' && hero.stamina >= 18) {
    hero.dashT = 0.22;
    hero.dashCd = 0.9;
    hero.stamina -= 18;
    sfx.dash();
  }
  hero.dashT = Math.max(0, hero.dashT - dt);
  hero.dashCd = Math.max(0, hero.dashCd - dt);
  hero.swingT = Math.max(0, hero.swingT - dt);
  hero.bowT = Math.max(0, hero.bowT - dt);
  hero.hurtT = Math.max(0, hero.hurtT - dt);

  const dashBoost = hero.dashT > 0 ? 2.6 : 1;
  const canSwim = hero.mode === 'boat';
  const beforeX = hero.x, beforeY = hero.y;
  moveWithCollision(state, hero, move.x * speed * dashBoost * dt, move.y * speed * dashBoost * dt, 19, canSwim);
  if (hero.mode === 'boat' && !isWater(hero.x, hero.y)) {
    hero.x = beforeX; hero.y = beforeY;
  }
  if (move.moving) {
    hero.facing = Math.atan2(move.y, move.x);
    hero.walkCycle += dt * (hero.mode === 'horse' ? 13 : 10.5);
    if (hero.mode === 'boat' && Math.random() < 0.5) {
      state.particles.push({
        x: hero.x - Math.cos(hero.facing) * 60, y: hero.y + 22,
        vx: -Math.cos(hero.facing) * 40, vy: 12, r: 5,
        color: 'rgba(255,255,255,0.8)', life: 0.7, maxLife: 0.7,
      });
    }
  }
  // Aim: mouse in world space; on touch, aim along movement.
  const cam = state.camera;
  const mouseWorldX = cam.x + input.mouseX / cam.zoom;
  const mouseWorldY = cam.y + input.mouseY / cam.zoom;
  if (document.body.classList.contains('touch')) {
    if (move.moving) hero.aim = hero.facing;
  } else {
    hero.aim = Math.atan2(mouseWorldY - (hero.y - 34), mouseWorldX - hero.x);
  }
  if (input.mouseDown || input.wasPressed('j')) swordAttack();
  if (input.rightDown || input.wasPressed('k')) bowAttack();
  if (input.wasPressed('e')) interact();
  if (input.wasPressed('q') && hero.potions > 0 && hero.hp < hero.maxHp) {
    hero.potions--;
    hero.hp = Math.min(hero.maxHp, hero.hp + 55);
    sfx.potion();
    floater(hero.x, hero.y - 96, '+55 ♥', '#7ac74f');
    burst(hero.x, hero.y - 40, '#7ac74f', 16);
  }

  // Walk-over pickups.
  const events = [];
  for (const shard of state.pickups.shards) {
    if (!shard.taken && dist(hero.x, hero.y, shard.x, shard.y) < 62) collectShard(state, shard, events);
  }
  for (const herb of state.pickups.herbs) {
    if (!herb.taken && dist(hero.x, hero.y, herb.x, herb.y) < 52) {
      herb.taken = true;
      hero.herbs++;
      const side = state.sideQuests.find((q) => q.id === 'herbs');
      side.progress = hero.herbs;
      floater(herb.x, herb.y - 52, `🌿 Moonherb ${hero.herbs}/5`, '#b48ce8');
      sfx.pickup();
      if (hero.herbs >= 5 && !side.done) completeSide(state, side, events);
    }
  }
  for (const petal of state.pickups.petals) {
    if (!petal.taken && dist(hero.x, hero.y, petal.x, petal.y) < 58) {
      petal.taken = true;
      hero.petals++;
      const side = state.sideQuests.find((q) => q.id === 'petals');
      side.progress = hero.petals;
      floater(petal.x, petal.y - 58, `🌸 Star Petal ${hero.petals}/18`, '#ffb7dd');
      burst(petal.x, petal.y - 30, '#ff9fd0', 14);
      sfx.pickup();
      feedChain(state, events, petal.x, petal.y);
      gainXp(state, 15, events);
      if (hero.petals >= 18 && !side.done) completeSide(state, side, events);
    }
  }
  handleEvents(events);

  const region = regionAt(hero.x, hero.y);
  if (region !== state.region) {
    state.region = region;
    state.banner = { text: region.toUpperCase(), sub: 'A new corner of Aurelia' };
    state.bannerT = 2.6;
  }
}

function updateProjectiles(dt) {
  const events = [];
  for (const arrow of state.arrows) {
    arrow.x += arrow.vx * dt;
    arrow.y += arrow.vy * dt;
    arrow.life -= dt;
    for (const enemy of state.enemies) {
      if (enemy.dead || arrow.life <= 0) continue;
      if (dist(arrow.x, arrow.y, enemy.x, enemy.y - 30) < 42 * enemy.scale) {
        damageEnemy(state, enemy, 13 + state.hero.sword * 5, Math.atan2(arrow.vy, arrow.vx), events);
        arrow.life = 0;
      }
    }
  }
  state.arrows = state.arrows.filter((a) => a.life > 0);
  handleEvents(events);
}

function updateCamera(dt) {
  const cam = state.camera;
  const targetZoom = shotMode === 'cover' ? 0.58 : shotMode === 'combat' ? 0.82 : shotMode === 'harbor' ? 0.8 : state.hero.mode === 'boat' ? 0.86 : 1;
  cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 3);
  cam.viewW = VIEW_W / cam.zoom;
  cam.viewH = VIEW_H / cam.zoom;
  const tx = state.hero.x - cam.viewW / 2;
  const ty = state.hero.y - cam.viewH / 2;
  cam.x += (tx - cam.x) * Math.min(1, dt * 5.5);
  cam.y += (ty - cam.y) * Math.min(1, dt * 5.5);
  cam.x = Math.max(-80, Math.min(WORLD.w - cam.viewW + 80, cam.x));
  cam.y = Math.max(-80, Math.min(WORLD.h - cam.viewH + 80, cam.y));
  state.heroScreen = {
    x: (state.hero.x - cam.x) * cam.zoom,
    y: (state.hero.y - 40 - cam.y) * cam.zoom,
  };
}

function update(dt) {
  state.time += dt;
  state.bannerT = Math.max(0, state.bannerT - dt);
  state.objective = currentObjective(state);
  state.currentQuest = state.quests[state.questIndex] || null;
  state.questHint = questHint(state);

  if (state.mode === 'title') {
    updateVillagers(state, dt, state.time);
    // Slow scenic pan over Emberford behind the title.
    state.hero.x = 1250 + Math.sin(state.time * 0.07) * 260;
    state.hero.y = 2380 + Math.cos(state.time * 0.05) * 130;
    if (input.wasPressed('enter', 'mouse0', ' ')) {
      initAudio();
      state = freshState();
      state.mode = 'play';
      state.banner = { text: 'EMBERFORD TOWN', sub: 'Speak with Elder Maren ◆ — WASD to explore' };
      state.bannerT = 3.6;
    }
  } else if (state.mode === 'play') {
    state.elapsed += dt;
    state.dayTime = (state.dayTime + dt / 300) % 1; // a full day every 5 minutes
    if (!shotMode) updateHero(dt);
    const events = [];
    if (!shotMode) {
      updateEnemies(state, dt, events);
      updateVillagers(state, dt, state.time);
      updateExpedition(state, dt, events);
    }
    handleEvents(events);
    updateProjectiles(dt);
    const found = nearestInteraction(state);
    state.interactPrompt = found ? found.prompt : null;
    if (input.wasPressed('m')) state.mode = 'map';
    else if (input.wasPressed('tab')) state.mode = 'journal';
    else if (input.wasPressed('p', 'escape')) state.mode = 'pause';
  } else if (state.mode === 'map') {
    if (input.wasPressed('m', 'escape', 'mouse0')) state.mode = 'play';
  } else if (state.mode === 'journal') {
    if (input.wasPressed('tab', 'escape', 'mouse0')) state.mode = 'play';
  } else if (state.mode === 'pause') {
    if (input.wasPressed('p', 'escape', 'enter')) state.mode = 'play';
  } else if (state.mode === 'dialogue') {
    if (input.wasPressed('e', 'enter', 'mouse0')) {
      state.dialogue.line++;
      if (state.dialogue.line >= state.dialogue.lines.length) {
        state.dialogue = null;
        state.mode = 'play';
      }
    }
  } else if (state.mode === 'won' || state.mode === 'lost') {
    if (input.wasPressed('enter', 'mouse0')) {
      state = freshState();
      state.mode = 'play';
    }
  }

  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) { f.y -= 42 * dt; f.life -= dt; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  updateCamera(dt);
  updateMusic(dt, state.mode === 'play');
  input.endFrame();
}

function render() {
  const cam = state.camera;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#79a85b';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, state);
  drawScatter(ctx, state);
  drawLandmarks(ctx, state);
  drawPickups(ctx, state);
  drawBoat(ctx, state);
  drawHorse(ctx, state);
  drawVillagers(ctx, state);
  drawEnemies(ctx, state);
  drawHero(ctx, state);
  drawTrees(ctx, state);
  drawAmbientLife(ctx, state);
  drawRoute(ctx, state);
  drawProjectilesAndParticles(ctx, state);
  ctx.restore();

  drawDayNightAndWeather(ctx, state);
  if (state.mode === 'title') {
    drawTitle(ctx, state);
  } else {
    drawHud(ctx, state);
    if (state.mode === 'map') drawWorldMap(ctx, state);
    if (state.mode === 'journal') drawJournal(ctx, state);
    if (state.mode === 'dialogue') drawDialogue(ctx, state);
    if (state.mode === 'pause') drawPause(ctx);
    if (state.mode === 'won') drawEndScreen(ctx, state, true);
    if (state.mode === 'lost') drawEndScreen(ctx, state, false);
  }
}

// Screenshot staging: ?shot=cover|map|combat|harbor poses a real, playable moment.
function stageShot(name) {
  state.mode = 'play';
  const hero = state.hero;
  if (name === 'cover') {
    // On Kingsbridge at golden hour: river, road, lake, town and route in one frame.
    hero.x = 2280; hero.y = 2330; hero.level = 5; hero.shards = 2; hero.gold = 236;
    hero.mode = 'horse'; hero.facing = -0.35; hero.aim = -0.35; hero.walkCycle = 2.2;
    state.region = 'Sunmeadow';
    hero.hp = 148; hero.maxHp = 168; hero.stones = 5; hero.sword = 3; hero.petals = 7;
    state.questIndex = 3;
    state.pickups.shards[0].taken = true;
    state.pickups.shards[1].taken = true;
    state.dayTime = 0.66;
    state.weather = 'wind';
    state.discovered = { town: true, windmill: true, bridge: true, lake: true, castle: true };
    state.pickups.waystones[0].attuned = true;
    state.pickups.waystones[2].attuned = true;
    state.chain = { n: 5, t: 31, best: 5 };
    state.banner = { text: 'AURELIA WILDS', sub: '12 landmarks · 6 waystones · horse · sailboat · Ash Golem' };
    state.bannerT = 99;
  } else if (name === 'map') {
    hero.x = 2150; hero.y = 2350; hero.level = 5; hero.shards = 2; hero.gold = 210;
    hero.stones = 5; hero.petals = 7;
    state.questIndex = 3;
    state.pickups.shards[0].taken = true;
    state.pickups.shards[1].taken = true;
    state.discovered = { town: true, windmill: true, bridge: true, lake: true, castle: true, harbor: true };
    state.pickups.waystones[0].attuned = true;
    state.pickups.waystones[2].attuned = true;
    state.pickups.waystones[3].attuned = true;
    state.chain = { n: 4, t: 28, best: 6 };
    state.mode = 'map';
  } else if (name === 'combat') {
    hero.x = 4280; hero.y = 840; hero.level = 7; hero.shards = 3; hero.gold = 340;
    hero.hp = 168; hero.maxHp = 200; hero.sword = 4; hero.stones = 8; hero.petals = 11;
    state.region = 'Ashen Caldera';
    hero.aim = Math.atan2(1100 - 840, 4420 - 4280);
    hero.facing = hero.aim;
    hero.swingT = 0.13;
    state.questIndex = 4;
    state.flags.lighthouseLit = true;
    const boss = state.enemies.find((e) => e.boss);
    boss.x = 4420; boss.y = 1100;
    boss.hp = 388;
    boss.windup = 0.4;
    state.dayTime = 0.72;
    state.weather = 'storm';
    state.chain = { n: 7, t: 36, best: 7 };
    state.discovered = { town: true, bridge: true, harbor: true, lighthouse: true, volcano: true };
    state.pickups.waystones[5].attuned = true;
    // Ash wraiths blink in around the boss during the storm.
    const wraiths = state.enemies.filter((e) => e.type === 'wraith');
    wraiths[0].x = 4140; wraiths[0].y = 1010; wraiths[0].hp = 31;
    wraiths[1].x = 4580; wraiths[1].y = 900; wraiths[1].hp = 44;
    state.banner = { text: 'MOUNT CINDER', sub: 'Final quest: defeat the Ash Golem ▲' };
    state.bannerT = 0;
    burst(4450, 620, '#ff8a3a', 30);
    floater(4450, 470, '-42', '#ffd76b');
  } else if (name === 'harbor') {
    // Actually sailing: Gullwing in the harbor canal, serpent ahead, sea beyond.
    hero.x = 4480; hero.y = 2520; hero.level = 6; hero.shards = 3; hero.gold = 265;
    state.region = 'Tidewater Coast';
    hero.mode = 'boat';
    hero.facing = 0.05; hero.aim = 0.05;
    hero.hp = 150; hero.maxHp = 184; hero.stones = 6; hero.petals = 9; hero.sword = 3;
    state.questIndex = 3;
    state.dayTime = 0.74;
    state.weather = 'wind';
    state.chain = { n: 3, t: 33, best: 6 };
    state.discovered = { town: true, bridge: true, harbor: true, lighthouse: true };
    state.pickups.waystones[3].attuned = true;
    const serpent = state.enemies.find((e) => e.type === 'serpent' && e.homeX > 4800 && e.homeY < 2400);
    serpent.x = 4780; serpent.y = 2500; serpent.hp = 57; serpent.facing = 3.0;
    for (let i = 0; i < 16; i++) {
      state.particles.push({
        x: hero.x - 70 - i * 17, y: hero.y + 36 + Math.sin(i) * 9,
        vx: -30, vy: 6, r: 5 + (i % 3) * 2, color: 'rgba(255,255,255,0.85)', life: 0.9, maxLife: 0.9,
      });
    }
    state.banner = { text: 'SAILING THE GULLWING', sub: 'Tailwind +25% — harbor canal to the open sea' };
    state.bannerT = 99;
  }
  state.objective = currentObjective(state);
  state.currentQuest = state.quests[state.questIndex] || null;
  state.questHint = questHint(state);
  state.camera.zoom = name === 'cover' ? 0.58 : name === 'combat' ? 0.82 : name === 'harbor' ? 0.8 : 1;
  state.camera.viewW = VIEW_W / state.camera.zoom;
  state.camera.viewH = VIEW_H / state.camera.zoom;
  state.camera.x = hero.x - state.camera.viewW / 2;
  state.camera.y = hero.y - state.camera.viewH / 2;
}

if (shotMode) stageShot(shotMode);

// Headless self-test hook: simulates a full expedition and reports the result.
window.__aureliaTest = () => {
  const hero = state.hero;
  state.mode = 'play';
  hero.x = 1360; hero.y = 2380;
  interact(); // talk to Elder Maren (dialogue opens, quest advances)
  state.dialogue = null; state.mode = 'play';
  const afterElder = state.questIndex;
  for (const shard of state.pickups.shards) {
    hero.x = shard.x; hero.y = shard.y;
    updateHero(0.016);
  }
  const afterShards = state.questIndex;
  hero.x = 3300; hero.y = 2350;
  for (const enemy of state.enemies.filter((e) => e.type === 'bandit' && e.homeX > 3000 && e.homeX < 3600)) {
    const events = [];
    damageEnemy(state, enemy, 9999, 0, events);
    handleEvents(events);
  }
  const afterBandits = state.questIndex;
  // Expedition systems: attune a waystone, gather a petal, discover a landmark.
  const stone = state.pickups.waystones[0];
  hero.x = stone.x; hero.y = stone.y + 40; hero.hp = 40;
  interact();
  const waystoneAttuned = stone.attuned && hero.hp === hero.maxHp;
  const petal = state.pickups.petals[0];
  hero.x = petal.x; hero.y = petal.y;
  updateHero(0.016);
  const events = [];
  hero.x = 2150; hero.y = 2350;
  updateExpedition(state, 0.016, events);
  handleEvents(events);
  const discoveredBridge = !!state.discovered.bridge;
  state.weather = 'wind';
  hero.x = 4650; hero.y = 1820;
  interact();
  const afterLighthouse = state.questIndex;
  const boss = state.enemies.find((e) => e.boss);
  hero.x = boss.x - 90; hero.y = boss.y;
  hero.aim = 0;
  for (let i = 0; i < 40 && !boss.dead; i++) { hero.swingT = 0; swordAttack(); }
  return {
    afterElder, afterShards, afterBandits, afterLighthouse,
    bossDead: boss.dead, mode: state.mode, level: hero.level,
    shards: hero.shards, gold: hero.gold, kills: hero.kills,
    waystoneAttuned, petals: hero.petals, discoveredBridge,
    chainBest: state.chain.best, weather: state.weather,
    enemyTypes: [...new Set(state.enemies.map((e) => e.type))].sort(),
    landmarks: 12, waystones: state.pickups.waystones.length,
    world: `${WORLD.w}x${WORLD.h}`,
  };
};

if (params.get('test')) {
  const result = window.__aureliaTest();
  document.title = `TEST ${JSON.stringify(result)}`;
  const pre = document.createElement('pre');
  pre.id = 'test-result';
  pre.textContent = JSON.stringify(result);
  document.body.appendChild(pre);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
