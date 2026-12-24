// Quest logic: the five-step main story from Emberford to Mount Cinder,
// plus side quests, interaction prompts and objective routing for the map.

import { QUESTS, SIDE_QUESTS } from './world-data.js';
import { dist } from './world-gen.js';

export function createQuestState() {
  return {
    quests: QUESTS.map((q) => ({ ...q })),
    sideQuests: SIDE_QUESTS.map((q) => ({ ...q, progress: 0, done: false })),
    questIndex: 0,
    flags: { lighthouseLit: false, banditsCleared: 0, wolvesCleared: 0 },
  };
}

export function currentObjective(state) {
  const quest = state.quests[state.questIndex];
  if (!quest) return null;
  if (quest.id === 'shards') {
    const next = state.pickups.shards.find((s) => !s.taken);
    if (next) return { x: next.x, y: next.y, label: next.where };
  }
  return { x: quest.x, y: quest.y, label: quest.title };
}

export function questHint(state) {
  const quest = state.quests[state.questIndex];
  if (!quest) return 'Free-roam Aurelia: lore stones, chests and side quests remain.';
  if (quest.id === 'shards') {
    const next = state.pickups.shards.find((s) => !s.taken);
    return `Sun Shards ${state.hero.shards}/3 — next: ${next ? next.where : 'done'} (follow ◆)`;
  }
  if (quest.id === 'bandits') return `Bandits defeated ${state.flags.banditsCleared}/4 at the camp ◆`;
  if (quest.id === 'golem') {
    const boss = state.enemies.find((e) => e.boss);
    return boss && !boss.dead ? `Ash Golem HP ${Math.max(0, Math.ceil(boss.hp))} — dodge the red slam ring!` : quest.text;
  }
  return quest.text;
}

function advance(state, events, banner, sub) {
  state.questIndex++;
  events.push({ kind: 'quest' });
  events.push({ kind: 'banner', text: banner, sub });
  const hero = state.hero;
  hero.gold += 40;
  events.push({ kind: 'float', x: hero.x, y: hero.y - 80, text: '+40 gold', color: '#f2d16b' });
}

export function onQuestEvent(state, event, events) {
  const quest = state.quests[state.questIndex];
  if (event.kind === 'banditDown') {
    state.flags.banditsCleared++;
    if (quest && quest.id === 'bandits' && state.flags.banditsCleared >= 4) {
      advance(state, events, 'ROAD CLEAR!', 'Next: relight Starfall Lighthouse ◆');
    }
  }
  if (event.kind === 'wolfDown') {
    state.flags.wolvesCleared++;
    const side = state.sideQuests.find((q) => q.id === 'wolves');
    if (side && !side.done) {
      side.progress = state.flags.wolvesCleared;
      if (side.progress >= side.goal) completeSide(state, side, events);
    }
  }
  if (event.kind === 'bossDown') {
    if (quest && quest.id === 'golem') state.questIndex++;
    events.push({ kind: 'victory' });
  }
}

export function completeSide(state, side, events) {
  side.done = true;
  state.hero.gold += side.reward;
  events.push({ kind: 'quest' });
  events.push({ kind: 'banner', text: 'SIDE QUEST DONE!', sub: `${side.title}  +${side.reward} gold` });
}

export function talkToElder(state, events) {
  const quest = state.quests[state.questIndex];
  if (quest && quest.id === 'elder') {
    advance(state, events, 'QUEST: THREE SUN SHARDS', 'Follow the golden ◆ route across Aurelia');
    return true;
  }
  return false;
}

export function collectShard(state, shard, events) {
  shard.taken = true;
  state.hero.shards++;
  events.push({ kind: 'pickup' });
  events.push({ kind: 'burst', x: shard.x, y: shard.y - 40, color: '#ffd76b', n: 26 });
  events.push({ kind: 'banner', text: `☀ SUN SHARD ${state.hero.shards}/3`, sub: shard.where });
  const quest = state.quests[state.questIndex];
  if (quest && quest.id === 'shards' && state.hero.shards >= 3) {
    advance(state, events, 'ALL SHARDS FOUND!', 'Bandits block the harbor road ◆');
  }
}

export function lightLighthouse(state, events) {
  const quest = state.quests[state.questIndex];
  if (!quest || quest.id !== 'lighthouse') return false;
  if (state.hero.shards < 3) {
    events.push({ kind: 'banner', text: 'THE LAMP NEEDS 3 SHARDS', sub: `You carry ${state.hero.shards}/3` });
    return false;
  }
  state.flags.lighthouseLit = true;
  advance(state, events, '☀ STARFALL RELIT!', 'Final quest: defeat the Ash Golem on Mount Cinder ▲');
  events.push({ kind: 'burst', x: 4650, y: 1520, color: '#ffe98a', n: 70 });
  return true;
}

export function nearestInteraction(state) {
  const hero = state.hero;
  const near = (x, y, r) => dist(hero.x, hero.y, x, y) < r;
  if (hero.mode === 'horse') return { action: 'dismount', prompt: '[E] Dismount Comet' };
  if (hero.mode === 'boat') {
    return near(4280, 2520, 320)
      ? { action: 'dock', prompt: '[E] Dock the Gullwing' }
      : { action: 'dock', prompt: '[E] Step ashore' };
  }
  for (const stone of state.pickups.waystones) {
    if (near(stone.x, stone.y, 104)) {
      return {
        action: 'waystone', stone,
        prompt: stone.attuned
          ? `[E] ◆ Fast travel from ${stone.name}`
          : `[E] ◆ Attune ${stone.name} Waystone (heal)`,
      };
    }
  }
  for (const npc of state.villagers) {
    if (near(npc.x, npc.y, 92)) return { action: 'talk', npc, prompt: `[E] Talk to ${npc.name}` };
  }
  if (near(state.mounts.horse.x, state.mounts.horse.y, 105)) {
    return { action: 'ride', prompt: '[E] Ride Comet the horse 🐴' };
  }
  if (near(state.mounts.boat.x, state.mounts.boat.y, 150)) {
    return { action: 'sail', prompt: '[E] Sail the Gullwing ⛵' };
  }
  if (near(4650, 1750, 190)) return { action: 'lighthouse', prompt: '[E] Light Starfall Lighthouse ☀' };
  for (const chest of state.pickups.chests) {
    if (!chest.opened && near(chest.x, chest.y, 84)) return { action: 'chest', chest, prompt: '[E] Open treasure chest ✦' };
  }
  for (const stone of state.pickups.stones) {
    if (!stone.found && near(stone.x, stone.y, 84)) return { action: 'stone', stone, prompt: '[E] Listen to the lore stone ♪' };
  }
  return null;
}
