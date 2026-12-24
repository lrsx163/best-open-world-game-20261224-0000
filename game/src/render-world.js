// Rendering the continent: biomes, river, roads, town and every landmark.
// Drawn back-to-front with a camera transform; only the visible slice is painted.

import { WORLD, REGIONS, LANDMARKS, ROADS, RIVER, TOWN_HOUSES } from './world-data.js';
import { dist } from './world-gen.js';

export function visible(state, x, y, pad = 220) {
  const cam = state.camera;
  return x > cam.x - pad && x < cam.x + cam.viewW + pad && y > cam.y - pad && y < cam.y + cam.viewH + pad;
}

function pathStroke(ctx, points, width, color, dash = null) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i + 1 < points.length; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2;
    const my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawTerrain(ctx, state) {
  const cam = state.camera;
  ctx.fillStyle = '#79a85b';
  ctx.fillRect(cam.x - 60, cam.y - 60, cam.viewW + 120, cam.viewH + 120);
  for (const region of REGIONS) {
    ctx.fillStyle = region.ground;
    ctx.fillRect(region.x, region.y, region.w, region.h);
    ctx.fillStyle = region.tint;
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 7; i++) {
      const bx = region.x + ((i * 613) % Math.max(1, region.w - 300)) + 150;
      const by = region.y + ((i * 389) % Math.max(1, region.h - 240)) + 120;
      ctx.beginPath();
      ctx.ellipse(bx, by, 340, 170, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Sea and lake and oasis water.
  const waterGrad = ctx.createLinearGradient(4400, 0, WORLD.w, WORLD.h);
  waterGrad.addColorStop(0, '#3d7ea6');
  waterGrad.addColorStop(1, '#265d84');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(4780, 0, WORLD.w - 4780, WORLD.h);
  ctx.beginPath();
  ctx.ellipse(4720, 3200, 420, 620, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(0, 3620, WORLD.w, WORLD.h - 3620);
  ctx.beginPath();
  ctx.ellipse(2850, 2050, 430, 300, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4a90b8';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2850, 2030, 380, 255, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5fa8cc';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(3500, 3150, 120, 0, Math.PI * 2);
  ctx.fillStyle = '#4a90b8';
  ctx.fill();

  // Animated sparkle on water.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) {
    const x = 2500 + ((i * 271 + Math.sin(state.time + i) * 30) % 2600);
    const y = 300 + ((i * 419) % 3200);
    if (visible(state, x, y, 40)) ctx.fillRect(x, y, 22, 3);
  }

  // River, then roads over the land.
  pathStroke(ctx, RIVER, 150, '#4a90b8');
  pathStroke(ctx, RIVER, 104, '#5fa8cc');
  for (const road of ROADS) {
    pathStroke(ctx, road, 58, '#b89a68');
    pathStroke(ctx, road, 44, '#cdb07c');
    pathStroke(ctx, road, 4, 'rgba(120,90,50,0.55)', [26, 30]);
  }

  // Wheat fields by the windmill.
  ctx.fillStyle = '#e3c46a';
  ctx.fillRect(430, 1980, 430, 260);
  ctx.strokeStyle = 'rgba(160,120,40,0.6)';
  ctx.lineWidth = 3;
  for (let x = 450; x < 850; x += 34) {
    ctx.beginPath(); ctx.moveTo(x, 1990); ctx.lineTo(x + 14, 2230); ctx.stroke();
  }
  // Town plaza.
  ctx.fillStyle = '#c9b48a';
  ctx.beginPath();
  ctx.ellipse(1250, 2350, 430, 330, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,50,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(1250, 2350, 300, 225, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawScatter(ctx, state) {
  const w = state.world;
  ctx.fillStyle = 'rgba(60,110,50,0.65)';
  for (const g of w.grass) {
    if (!visible(state, g.x, g.y, 30)) continue;
    ctx.fillRect(g.x, g.y, 3, 10 * g.s);
    ctx.fillRect(g.x + 6, g.y + 2, 3, 8 * g.s);
  }
  for (const f of w.flowers) {
    if (!visible(state, f.x, f.y, 30)) continue;
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(f.x, f.y, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of w.rocks) {
    if (!visible(state, r.x, r.y, 90)) continue;
    ctx.fillStyle = r.dark ? '#4c3b33' : '#8d9299';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 26 * r.s, 18 * r.s, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = r.dark ? '#5f4a3e' : '#a7adb5';
    ctx.beginPath();
    ctx.ellipse(r.x - 6 * r.s, r.y - 6 * r.s, 15 * r.s, 10 * r.s, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const c of w.cacti) {
    if (!visible(state, c.x, c.y, 70)) continue;
    ctx.strokeStyle = '#4e7d46';
    ctx.lineWidth = 13 * c.s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y - 52 * c.s);
    ctx.moveTo(c.x, c.y - 30 * c.s); ctx.lineTo(c.x - 20 * c.s, c.y - 30 * c.s); ctx.lineTo(c.x - 20 * c.s, c.y - 46 * c.s);
    ctx.moveTo(c.x, c.y - 22 * c.s); ctx.lineTo(c.x + 20 * c.s, c.y - 22 * c.s); ctx.lineTo(c.x + 20 * c.s, c.y - 40 * c.s);
    ctx.stroke();
  }
  for (const c of w.crystals) {
    if (!visible(state, c.x, c.y, 80)) continue;
    ctx.fillStyle = 'rgba(140,220,240,0.9)';
    for (const [ox, h] of [[-14, 44], [0, 66], [15, 38]]) {
      ctx.beginPath();
      ctx.moveTo(c.x + ox - 9 * c.s, c.y);
      ctx.lineTo(c.x + ox, c.y - h * c.s);
      ctx.lineTo(c.x + ox + 9 * c.s, c.y);
      ctx.closePath(); ctx.fill();
    }
  }
  for (const s of w.snowmen) {
    if (!visible(state, s.x, s.y, 60)) continue;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(s.x, s.y, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s.x, s.y - 24, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07840';
    ctx.beginPath(); ctx.moveTo(s.x + 8, s.y - 24); ctx.lineTo(s.x + 24, s.y - 21); ctx.lineTo(s.x + 8, s.y - 19); ctx.fill();
  }
}

function drawTree(ctx, t, pine) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(t.x + 8, t.y + 6, 30 * t.s, 11 * t.s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6d4a2f';
  ctx.fillRect(t.x - 5 * t.s, t.y - 26 * t.s, 10 * t.s, 30 * t.s);
  if (pine) {
    ctx.fillStyle = '#2f5d3a';
    for (let i = 0; i < 3; i++) {
      const wdt = (46 - i * 11) * t.s, top = t.y - (52 + i * 30) * t.s;
      ctx.beginPath();
      ctx.moveTo(t.x - wdt, t.y - 18 * t.s - i * 26 * t.s);
      ctx.lineTo(t.x, top);
      ctx.lineTo(t.x + wdt, t.y - 18 * t.s - i * 26 * t.s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(t.x, t.y - 112 * t.s, 7 * t.s, 0, Math.PI * 2); ctx.fill();
  } else {
    const greens = ['#3f7d3a', '#4e8f42', '#5da34e'];
    ctx.fillStyle = greens[Math.floor((t.hue || 0) * 3) % 3];
    for (const [ox, oy, r] of [[0, -62, 40], [-30, -42, 28], [30, -42, 28], [0, -34, 30]]) {
      ctx.beginPath(); ctx.arc(t.x + ox * t.s, t.y + oy * t.s, r * t.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,170,0.35)';
    ctx.beginPath(); ctx.arc(t.x - 12 * t.s, t.y - 74 * t.s, 17 * t.s, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawTrees(ctx, state) {
  const items = [
    ...state.world.trees.map((t) => ({ ...t, pine: false })),
    ...state.world.pines.map((t) => ({ ...t, pine: true })),
  ].filter((t) => visible(state, t.x, t.y, 160)).sort((a, b) => a.y - b.y);
  for (const t of items) drawTree(ctx, t, t.pine);
  for (const p of state.world.palms) {
    if (!visible(state, p.x, p.y, 140)) continue;
    ctx.strokeStyle = '#8c6a42';
    ctx.lineWidth = 9 * p.s;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x + 12 * p.s, p.y - 44 * p.s, p.x + 26 * p.s, p.y - 74 * p.s);
    ctx.stroke();
    ctx.strokeStyle = '#4e9d4e';
    ctx.lineWidth = 6 * p.s;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(p.x + 26 * p.s, p.y - 74 * p.s);
      ctx.quadraticCurveTo(
        p.x + 26 * p.s + Math.cos(a) * 34 * p.s, p.y - 74 * p.s + Math.sin(a) * 20 * p.s - 12,
        p.x + 26 * p.s + Math.cos(a) * 58 * p.s, p.y - 74 * p.s + Math.sin(a) * 34 * p.s + 14);
      ctx.stroke();
    }
  }
}

function label(ctx, text, x, y, size = 25) {
  ctx.font = `700 ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(16,26,36,0.72)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size - 8, w, size + 16, 9); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(text, x, y + 2);
}

function drawHouse(ctx, house, time) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(house.x + 8, house.y + house.h - 6, house.w, 16);
  ctx.fillStyle = '#f0e2c4';
  ctx.fillRect(house.x, house.y, house.w, house.h);
  ctx.strokeStyle = '#8c6a42';
  ctx.lineWidth = 5;
  ctx.strokeRect(house.x, house.y, house.w, house.h);
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(house.x - 16, house.y + 8);
  ctx.lineTo(house.x + house.w / 2, house.y - 62);
  ctx.lineTo(house.x + house.w + 16, house.y + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(house.x + house.w / 2 - 17, house.y + house.h - 54, 34, 54);
  ctx.fillStyle = Math.sin(time * 2 + house.x) > -0.2 ? '#ffd76b' : '#c9a44a';
  ctx.fillRect(house.x + 18, house.y + 34, 30, 30);
  ctx.fillRect(house.x + house.w - 48, house.y + 34, 30, 30);
  ctx.strokeStyle = '#8c6a42';
  ctx.lineWidth = 3;
  ctx.strokeRect(house.x + 18, house.y + 34, 30, 30);
  ctx.strokeRect(house.x + house.w - 48, house.y + 34, 30, 30);
  label(ctx, house.label, house.x + house.w / 2, house.y - 70, 21);
}

export function drawLandmarks(ctx, state) {
  const t = state.time;
  for (const house of TOWN_HOUSES) if (visible(state, house.x, house.y, 320)) drawHouse(ctx, house, t);

  for (const lm of LANDMARKS) {
    if (!visible(state, lm.x, lm.y, 620)) continue;
    ctx.save();
    ctx.translate(lm.x, lm.y);
    if (lm.kind === 'windmill') {
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath(); ctx.moveTo(-42, 40); ctx.lineTo(-26, -110); ctx.lineTo(26, -110); ctx.lineTo(42, 40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a84a38';
      ctx.beginPath(); ctx.moveTo(-34, -108); ctx.lineTo(0, -152); ctx.lineTo(34, -108); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(0, -112); ctx.rotate(t * 0.55);
      ctx.fillStyle = '#f4ecd8';
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(6, -11, 104, 22); }
      ctx.restore();
      ctx.fillStyle = '#5a3d24'; ctx.beginPath(); ctx.arc(0, -112, 11, 0, Math.PI * 2); ctx.fill();
    } else if (lm.kind === 'castle') {
      ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-130, -90, 260, 190);
      ctx.fillStyle = '#7e8894';
      for (const ox of [-150, 96]) { ctx.fillRect(ox, -190, 58, 290); }
      ctx.fillStyle = '#3f6d8e';
      for (const ox of [-121, 125]) {
        ctx.beginPath(); ctx.moveTo(ox - 38, -190); ctx.lineTo(ox, -262); ctx.lineTo(ox + 38, -190); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d94f4f';
        ctx.beginPath(); ctx.moveTo(ox, -262); ctx.lineTo(ox + 46 + Math.sin(t * 4) * 5, -248); ctx.lineTo(ox, -234); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3f6d8e';
      }
      ctx.fillStyle = '#4a3a2c';
      ctx.beginPath(); ctx.roundRect(-34, 18, 68, 82, 30); ctx.fill();
      ctx.fillStyle = '#ffd76b';
      for (const [ox, oy] of [[-80, -40], [60, -40], [-10, -120], [-121, -140], [125, -140]]) ctx.fillRect(ox, oy, 20, 30);
    } else if (lm.kind === 'lighthouse') {
      const lit = state.flags.lighthouseLit;
      ctx.fillStyle = '#8d9299';
      ctx.beginPath(); ctx.ellipse(0, 46, 120, 34, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#d94f4f' : '#f4f0e6';
        const wdt = 62 - i * 6;
        ctx.fillRect(-wdt / 2, 40 - (i + 1) * 52, wdt, 52);
      }
      ctx.fillStyle = '#333c46'; ctx.fillRect(-26, -252, 52, 34);
      ctx.fillStyle = lit ? '#ffe98a' : '#5a6672';
      ctx.beginPath(); ctx.arc(0, -235, 17, 0, Math.PI * 2); ctx.fill();
      if (lit) {
        const a = t * 0.7;
        const grad = ctx.createRadialGradient(0, -235, 10, 0, -235, 520);
        grad.addColorStop(0, 'rgba(255,233,138,0.5)');
        grad.addColorStop(1, 'rgba(255,233,138,0)');
        ctx.fillStyle = grad;
        for (const dir of [a, a + Math.PI]) {
          ctx.beginPath();
          ctx.moveTo(0, -235);
          ctx.lineTo(Math.cos(dir - 0.13) * 540, -235 + Math.sin(dir - 0.13) * 540);
          ctx.lineTo(Math.cos(dir + 0.13) * 540, -235 + Math.sin(dir + 0.13) * 540);
          ctx.closePath(); ctx.fill();
        }
      }
    } else if (lm.kind === 'volcano') {
      ctx.fillStyle = '#5a453c';
      ctx.beginPath(); ctx.moveTo(-330, 190); ctx.lineTo(-70, -250); ctx.lineTo(90, -250); ctx.lineTo(340, 190); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6d5548';
      ctx.beginPath(); ctx.moveTo(-180, 190); ctx.lineTo(-40, -250); ctx.lineTo(30, -250); ctx.lineTo(90, 190); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e85d2a';
      ctx.beginPath(); ctx.ellipse(10, -248, 82, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.ellipse(10, -248, 48 + Math.sin(t * 3) * 6, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e85d2a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
      for (const ox of [-90, 30, 130]) {
        ctx.beginPath(); ctx.moveTo(ox, -230);
        ctx.quadraticCurveTo(ox + 30, -60, ox - 12, 150); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(90,90,95,0.55)';
      for (let i = 0; i < 5; i++) {
        const yy = -300 - ((t * 26 + i * 46) % 210);
        ctx.beginPath(); ctx.arc(10 + Math.sin(t + i) * 26, yy, 26 + i * 7, 0, Math.PI * 2); ctx.fill();
      }
    } else if (lm.kind === 'shrine' || lm.kind === 'crystal' || lm.kind === 'ruins') {
      ctx.fillStyle = '#c9bfa8';
      ctx.beginPath(); ctx.ellipse(0, 34, 120, 36, 0, 0, Math.PI * 2); ctx.fill();
      for (const ox of [-86, -30, 30, 86]) {
        const h = lm.kind === 'ruins' ? 70 + Math.abs(ox) : 120;
        ctx.fillStyle = '#ddd2b8'; ctx.fillRect(ox - 14, 30 - h, 28, h);
        ctx.fillStyle = '#b8a888'; ctx.fillRect(ox - 19, 22 - h, 38, 12);
      }
      if (lm.kind !== 'ruins') {
        ctx.fillStyle = '#b8a888'; ctx.fillRect(-112, -104, 224, 16);
      }
      if (lm.kind === 'crystal') {
        ctx.fillStyle = 'rgba(140,220,240,0.95)';
        ctx.beginPath(); ctx.moveTo(-24, 26); ctx.lineTo(0, -86); ctx.lineTo(24, 26); ctx.closePath(); ctx.fill();
      }
    } else if (lm.kind === 'harbor') {
      ctx.fillStyle = '#8c6a42';
      ctx.fillRect(-40, 30, 330, 26);
      for (let x = -20; x < 280; x += 52) ctx.fillRect(x, 52, 12, 44);
      ctx.fillStyle = '#a84a38'; ctx.fillRect(-190, -70, 130, 100);
      ctx.fillStyle = '#5a3d24';
      ctx.beginPath(); ctx.moveTo(-204, -68); ctx.lineTo(-125, -128); ctx.lineTo(-46, -68); ctx.closePath(); ctx.fill();
      label(ctx, 'HARBOR', -125, -138, 21);
    } else if (lm.kind === 'bridge') {
      ctx.fillStyle = '#9aa3ad';
      ctx.fillRect(-190, -34, 380, 68);
      ctx.fillStyle = '#7e8894';
      for (let x = -180; x < 180; x += 45) ctx.fillRect(x, -48, 14, 96);
      ctx.fillStyle = '#cdb07c'; ctx.fillRect(-190, -26, 380, 52);
    } else if (lm.kind === 'oasis' || lm.kind === 'lake' || lm.kind === 'town') {
      // Terrain already tells these stories; a signpost marks the spot.
      ctx.fillStyle = '#6d4a2f'; ctx.fillRect(-4, -52, 8, 58);
      ctx.fillStyle = '#a87c4a'; ctx.fillRect(-46, -78, 92, 30);
      ctx.fillStyle = '#fff3cf'; ctx.font = '700 22px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(lm.icon, 0, -55);
    }
    ctx.restore();
    const heroNear = dist(state.hero.x, state.hero.y, lm.x, lm.y) < 900;
    if (heroNear || state.camera.zoom < 0.72) {
      label(ctx, `${lm.icon} ${lm.name}`, lm.x, lm.y - (lm.kind === 'volcano' ? 330 : lm.kind === 'lighthouse' ? 300 : 185), state.camera.zoom < 0.72 ? 30 : 25);
    }
  }

  // Bandit camp tents on the harbor road.
  if (visible(state, 3300, 2350, 520)) {
    for (const [ox, oy] of [[-90, -70], [60, -90], [-20, 90]]) {
      ctx.fillStyle = '#8c4a3a';
      ctx.beginPath();
      ctx.moveTo(3300 + ox - 62, 2350 + oy + 40);
      ctx.lineTo(3300 + ox, 2350 + oy - 62);
      ctx.lineTo(3300 + ox + 62, 2350 + oy + 40);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a2c22';
      ctx.beginPath();
      ctx.moveTo(3300 + ox - 20, 2350 + oy + 40);
      ctx.lineTo(3300 + ox, 2350 + oy - 18);
      ctx.lineTo(3300 + ox + 20, 2350 + oy + 40);
      ctx.closePath(); ctx.fill();
    }
    label(ctx, '⚔ BANDIT CAMP', 3300, 2180, 24);
  }
}

export function drawRoute(ctx, state) {
  const target = state.objective;
  if (!target) return;
  const hero = state.hero;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,107,0.9)';
  ctx.lineWidth = 6;
  ctx.setLineDash([4, 26]);
  ctx.lineCap = 'round';
  ctx.lineDashOffset = -state.time * 60;
  ctx.beginPath();
  ctx.moveTo(hero.x, hero.y);
  const mx = (hero.x + target.x) / 2, my = (hero.y + target.y) / 2 - 120;
  ctx.quadraticCurveTo(mx, my, target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(state.time * 4) * 0.16;
  ctx.translate(target.x, target.y - 66);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffd76b';
  ctx.strokeStyle = '#8c5a10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 34); ctx.lineTo(-24, -8); ctx.lineTo(-8, -8); ctx.lineTo(-8, -36);
  ctx.lineTo(8, -36); ctx.lineTo(8, -8); ctx.lineTo(24, -8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
