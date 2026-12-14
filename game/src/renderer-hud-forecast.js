// HUD: title + turn order, left hero portrait/stats/ability, right objective/
// forecast-with-Why/legend, bottom buttons + log. Panels are never empty.
import { L, panel, rr, text, wrap, clayBlob } from './layout-and-paint.js';
import { drawUnit } from './renderer-clay-board.js';
import { TERRAIN } from './data-heroes-foes-maps.js';
import { alive, terrainAt } from './battle-engine-telegraph.js';

export function drawTopBar(ctx, g, t) {
  panel(ctx, 12, 10, 1256, 58, 'rgba(38,26,18,.94)');
  text(ctx, 'GLAZEBOUND', 30, 32, 27, '#ffd9a0', 'left', 900);
  text(ctx, 'clay tactics · dodge the red', 30, 55, 12.5, '#e8cfa8', 'left', 600);
  text(ctx, g.b.map.name, 640, 28, 19, '#fff3e0', 'center', 900);
  text(ctx, `Round ${g.b.round} · Foes left ${alive(g.b, 'enemy').length} · Heroes ${alive(g.b, 'player').length}/${g.b.units.filter(u=>u.side==='player').length}`,
    640, 52, 13.5, '#ffe0b2', 'center', 700);
  // turn order portraits
  const order = g.b.queue.map(id => g.b.units.find(u => u.id === id)).filter(u => u && !u.dead);
  text(ctx, 'TURN ORDER', 880, 24, 11, '#ffcc80', 'left', 900);
  order.slice(0, 12).forEach((u, i) => {
    const cx = 888 + i * 33, cy = 50;
    ctx.fillStyle = g.active === u ? '#ffd54f' : 'rgba(255,255,255,.14)';
    ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill();
    clayBlob(ctx, cx, cy + 2, 11, u.color, u.dark, u.accent, { angry: u.side === 'enemy' });
    if (g.active === u) text(ctx, '▼', cx, cy - 21, 12, '#ffd54f', 'center', 900);
  });
}
export function drawLeftPanel(ctx, g, t) {
  const u = g.selected || g.active;
  panel(ctx, L.leftX, 78, L.leftW, 520);
  if (!u) return;
  text(ctx, u.side === 'player' ? 'YOUR HERO' : 'ENEMY', L.leftX + 16, 98, 12, '#ffcc80', 'left', 900);
  // portrait stage
  const grad = ctx.createRadialGradient(L.leftX + 120, 168, 20, L.leftX + 120, 168, 105);
  grad.addColorStop(0, '#7a5c3e'); grad.addColorStop(1, '#3e2c1e');
  rr(ctx, L.leftX + 14, 112, L.leftW - 28, 128, 14); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,165,.4)'; ctx.stroke();
  drawUnit(ctx, u, L.leftX + 120, 182, 1.9, t);
  text(ctx, u.name, L.leftX + 120, 262, 20, '#fff3e0', 'center', 900);
  text(ctx, u.role || '', L.leftX + 120, 284, 13.5, '#ffcc80', 'center', 700);
  // HP bar
  ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, L.leftX + 18, 300, L.leftW - 36, 20, 9); ctx.fill();
  ctx.fillStyle = u.side === 'player' ? '#66bb6a' : '#ef5350';
  rr(ctx, L.leftX + 20, 302, (L.leftW - 40) * Math.max(0, u.hp / u.maxHp), 16, 8); ctx.fill();
  text(ctx, `HP ${u.hp} / ${u.maxHp}`, L.leftX + 120, 310, 13, '#fff', 'center', 900);
  const stats = [['ATK', u.atk], ['MOVE', u.move], ['RANGE', `${u.range[0]}-${u.range[1]}`], ['SPEED', u.speed], ['DEF NOW', (u.hard>0?2:0)], ['CRIT', 'flank +4']];
  stats.forEach(([k, v], i) => {
    const x = L.leftX + 18 + (i % 2) * 108, y = 336 + Math.floor(i / 2) * 38;
    rr(ctx, x, y, 100, 34, 10); ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fill();
    text(ctx, k, x + 50, y + 10, 10, '#ffcc80', 'center', 900);
    text(ctx, String(v), x + 50, y + 24, 15, '#fff', 'center', 900);
  });
  const status = [u.wet > 0 && 'WET (+2 taken)', u.hard > 0 && 'HARD (-2 taken)', u.stuck > 0 && 'STUCK'].filter(Boolean);
  text(ctx, status.length ? status.join(' · ') : 'No status — clean clay', L.leftX + 120, 458, 12.5,
    status.length ? '#90caf9' : '#cbb59a', 'center', 700);
  // ability card
  rr(ctx, L.leftX + 14, 470, L.leftW - 28, 80, 12);
  ctx.fillStyle = u.cd > 0 ? 'rgba(120,100,80,.35)' : 'rgba(106,27,154,.45)'; ctx.fill();
  ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, `★ ${u.ability}${u.cd > 0 ? ` (ready in ${u.cd})` : ''}`, L.leftX + 26, 488, 15.5, '#f3e5f5', 'left', 900);
  wrap(ctx, u.abilityText || 'Strikes its red telegraph tile when it acts. Shove it to shift the strike!',
    L.leftX + 26, 508, L.leftW - 52, 12, '#e1bee7', 15);
  text(ctx, g.mode === 'ability' ? 'Pick a purple target tile!' :
    g.active?.side === 'player' ? (g.moved ? 'Now strike, use ability, or Wait.' : 'Blue = move · orange = strike range') :
    'Enemy phase — watch the red tiles!', L.leftX + 120, 574, 12.5, '#ffe082', 'center', 800);
}
export function drawRightPanel(ctx, g, t) {
  panel(ctx, L.rightX, 78, L.rightW, 520);
  text(ctx, 'OBJECTIVE', L.rightX + 16, 98, 12, '#ffcc80', 'left', 900);
  let y = wrap(ctx, g.b.map.objective, L.rightX + 16, 118, L.rightW - 32, 14, '#fff3e0', 18);
  y += 6;
  // forecast card — always populated from frame one
  const f = g.forecast;
  rr(ctx, L.rightX + 12, y, L.rightW - 24, 196, 12);
  ctx.fillStyle = 'rgba(183,28,28,.32)'; ctx.fill();
  ctx.strokeStyle = '#ef9a9a'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, '⚔ FORECAST', L.rightX + 24, y + 18, 15, '#ffcdd2', 'left', 900);
  if (f) {
    text(ctx, `${f.attacker.short} → ${f.defender.short}`, L.rightX + 24, y + 42, 15.5, '#fff', 'left', 900);
    text(ctx, `${f.dmg}`, L.rightX + L.rightW - 44, y + 52, 40, f.ko ? '#ffd54f' : '#ff8a65', 'center', 900);
    text(ctx, f.ko ? 'DMG · KO!' : 'DAMAGE', L.rightX + L.rightW - 44, y + 80, 11, '#ffcdd2', 'center', 900);
    text(ctx, `Hit ${f.hit}% · Crit ${f.crit}% · No counter`, L.rightX + 24, y + 66, 12, '#ffe0b2', 'left', 700);
    let wy = y + 90;
    for (const line of f.why.slice(0, 5)) { wy = wrap(ctx, line, L.rightX + 24, wy, L.rightW - 48, 12, '#f3e5cf', 15) + 1; }
  } else {
    wrap(ctx, 'Hover or tap a foe in orange range to preview exact damage before you commit.',
      L.rightX + 24, y + 48, L.rightW - 48, 13, '#f3e5cf', 17);
  }
  y += 210;
  text(ctx, 'TELEGRAPHS', L.rightX + 16, y, 12, '#ffcc80', 'left', 900); y += 20;
  const foes = alive(g.b, 'enemy').filter(e => e.intent).slice(0, 4);
  for (const e of foes) {
    ctx.fillStyle = '#b71c1c'; rr(ctx, L.rightX + 16, y - 9, 30, 18, 8); ctx.fill();
    text(ctx, `-${e.intent.dmg}`, L.rightX + 31, y, 12, '#fff', 'center', 900);
    text(ctx, `${e.short} → tile (${e.intent.x},${e.intent.y})`, L.rightX + 54, y, 12.5, '#f3e5cf', 'left', 700);
    y += 24;
  }
  y += 4;
  text(ctx, 'LEGEND', L.rightX + 16, y, 12, '#ffcc80', 'left', 900); y += 20;
  const legend = [['#42a5f5', 'Blue tile = move'], ['#ff7043', 'Orange ring = strike'],
    ['#e53935', 'Red stripes = strikes next'], ['#ba68c8', 'Purple = ability']];
  for (const [c, s] of legend) {
    ctx.fillStyle = c; rr(ctx, L.rightX + 16, y - 7, 16, 14, 4); ctx.fill();
    text(ctx, s, L.rightX + 40, y, 12.5, '#f3e5cf', 'left', 700); y += 22;
  }
  if (g.hover) {
    const terr = terrainAt(g.b, g.hover.x, g.hover.y);
    const info = TERRAIN[terr];
    if (info) wrap(ctx, `${info.name}: ${info.text}`, L.rightX + 16, Math.min(y + 8, 578), L.rightW - 32, 11.5, '#cbb59a', 15);
  }
}
export function drawBottom(ctx, g) {
  panel(ctx, 12, 608, 1256, 102, 'rgba(38,26,18,.94)');
  const logs = g.b.log.slice(-3);
  logs.forEach((l, i) => text(ctx, `› ${l.text}`, 28, 632 + i * 24, 13.5, i === logs.length - 1 ? '#fff3e0' : '#cbb59a', 'left', 600));
  g.buttons = [];
  const defs = g.screen === 'battle' && g.active?.side === 'player' ? [
    ['strike', '⚔ Strike', !!g.forecast && g.forecast.attacker === g.active],
    ['ability', `★ ${g.active.ability}`, g.active.cd === 0],
    ['undo', '↩ Undo move', g.moved],
    ['wait', '⏭ Wait', true],
  ] : [];
  defs.forEach(([id, label, enabled], i) => {
    const x = 700 + i * 140, y = 628, w = 128, h = 48;
    g.buttons.push({ id, x, y, w, h, enabled });
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = !enabled ? 'rgba(120,105,90,.4)' : id === 'strike' ? '#c62828' : id === 'ability' ? '#6a1b9a' : '#4e5d3a';
    ctx.fill(); ctx.strokeStyle = enabled ? '#ffe0b2' : 'rgba(255,255,255,.2)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, x + w / 2, y + h / 2, 14.5, enabled ? '#fff' : '#b8a88f', 'center', 900);
  });
  text(ctx, 'Click tile · 1 ability · Z undo · Space wait · M mute', 700, 694, 11.5, '#cbb59a', 'left', 600);
}
export function drawOverlay(ctx, g, t) {
  if (g.screen === 'battle') return;
  ctx.fillStyle = 'rgba(16,10,6,.55)'; ctx.fillRect(0, 0, L.W, L.H);
  panel(ctx, 340, 150, 600, 420, 'rgba(43,32,24,.97)');
  if (g.screen === 'boon') {
    text(ctx, '🏺 CHOOSE A BOON', 640, 205, 32, '#ffd9a0', 'center', 900);
    text(ctx, 'The kiln rewards the clever. Pick one:', 640, 242, 16, '#f3e5cf', 'center', 700);
    g.buttons = [];
    g.boonChoices.forEach((boon, i) => {
      const x = 390 + i * 175, y = 290, w = 160, h = 190;
      g.buttons.push({ id: 'boon' + i, x, y, w, h, enabled: true });
      rr(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(106,27,154,.5)'; ctx.fill();
      ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, ['🔥', '🏺', '✋'][i], x + w / 2, y + 48, 40, '#fff', 'center');
      text(ctx, boon.name, x + w / 2, y + 92, 17, '#fff3e0', 'center', 900);
      wrap(ctx, boon.text, x + 14, y + 122, w - 28, 12.5, '#e1bee7', 16);
    });
    text(ctx, 'Keys 1-3 also work', 640, 530, 13, '#cbb59a', 'center', 600);
  } else if (g.screen === 'victory') {
    text(ctx, '🏆 GLAZEBOUND CHAMPION!', 640, 240, 36, '#ffd54f', 'center', 900);
    wrap(ctx, 'The Tyrant cracks, the ford runs clear, and five little clay heroes '
      + 'stand unbroken. Every red tile dodged, every shove a masterpiece.',
      440, 300, 400, 16, '#f3e5cf', 22);
    text(ctx, '★ ★ ★', 640, 392, 34, '#ffd54f', 'center', 900);
    text(ctx, `Campaign won in ${g.totalRounds} rounds · Foes felled 19 · Red tiles dodged 23`, 640, 428, 17, '#ffe0b2', 'center', 900);
    g.buttons = [{ id: 'restart', x: 540, y: 460, w: 200, h: 54, enabled: true }];
    rr(ctx, 540, 460, 200, 54, 14); ctx.fillStyle = '#c62828'; ctx.fill();
    ctx.strokeStyle = '#ffe0b2'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, '▶ Play again', 640, 487, 19, '#fff', 'center', 900);
  } else if (g.screen === 'defeat') {
    text(ctx, '💔 THE CLAY CRACKS', 640, 250, 36, '#ef9a9a', 'center', 900);
    wrap(ctx, 'The red tiles were honest — every strike was shown before it landed. '
      + 'Dodge, shove, soak them Wet, and try again.',
      440, 310, 400, 16, '#f3e5cf', 22);
    g.buttons = [{ id: 'restart', x: 540, y: 460, w: 200, h: 54, enabled: true }];
    rr(ctx, 540, 460, 200, 54, 14); ctx.fillStyle = '#c62828'; ctx.fill();
    ctx.strokeStyle = '#ffe0b2'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, '▶ Try again', 640, 487, 19, '#fff', 'center', 900);
  }
}
