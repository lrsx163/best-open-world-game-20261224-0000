// Expedition systems: discovery chain, waystone fast travel and weather fronts.
// Rewards choosing a route and noticing what the world offers, visibly in the HUD.

import { LANDMARKS } from './world-data.js';
import { dist } from './world-gen.js';

export const WEATHER_FRONTS = ['clear', 'wind', 'rain', 'storm'];

export function createExpeditionState() {
  return {
    discovered: {},            // landmark id -> true once visited up close
    chain: { n: 0, t: 0, best: 0 }, // discovery chain: finds in quick succession
    weather: 'clear',
    weatherT: 50,
  };
}

export function weatherLabel(state) {
  if (state.weather === 'wind') return '🍃 Tailwind +25% ride/sail';
  if (state.weather === 'rain') return '🌧 Rain front';
  if (state.weather === 'storm') return '⛈ Storm — wraiths stir!';
  return state.dayTime > 0.78 || state.dayTime < 0.24 ? '☾ Night' : '☀ Clear';
}

export function discoveryCount(state) {
  const hero = state.hero;
  return Object.keys(state.discovered).length
    + state.pickups.waystones.filter((w) => w.attuned).length
    + hero.petals + hero.stones + hero.chestsOpened;
}

export const DISCOVERY_TOTAL = 12 + 6 + 18 + 12 + 6; // landmarks+waystones+petals+stones+chests

export function discoveryPercent(state) {
  return Math.round(discoveryCount(state) / DISCOVERY_TOTAL * 100);
}

// Every find feeds the chain; a longer chain pays more gold and XP.
export function registerDiscovery(state, label, events) {
  const chain = state.chain;
  chain.n = chain.t > 0 ? chain.n + 1 : 1;
  chain.t = 45;
  chain.best = Math.max(chain.best, chain.n);
  const bonus = chain.n * 5;
  state.hero.gold += bonus;
  events.push({
    kind: 'float', x: state.hero.x, y: state.hero.y - 118,
    text: `✦ CHAIN x${chain.n}  +${bonus} gold`, color: '#ffd76b',
  });
  events.push({ kind: 'banner', text: `✦ DISCOVERED: ${label}`, sub: `Discovery ${discoveryPercent(state)}% · chain x${chain.n} — keep finding!` });
  events.push({ kind: 'quest' });
}

// Kills and pickups feed the chain timer without a banner each time.
export function feedChain(state, events, x, y) {
  const chain = state.chain;
  chain.n = chain.t > 0 ? chain.n + 1 : 1;
  chain.t = 45;
  chain.best = Math.max(chain.best, chain.n);
  if (chain.n >= 3) {
    events.push({ kind: 'float', x, y: y - 96, text: `✦ CHAIN x${chain.n}`, color: '#ffd76b' });
  }
}

export function updateExpedition(state, dt, events) {
  if (state.chain.t > 0) {
    state.chain.t -= dt;
    if (state.chain.t <= 0) state.chain.n = 0;
  }
  // Landmarks are discovered by riding up to them, not by reading the map.
  for (const lm of LANDMARKS) {
    if (!state.discovered[lm.id] && dist(state.hero.x, state.hero.y, lm.x, lm.y) < 270) {
      state.discovered[lm.id] = true;
      registerDiscovery(state, lm.name, events);
    }
  }
  // Weather fronts roll across Aurelia and change how travel feels.
  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    const roll = Math.random();
    state.weather = roll < 0.42 ? 'clear' : roll < 0.68 ? 'wind' : roll < 0.88 ? 'rain' : 'storm';
    state.weatherT = 42 + Math.random() * 46;
    events.push({
      kind: 'float', x: state.hero.x, y: state.hero.y - 132,
      text: weatherLabel(state), color: '#9fe8ff',
    });
  }
}

// Attune a waystone once (full heal), then E at any attuned stone fast-travels
// to the next attuned stone on the ring.
export function useWaystone(state, stone, events) {
  const hero = state.hero;
  if (!stone.attuned) {
    stone.attuned = true;
    hero.hp = hero.maxHp;
    hero.stamina = hero.maxStamina;
    events.push({ kind: 'burst', x: stone.x, y: stone.y - 60, color: '#7ae8e0', n: 34 });
    registerDiscovery(state, `${stone.name} Waystone`, events);
    return 'attuned';
  }
  const attuned = state.pickups.waystones.filter((w) => w.attuned && w !== stone);
  if (!attuned.length) {
    events.push({ kind: 'banner', text: '◆ WAYSTONE', sub: 'Attune another waystone to fast-travel between them' });
    return 'alone';
  }
  const dest = attuned[0];
  hero.x = dest.x + 70;
  hero.y = dest.y + 40;
  hero.mode = 'foot';
  state.camera.x = hero.x - state.camera.viewW / 2;
  state.camera.y = hero.y - state.camera.viewH / 2;
  events.push({ kind: 'burst', x: hero.x, y: hero.y - 50, color: '#7ae8e0', n: 30 });
  events.push({ kind: 'banner', text: `◆ FAST TRAVEL: ${dest.name}`, sub: 'The waystones hum across Aurelia' });
  events.push({ kind: 'quest' });
  return 'travelled';
}

export function objectiveDistance(state) {
  if (!state.objective) return null;
  return Math.round(dist(state.hero.x, state.hero.y, state.objective.x, state.objective.y) / 10);
}

export function objectiveBearing(state) {
  if (!state.objective) return null;
  const names = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const a = Math.atan2(state.objective.y - state.hero.y, state.objective.x - state.hero.x);
  return names[Math.round(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8];
}
