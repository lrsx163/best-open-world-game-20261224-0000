// Deterministic world generation: terrain scatter, collision solids and geography helpers.
// The same seed grows the same Aurelia every run, so the map always matches the world.

import { WORLD, LANDMARKS, ROADS, RIVER, TOWN_HOUSES } from './world-data.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }

export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return dist(px, py, ax + dx * t, ay + dy * t);
}

export function distToPath(px, py, path) {
  let best = Infinity;
  for (let i = 0; i + 1 < path.length; i++) {
    best = Math.min(best, distToSegment(px, py, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]));
  }
  return best;
}

export function onRoad(x, y) {
  return ROADS.some((road) => distToPath(x, y, road) < 46);
}

export function inRiver(x, y) {
  return distToPath(x, y, RIVER) < 74 && dist(x, y, 2150, 2350) > 130;
}

export function inLake(x, y) {
  return ((x - 2850) / 430) ** 2 + ((y - 2050) / 300) ** 2 < 1;
}

export function inSea(x, y) {
  return x > 4780 || (x > 4550 && y > 2650) || y > 3620;
}

// The harbor canal: a dredged channel from Tidewater Harbor east to the sea,
// so the Gullwing can actually sail out (and reef serpents can sail in).
export function inHarborCanal(x, y) {
  return x > 3980 && Math.abs(y - 2520) < 92;
}

export function isWater(x, y) {
  return inRiver(x, y) || inLake(x, y) || inSea(x, y) || inHarborCanal(x, y) ||
    dist(x, y, 3500, 3150) < 120;
}

export function regionAt(x, y) {
  if (y < 1400 && x > 3600) return 'Ashen Caldera';
  if (y < 1400 && x > 1900) return 'Frostpeak Range';
  if (y < 1700 && x <= 2100) return 'Whisperwood';
  if (x > 3300 && y < 2750) return 'Tidewater Coast';
  if (y > 2300 && x > 2300) return 'Golden Dunes';
  if (x > 3300) return 'Tidewater Coast';
  return 'Sunmeadow';
}

function clearOfLandmarks(x, y, pad) {
  return LANDMARKS.every((l) => dist(x, y, l.x, l.y) > pad) && !onRoad(x, y) && !isWater(x, y);
}

export function generateWorld(seed = 20261224) {
  const rng = makeRng(seed);
  const trees = [], pines = [], palms = [], rocks = [], flowers = [], grass = [], cacti = [], crystals = [], snowmen = [];

  for (let i = 0; i < 900; i++) {
    const x = 60 + rng() * (WORLD.w - 120), y = 60 + rng() * (WORLD.h - 120);
    if (!clearOfLandmarks(x, y, 300)) continue;
    const region = regionAt(x, y);
    if (region === 'Whisperwood' || region === 'Sunmeadow' || region === 'Tidewater Coast') {
      if (rng() < 0.82) trees.push({ x, y, s: 0.8 + rng() * 0.7, hue: rng() });
    } else if (region === 'Frostpeak Range') {
      if (rng() < 0.7) pines.push({ x, y, s: 0.8 + rng() * 0.8 });
      else if (rng() < 0.3) crystals.push({ x, y, s: 0.7 + rng() * 0.9 });
    } else if (region === 'Golden Dunes') {
      if (rng() < 0.34) cacti.push({ x, y, s: 0.8 + rng() * 0.7 });
      if (dist(x, y, 3500, 3150) < 330) palms.push({ x, y, s: 0.9 + rng() * 0.5 });
    } else if (region === 'Ashen Caldera') {
      if (rng() < 0.6) rocks.push({ x, y, s: 0.9 + rng() * 1.5, dark: true });
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = 80 + rng() * (WORLD.w - 160), y = 80 + rng() * (WORLD.h - 160);
    if (clearOfLandmarks(x, y, 110)) rocks.push({ x, y, s: 0.5 + rng() * 1.1, dark: false });
  }
  for (let i = 0; i < 1500; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (isWater(x, y)) continue;
    const region = regionAt(x, y);
    if (region === 'Sunmeadow' || region === 'Whisperwood') {
      grass.push({ x, y, s: 0.7 + rng() });
      if (rng() < 0.24) flowers.push({ x, y, c: ['#f2d16b', '#e88bb0', '#ffffff', '#b48ce8'][Math.floor(rng() * 4)] });
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = 2100 + rng() * 1500, y = 140 + rng() * 1050;
    if (clearOfLandmarks(x, y, 130)) snowmen.push({ x, y });
  }
  // Hand-placed groves so screenshot viewpoints always read as a dense living world.
  const grove = (cx, cy, n, list) => {
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = 130 + rng() * 330;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.72;
      if (!isWater(x, y) && !onRoad(x, y) && clearOfLandmarks(x, y, 330)) list.push({ x, y, s: 0.9 + rng() * 0.6, hue: rng() });
    }
  };
  grove(1250, 2350, 46, trees);
  grove(950, 760, 60, trees);
  grove(4050, 2350, 30, trees);
  grove(2750, 560, 34, pines);

  const solids = [];
  for (const house of TOWN_HOUSES) solids.push({ x: house.x, y: house.y, w: house.w, h: house.h });
  solids.push({ x: 2320, y: 960, w: 260, h: 190 });   // castle keep
  solids.push({ x: 4620, y: 1580, w: 70, h: 180 });   // lighthouse tower
  solids.push({ x: 680, y: 1780, w: 90, h: 150 });    // windmill
  for (const t of trees) if (t.s > 1.15) solids.push({ x: t.x - 12, y: t.y - 8, w: 24, h: 20 });
  for (const r of rocks) if (r.s > 1.25) solids.push({ x: r.x - 20, y: r.y - 14, w: 40, h: 30 });

  return { trees, pines, palms, rocks, flowers, grass, cacti, crystals, snowmen, solids };
}

export function collides(solids, x, y, radius) {
  for (const s of solids) {
    if (x + radius > s.x && x - radius < s.x + s.w && y + radius > s.y && y - radius < s.y + s.h) return true;
  }
  return false;
}

export function moveWithCollision(state, actor, dx, dy, radius, canSwim) {
  const nx = Math.max(30, Math.min(WORLD.w - 30, actor.x + dx));
  const ny = Math.max(30, Math.min(WORLD.h - 30, actor.y + dy));
  const blocked = (x, y) => collides(state.world.solids, x, y, radius) || (!canSwim && isWater(x, y));
  if (!blocked(nx, actor.y)) actor.x = nx;
  if (!blocked(actor.x, ny)) actor.y = ny;
}
