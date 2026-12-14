// Painterly clay board: textured meadow, animated river ford, layered pines,
// kiln steps with height, red telegraph tiles, clay units with silhouettes.
import { L, tilePx, tileCenter, hash, rr, text, shade, clayBlob } from './layout-and-paint.js';
import { terrainAt, isHigh, isWetTile, legalMoves, attackRange, alive } from './battle-engine-telegraph.js';

const TILE_COLORS = { '.': '#79a85b', '~': '#3d8fa8', 'T': '#5d8f4e', '^': '#c98a4b', '#': '#6d5a4a' };

function drawTile(ctx, b, x, y, t) {
  const [px, py] = tilePx(x, y);
  const terr = terrainAt(b, x, y);
  const high = isHigh(b, x, y), wet = isWetTile(b, x, y);
  const lift = high ? 12 : 0;
  const base = wet && terr !== '~' ? '#4a7d8c' : TILE_COLORS[terr] || '#79a85b';
  const checker = (x + y) % 2 ? 1.04 : 0.96;
  // side face (clay thickness)
  ctx.fillStyle = shade(base, 0.55 * checker);
  ctx.fillRect(px + 1, py + L.tileH - 8 - lift, L.tileW - 2, 8 + lift);
  // top
  const grad = ctx.createLinearGradient(px, py - lift, px, py + L.tileH - lift);
  grad.addColorStop(0, shade(base, 1.22 * checker)); grad.addColorStop(1, shade(base, 0.88 * checker));
  ctx.fillStyle = grad;
  rr(ctx, px + 1, py + 1 - lift, L.tileW - 2, L.tileH - 2, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(40,60,30,.35)'; ctx.lineWidth = 1; ctx.stroke();
  const top = py - lift;
  if (terr === '.' || terr === 'T') { // grass speckles + clover
    for (let i = 0; i < 16; i++) {
      const gx = px + 5 + hash(x, y, i) * (L.tileW - 10), gy = top + 5 + hash(y, x, i + 40) * (L.tileH - 12);
      ctx.strokeStyle = i % 4 ? 'rgba(46,90,40,.55)' : 'rgba(190,230,150,.7)';
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 2, gy - 5); ctx.stroke();
      if (i % 7 === 0) { ctx.fillStyle = 'rgba(255,240,180,.85)'; ctx.beginPath(); ctx.arc(gx, gy - 6, 2, 0, 7); ctx.fill(); }
    }
  }
  if (terr === '~' || wet) { // animated river
    ctx.strokeStyle = 'rgba(220,245,255,.75)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const wy = top + 14 + i * 16 + Math.sin(t / 500 + x + i) * 2;
      ctx.beginPath();
      for (let s = 0; s <= 6; s++) {
        const wx = px + 6 + s * (L.tileW - 12) / 6;
        const yy = wy + Math.sin(t / 350 + s * 1.4 + y) * 2.5;
        s ? ctx.lineTo(wx, yy) : ctx.moveTo(wx, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(px + 16 + hash(x, y, 9) * 40, top + 18 + hash(y, x, 3) * 26, 2.4, 0, 7); ctx.fill();
  }
  if (terr === '^' || high) { // kiln bricks
    ctx.strokeStyle = 'rgba(90,45,20,.5)'; ctx.lineWidth = 1.6;
    for (let rI = 0; rI < 3; rI++) {
      const by = top + 12 + rI * 16;
      ctx.beginPath(); ctx.moveTo(px + 6, by); ctx.lineTo(px + L.tileW - 6, by); ctx.stroke();
      for (let cI = 0; cI < 3; cI++) {
        const bx = px + 16 + cI * 20 + (rI % 2) * 9;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 14); ctx.stroke();
      }
    }
    text(ctx, '▲', px + L.tileW - 13, top + 12, 13, '#ffe0b2', 'center');
  }
  if (terr === 'T') drawPine(ctx, px + L.tileW / 2, top + L.tileH - 8, 1);
  return lift;
}
function drawPine(ctx, cx, baseY, s) {
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 17 * s, 5 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6d4c2f'; ctx.fillRect(cx - 3 * s, baseY - 14 * s, 6 * s, 14 * s);
  const layers = [['#2e5d33', 24, 30], ['#35703c', 19, 24], ['#43914b', 13, 18]];
  layers.forEach(([c, w, h], i) => {
    const yb = baseY - 10 * s - i * 15 * s;
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(cx - w * s, yb); ctx.lineTo(cx, yb - h * s); ctx.lineTo(cx + w * s, yb); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath();
    ctx.moveTo(cx, yb - h * s); ctx.lineTo(cx + w * s, yb); ctx.lineTo(cx, yb); ctx.closePath(); ctx.fill();
  });
}
function drawWeapon(ctx, u, cx, cy, r) {
  ctx.save(); ctx.strokeStyle = '#3a2a1a'; ctx.fillStyle = '#3a2a1a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const hx = cx + r * .95, hy = cy + r * .25;
  if (u.key === 'pounder' || u.key === 'brute' || u.key === 'boss') { // mallet
    ctx.beginPath(); ctx.moveTo(hx, hy + 12); ctx.lineTo(hx + 8, hy - 16); ctx.stroke();
    ctx.fillStyle = u.accent; rr(ctx, hx - 2, hy - 30, 24, 17, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.stroke();
  } else if (u.key === 'archer') { // bow
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.arc(hx + 2, hy - 8, 20, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(hx + 2 + 20 * Math.cos(-1.25), hy - 8 + 20 * Math.sin(-1.25));
    ctx.lineTo(hx + 2 + 20 * Math.cos(1.25), hy - 8 + 20 * Math.sin(1.25)); ctx.stroke();
  } else if (u.key === 'splasher' || u.key === 'spitter') { // droplet staff
    ctx.beginPath(); ctx.moveTo(hx, hy + 14); ctx.lineTo(hx + 6, hy - 20); ctx.stroke();
    ctx.fillStyle = u.key === 'splasher' ? '#90e0ef' : '#ce93d8';
    ctx.beginPath(); ctx.moveTo(hx + 6, hy - 36);
    ctx.bezierCurveTo(hx + 18, hy - 18, hx + 14, hy - 8, hx + 6, hy - 8);
    ctx.bezierCurveTo(hx - 2, hy - 8, hx - 6, hy - 18, hx + 6, hy - 36); ctx.fill();
  } else if (u.key === 'mender') { // heart staff
    ctx.beginPath(); ctx.moveTo(hx, hy + 14); ctx.lineTo(hx + 6, hy - 18); ctx.stroke();
    ctx.fillStyle = '#f06292'; ctx.beginPath();
    ctx.arc(hx + 1, hy - 26, 7, 0, 7); ctx.arc(hx + 13, hy - 26, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx - 5, hy - 23); ctx.lineTo(hx + 7, hy - 8); ctx.lineTo(hx + 19, hy - 23); ctx.closePath(); ctx.fill();
  } else if (u.key === 'terra') { // shovel
    ctx.beginPath(); ctx.moveTo(hx, hy + 14); ctx.lineTo(hx + 8, hy - 14); ctx.stroke();
    ctx.fillStyle = '#b0bec5'; ctx.beginPath();
    ctx.moveTo(hx + 2, hy - 14); ctx.lineTo(hx + 18, hy - 20); ctx.lineTo(hx + 15, hy - 4); ctx.lineTo(hx + 4, hy - 2); ctx.closePath(); ctx.fill();
  } else if (u.key === 'wisp') { // flame
    ctx.fillStyle = '#ff7043'; ctx.beginPath();
    ctx.moveTo(hx + 6, hy - 34); ctx.bezierCurveTo(hx + 20, hy - 14, hx + 14, hy - 2, hx + 6, hy - 2);
    ctx.bezierCurveTo(hx - 4, hy - 2, hx - 6, hy - 16, hx + 6, hy - 34); ctx.fill();
    ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.arc(hx + 6, hy - 12, 5, 0, 7); ctx.fill();
  } else { // raider spear
    ctx.beginPath(); ctx.moveTo(hx - 2, hy + 16); ctx.lineTo(hx + 12, hy - 26); ctx.stroke();
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath();
    ctx.moveTo(hx + 12, hy - 38); ctx.lineTo(hx + 18, hy - 22); ctx.lineTo(hx + 7, hy - 24); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function drawUnit(ctx, u, cx, cy, scale = 1, t = 0) {
  const bob = Math.sin(t / 420 + (u.x + u.y) * 1.7) * 2;
  const r = 21 * scale;
  clayBlob(ctx, cx, cy + bob, r, u.color, u.dark, u.accent, { angry: u.side === 'enemy', look: u.side === 'enemy' ? -2 : 2 });
  drawWeapon(ctx, u, cx, cy + bob, r);
  if (u.key === 'boss') { // crown
    ctx.fillStyle = '#ffd54f'; ctx.beginPath();
    const y0 = cy + bob - r * 1.28;
    ctx.moveTo(cx - 15, y0 + 10); ctx.lineTo(cx - 15, y0 - 4); ctx.lineTo(cx - 7, y0 + 4);
    ctx.lineTo(cx, y0 - 8); ctx.lineTo(cx + 7, y0 + 4); ctx.lineTo(cx + 15, y0 - 4); ctx.lineTo(cx + 15, y0 + 10);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.stroke();
  }
}
export function drawBoard(ctx, g, t) {
  const b = g.b;
  // backdrop meadow glow behind board
  const bg = ctx.createRadialGradient(640, 350, 120, 640, 360, 760);
  bg.addColorStop(0, '#4a6741'); bg.addColorStop(.6, '#33482e'); bg.addColorStop(1, '#1d2b1e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, L.W, L.H);
  // distant pines silhouette
  for (let i = 0; i < 26; i++) {
    const px = 250 + hash(i, 3) * 790, py = 96 + hash(i, 7) * 18;
    ctx.globalAlpha = .5; drawPine(ctx, px, py, .75 + hash(i, 9) * .5); ctx.globalAlpha = 1;
  }
  // board frame
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 22;
  rr(ctx, L.boardX - 10, L.boardY - 22, L.cols * L.tileW + 20, L.rows * L.tileH + 34, 18);
  ctx.fillStyle = '#5d4037'; ctx.fill(); ctx.restore();
  rr(ctx, L.boardX - 10, L.boardY - 22, L.cols * L.tileW + 20, L.rows * L.tileH + 34, 18);
  ctx.strokeStyle = '#d7a86e'; ctx.lineWidth = 3; ctx.stroke();

  const lifts = {};
  for (let y = 0; y < L.rows; y++) for (let x = 0; x < L.cols; x++) lifts[x + ',' + y] = drawTile(ctx, b, x, y, t);

  const sel = g.selected;
  // telegraph tiles (under units, over terrain) — visible from frame one
  for (const foe of alive(b, 'enemy')) {
    if (!foe.intent) continue;
    const { x, y, dmg } = foe.intent;
    const [px, py] = tilePx(x, y); const lift = lifts[x + ',' + y] || 0;
    const pulse = .45 + Math.sin(t / 260) * .14;
    ctx.fillStyle = `rgba(229,57,53,${pulse})`;
    rr(ctx, px + 2, py + 2 - lift, L.tileW - 4, L.tileH - 4, 9); ctx.fill();
    ctx.save(); rr(ctx, px + 2, py + 2 - lift, L.tileW - 4, L.tileH - 4, 9); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 5;
    for (let s = -2; s < 6; s++) { ctx.beginPath(); ctx.moveTo(px + s * 20, py + L.tileH - lift); ctx.lineTo(px + s * 20 + 34, py - lift); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3;
    rr(ctx, px + 2, py + 2 - lift, L.tileW - 4, L.tileH - 4, 9); ctx.stroke();
    // intent line foe -> red tile
    const [fx, fy] = tileCenter(foe.x, foe.y), [tx2, ty2] = tileCenter(x, y);
    ctx.strokeStyle = 'rgba(255,82,82,.75)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(fx, fy - 14); ctx.lineTo(tx2, ty2 - lift); ctx.stroke(); ctx.setLineDash([]);
    // dmg chip
    ctx.fillStyle = '#b71c1c'; rr(ctx, px + L.tileW - 34, py - 8 - lift, 34, 20, 9); ctx.fill();
    ctx.strokeStyle = '#ffcdd2'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, `-${dmg}`, px + L.tileW - 17, py + 2 - lift, 13, '#fff', 'center', 900);
  }
  // move + attack ranges for selected hero
  if (sel && !sel.dead && g.screen === 'battle') {
    if (!g.moved && g.mode !== 'ability') for (const m of legalMoves(b, sel)) {
      if (m.x === sel.x && m.y === sel.y) continue;
      const [px, py] = tilePx(m.x, m.y); const lift = lifts[m.x + ',' + m.y] || 0;
      ctx.fillStyle = 'rgba(66,165,245,.42)';
      rr(ctx, px + 4, py + 4 - lift, L.tileW - 8, L.tileH - 8, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(187,222,251,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    const targets = g.mode === 'ability' ? g.abilityCells : attackRange(b, sel);
    for (const c of targets || []) {
      const [px, py] = tilePx(c.x, c.y); const lift = lifts[c.x + ',' + c.y] || 0;
      ctx.strokeStyle = g.mode === 'ability' ? '#ba68c8' : 'rgba(255,112,67,.95)';
      ctx.lineWidth = 3; rr(ctx, px + 5, py + 5 - lift, L.tileW - 10, L.tileH - 10, 9); ctx.stroke();
      ctx.fillStyle = g.mode === 'ability' ? 'rgba(186,104,200,.20)' : 'rgba(255,112,67,.16)';
      rr(ctx, px + 5, py + 5 - lift, L.tileW - 10, L.tileH - 10, 9); ctx.fill();
    }
    const [sx, sy] = tilePx(sel.x, sel.y);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
    rr(ctx, sx + 2, sy + 2 - (lifts[sel.x + ',' + sel.y] || 0), L.tileW - 4, L.tileH - 4, 10); ctx.stroke();
  }
  if (g.hover && g.screen === 'battle') {
    const [px, py] = tilePx(g.hover.x, g.hover.y);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
    rr(ctx, px + 3, py + 3 - (lifts[g.hover.x + ',' + g.hover.y] || 0), L.tileW - 6, L.tileH - 6, 9); ctx.stroke();
  }
  // units sorted by row
  const units = alive(b).sort((a, c) => a.y - c.y);
  for (const u of units) {
    const [cx, cy] = tileCenter(u.x, u.y);
    const lift = lifts[u.x + ',' + u.y] || 0;
    const isActive = g.active === u;
    if (isActive) {
      ctx.fillStyle = 'rgba(255,213,79,.35)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 20 - lift, 30, 11, 0, 0, 7); ctx.fill();
      text(ctx, '▼', cx, cy - 52 - lift + Math.sin(t / 300) * 3, 17, '#ffd54f', 'center', 900);
    }
    drawUnit(ctx, u, cx, cy - 6 - lift, u.key === 'boss' || u.key === 'brute' ? 1.18 : 1, t);
    // HP bar + name chip
    const bw = 62, bx = cx - bw / 2, by = cy + 22 - lift;
    ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, bx - 2, by - 2, bw + 4, 13, 6); ctx.fill();
    ctx.fillStyle = u.side === 'player' ? '#66bb6a' : '#ef5350';
    rr(ctx, bx, by, bw * Math.max(0, u.hp / u.maxHp), 9, 4); ctx.fill();
    text(ctx, `${u.short} ${u.hp}`, cx, by + 4.5, 9.5, '#fff', 'center', 900);
    // status chips
    const chips = [];
    if (u.wet > 0) chips.push(['WET', '#0288d1']);
    if (u.hard > 0) chips.push(['HARD', '#8d6e63']);
    if (u.stuck > 0) chips.push(['STUCK', '#6a1b9a']);
    chips.forEach(([s, c], i) => {
      ctx.fillStyle = c; rr(ctx, cx - 26, cy - 48 - lift + i * 17, 52, 15, 7); ctx.fill();
      text(ctx, s, cx, cy - 40.5 - lift + i * 17, 9.5, '#fff', 'center', 900);
    });
  }
  // particles + floaters
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (const f of g.floaters) text(ctx, f.text, f.x, f.y, f.size || 20, f.color, 'center', 900);
  // vignette
  const vg = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,4,.5)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, L.W, L.H);
}
