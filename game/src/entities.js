// Living things of Aurelia: the hero, horse, sailboat, villagers and monsters.
// Enemy AI patrols, chases, telegraphs and strikes; the Ash Golem has boss phases.

import { NPCS, ENEMY_TYPES, ENEMY_SPAWNS, SHARDS, CHESTS, LORE_STONES, HERBS, WAYSTONES, STAR_PETALS } from './world-data.js';
import { dist, moveWithCollision } from './world-gen.js';
import { feedChain } from './expedition.js';

export function createHero() {
  return {
    x: 1250, y: 2620, vx: 0, vy: 0, radius: 20,
    hp: 120, maxHp: 120, stamina: 100, maxStamina: 100,
    level: 1, xp: 0, xpNext: 100, gold: 35, potions: 3,
    sword: 1, facing: -Math.PI / 2, aim: -Math.PI / 2,
    swingT: 0, bowT: 0, dashT: 0, dashCd: 0, hurtT: 0, walkCycle: 0,
    mode: 'foot', // foot | horse | boat
    shards: 0, kills: 0, herbs: 0, stones: 0, chestsOpened: 0, petals: 0,
  };
}

export function createMounts() {
  return {
    horse: { x: 1590, y: 2450, name: 'Comet', facing: 0.6, walkCycle: 0 },
    boat: { x: 4280, y: 2520, name: 'Gullwing', facing: 0.1, bob: 0 }, // moored in the harbor canal
  };
}

export function createVillagers() {
  return NPCS.map((n, i) => ({ ...n, homeX: n.x, homeY: n.y, phase: i * 1.7, facing: 1.4 }));
}

export function createEnemies() {
  return ENEMY_SPAWNS.map(([type, x, y], i) => {
    const base = ENEMY_TYPES[type];
    return {
      id: i, type, name: base.name, x, y, homeX: x, homeY: y,
      hp: base.hp, maxHp: base.hp, dmg: base.dmg, speed: base.speed,
      xp: base.xp, gold: base.gold, range: base.range, color: base.color, scale: base.scale,
      state: 'patrol', phase: i * 2.3, facing: 0, attackT: 0, windup: 0, hurtT: 0, dead: false, boss: type === 'golem',
    };
  });
}

export function createPickups() {
  return {
    shards: SHARDS.map((s) => ({ ...s, taken: false })),
    chests: CHESTS.map(([x, y], i) => ({ id: i, x, y, opened: false, gold: 45 + i * 15 })),
    stones: LORE_STONES.map(([x, y], i) => ({ id: i, x, y, found: false })),
    herbs: HERBS.map(([x, y], i) => ({ id: i, x, y, taken: false })),
    waystones: WAYSTONES.map((w) => ({ ...w, attuned: false })),
    petals: STAR_PETALS.map(([x, y], i) => ({ id: i, x, y, taken: false })),
  };
}

export function gainXp(state, amount, events) {
  const hero = state.hero;
  hero.xp += amount;
  events.push({ kind: 'float', x: hero.x, y: hero.y - 54, text: `+${amount} XP`, color: '#b48ce8' });
  while (hero.xp >= hero.xpNext) {
    hero.xp -= hero.xpNext;
    hero.level++;
    hero.xpNext = Math.floor(hero.xpNext * 1.45);
    hero.maxHp += 16;
    hero.hp = hero.maxHp;
    hero.maxStamina += 8;
    events.push({ kind: 'levelup' });
    events.push({ kind: 'banner', text: `LEVEL ${hero.level}!`, sub: 'Max health and stamina increased' });
  }
}

export function updateVillagers(state, dt, time) {
  for (const npc of state.villagers) {
    npc.x = npc.homeX + Math.sin(time * 0.24 + npc.phase) * 34;
    npc.y = npc.homeY + Math.cos(time * 0.19 + npc.phase) * 20;
    npc.facing = Math.cos(time * 0.24 + npc.phase) > 0 ? 0.4 : Math.PI - 0.4;
  }
}

export function updateEnemies(state, dt, events) {
  const hero = state.hero;
  for (const e of state.enemies) {
    if (e.dead) continue;
    e.hurtT = Math.max(0, e.hurtT - dt);
    e.attackT = Math.max(0, e.attackT - dt);
    const d = dist(e.x, e.y, hero.x, hero.y);
    const aggroRange = e.boss ? 560 : 330;

    if (e.windup > 0) {
      e.windup -= dt;
      if (e.windup <= 0 && d < e.range + 34) {
        events.push({ kind: 'enemyHit', enemy: e, dmg: e.dmg });
      }
      continue;
    }

    if (d < aggroRange && state.mode === 'play') {
      e.state = 'chase';
      e.facing = Math.atan2(hero.y - e.y, hero.x - e.x);
      // Ash wraiths blink behind the hero; storms make them blink twice as often.
      if (e.type === 'wraith' && d > 150 && d < 420) {
        e.blinkT = (e.blinkT || 0) - dt;
        if (e.blinkT <= 0) {
          e.blinkT = state.weather === 'storm' ? 1.6 : 3.2;
          events.push({ kind: 'burst', x: e.x, y: e.y - 40, color: '#8a6fd8', n: 16 });
          e.x = hero.x - Math.cos(hero.facing) * 110;
          e.y = hero.y - Math.sin(hero.facing) * 110;
          events.push({ kind: 'burst', x: e.x, y: e.y - 40, color: '#c9b3ff', n: 16 });
          continue;
        }
      }
      if (d > e.range) {
        let speed = e.speed * (e.boss && e.hp < e.maxHp * 0.35 ? 1.45 : 1);
        if (e.type === 'brute' && d < 340) speed *= 1.85; // thorn brute charge
        moveWithCollision(state, e, Math.cos(e.facing) * speed * dt, Math.sin(e.facing) * speed * dt, 18 * e.scale, e.type === 'serpent');
      } else if (e.attackT <= 0) {
        e.windup = e.boss ? 0.55 : 0.38;
        e.attackT = e.boss ? 1.5 : 1.15;
        if (e.boss) events.push({ kind: 'bossSlam', x: e.x, y: e.y });
      }
    } else {
      e.state = 'patrol';
      const px = e.homeX + Math.sin(state.time * 0.31 + e.phase) * 90;
      const py = e.homeY + Math.cos(state.time * 0.23 + e.phase) * 64;
      const pd = dist(e.x, e.y, px, py);
      if (pd > 8) {
        e.facing = Math.atan2(py - e.y, px - e.x);
        moveWithCollision(state, e, Math.cos(e.facing) * e.speed * 0.32 * dt, Math.sin(e.facing) * e.speed * 0.32 * dt, 18 * e.scale, e.type === 'serpent');
      }
    }
    // Gentle separation so packs do not stack into one sprite.
    for (const other of state.enemies) {
      if (other === e || other.dead) continue;
      const dd = dist(e.x, e.y, other.x, other.y);
      if (dd > 0 && dd < 44) {
        e.x += (e.x - other.x) / dd * 26 * dt;
        e.y += (e.y - other.y) / dd * 26 * dt;
      }
    }
  }
}

export function damageEnemy(state, enemy, dmg, angle, events) {
  if (enemy.dead) return;
  enemy.hp -= dmg;
  enemy.hurtT = 0.18;
  enemy.state = 'chase';
  const knock = enemy.boss ? 4 : 26;
  enemy.x += Math.cos(angle) * knock;
  enemy.y += Math.sin(angle) * knock;
  events.push({ kind: 'float', x: enemy.x, y: enemy.y - 44 * enemy.scale, text: `-${dmg}`, color: '#ffd76b' });
  events.push({ kind: 'hit' });
  if (enemy.hp <= 0) {
    enemy.dead = true;
    state.hero.kills++;
    state.hero.gold += enemy.gold;
    events.push({ kind: 'float', x: enemy.x, y: enemy.y - 70, text: `+${enemy.gold} gold`, color: '#f2d16b' });
    events.push({ kind: 'burst', x: enemy.x, y: enemy.y, color: enemy.color, n: enemy.boss ? 60 : 18 });
    gainXp(state, enemy.xp, events);
    if (state.chain) feedChain(state, events, enemy.x, enemy.y);
    if (enemy.boss) events.push({ kind: 'bossDown' });
    if (enemy.type === 'wolf') events.push({ kind: 'wolfDown' });
    if (enemy.type === 'bandit') events.push({ kind: 'banditDown' });
  }
}
