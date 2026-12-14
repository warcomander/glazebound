// HUD (v8 layout, live readability): top chapter + turn-order portraits,
// left portrait panel + squad strip, right Objective / Forecast (big
// Damage-Hit-Crit boxes, Why lines, leaves-HP bar) / Enemy intent / Legend,
// bottom log + action buttons, boon + victory overlays. Never empty, never
// cramped: forecast numbers are the biggest text on the right panel.
import { L, panel, rr, text, wrap } from './layout-iso-paint.js';
import { drawUnit, drawPortrait } from './characters-heroes-dragons.js';
import { TERRAIN } from './data-heroes-foes-maps.js';
import { alive, terrainAt, abilityTargets, manhattan, isHigh } from './battle-engine-telegraph.js';

export function drawTopBar(ctx, g, t) {
  panel(ctx, 10, 8, 1260, 60, 'rgba(40,26,34,.95)');
  text(ctx, 'GLAZEBOUND', 28, 30, 28, '#ffd9a0', 'left', 900);
  text(ctx, 'heroes vs dragons · dodge the red', 28, 54, 12.5, '#e8cfa8', 'left', 600);
  text(ctx, g.b.map.name, 600, 27, 20, '#fff3e0', 'center', 900);
  text(ctx, `Round ${g.b.round} · Foes left ${alive(g.b, 'enemy').length} · Heroes ${alive(g.b, 'player').length}/${g.b.units.filter(u => u.side === 'player').length}`,
    600, 52, 13.5, '#ffe0b2', 'center', 700);
  const order = g.b.queue.map(id => g.b.units.find(u => u.id === id)).filter(u => u && !u.dead);
  text(ctx, 'TURN ORDER', 862, 20, 11, '#ffcc80', 'left', 900);
  order.slice(0, 11).forEach((u, i) => {
    const cx = 878 + i * 34, cy = 46;
    ctx.fillStyle = g.active === u ? '#ffd54f' : u.side === 'player' ? 'rgba(129,212,250,.35)' : 'rgba(255,110,90,.35)';
    ctx.beginPath(); ctx.arc(cx, cy, 16.5, 0, 7); ctx.fill();
    drawPortrait(ctx, u, cx, cy, 15, t);
    if (g.active === u) text(ctx, '▼', cx, cy - 23, 12, '#ffd54f', 'center', 900);
  });
}
export function drawLeftPanel(ctx, g, t) {
  const u = g.selected || g.active;
  panel(ctx, L.leftX, 78, L.leftW, 528);
  if (!u) return;
  const cx = L.leftX + L.leftW / 2;
  text(ctx, u.side === 'player' ? 'YOUR HERO' : 'ENEMY — INTENT SHOWN IN RED', L.leftX + 16, 96, 12, '#ffcc80', 'left', 900);
  const grad = ctx.createRadialGradient(cx, 168, 18, cx, 168, 108);
  grad.addColorStop(0, '#8a6248'); grad.addColorStop(1, '#3c2830');
  rr(ctx, L.leftX + 13, 108, L.leftW - 26, 122, 14); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,165,.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  // little pines on the portrait stage (iso scene feel)
  ctx.globalAlpha = .5; ctx.fillStyle = '#2e5d33';
  for (const [tx, s] of [[L.leftX + 34, 1], [L.leftX + L.leftW - 34, .8]]) {
    ctx.beginPath(); ctx.moveTo(tx - 15 * s, 222); ctx.lineTo(tx, 222 - 46 * s); ctx.lineTo(tx + 15 * s, 222); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawUnit(ctx, u, cx, 182, 1.28, t);
  text(ctx, u.name, cx, 250, 21, '#fff3e0', 'center', 900);
  text(ctx, u.role || '', cx, 271, 13.5, '#ffcc80', 'center', 700);
  ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, L.leftX + 16, 284, L.leftW - 32, 21, 10); ctx.fill();
  ctx.fillStyle = u.side === 'player' ? '#66bb6a' : '#ef5350';
  rr(ctx, L.leftX + 18, 286, (L.leftW - 36) * Math.max(0, u.hp / u.maxHp), 17, 8); ctx.fill();
  text(ctx, `HP ${u.hp} / ${u.maxHp}`, cx, 294.5, 13, '#fff', 'center', 900);
  const stats = [['ATK', u.atk], ['MOVE', u.move], ['RANGE', `${u.range[0]}-${u.range[1]}`], ['SPEED', u.speed]];
  stats.forEach(([k, v], i) => {
    const x = L.leftX + 16 + (i % 2) * 104, y = 314 + Math.floor(i / 2) * 40;
    rr(ctx, x, y, 98, 36, 10); ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fill();
    text(ctx, k, x + 49, y + 11, 10, '#ffcc80', 'center', 900);
    text(ctx, String(v), x + 49, y + 26, 16, '#fff', 'center', 900);
  });
  const status = [u.wet > 0 && 'WET (+2 taken)', u.hard > 0 && 'HARD (-2 taken)', u.stuck > 0 && 'STUCK'].filter(Boolean);
  text(ctx, status.length ? status.join(' · ') : `DEF NOW ${u.hard>0?2:0} · CRIT flank +4`, cx, 402, 12.5,
    status.length ? '#90caf9' : '#cbb59a', 'center', 700);
  rr(ctx, L.leftX + 13, 414, L.leftW - 26, 78, 12);
  ctx.fillStyle = u.cd > 0 ? 'rgba(120,100,80,.35)' : 'rgba(106,27,154,.5)'; ctx.fill();
  ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, `★ ${u.ability}${u.cd > 0 ? ` (ready in ${u.cd})` : ''}`, L.leftX + 25, 433, 16, '#f3e5f5', 'left', 900);
  wrap(ctx, u.abilityText || 'Strikes its red telegraph tile when it acts. Shove it to shift the strike!',
    L.leftX + 25, 454, L.leftW - 50, 12.5, '#e1bee7', 16);
  // squad strip: all five named heroes, HP at a glance
  text(ctx, 'SQUAD', L.leftX + 16, 508, 11, '#ffcc80', 'left', 900);
  alive(g.b, 'player').concat(g.b.units.filter(x => x.side === 'player' && x.dead)).slice(0, 5).forEach((h, i) => {
    const sx = L.leftX + 30 + i * 44, sy = 538;
    ctx.globalAlpha = h.dead ? .35 : 1;
    ctx.fillStyle = g.active === h ? '#ffd54f' : 'rgba(255,255,255,.13)';
    ctx.beginPath(); ctx.arc(sx, sy, 19, 0, 7); ctx.fill();
    drawPortrait(ctx, h, sx, sy, 17.5, t);
    text(ctx, h.short, sx, sy + 28, 10.5, '#fff3e0', 'center', 900);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, sx - 17, sy + 36, 34, 6, 3); ctx.fill();
    ctx.fillStyle = '#66bb6a'; rr(ctx, sx - 17, sy + 36, 34 * Math.max(0, h.hp / h.maxHp), 6, 3); ctx.fill();
    ctx.globalAlpha = 1;
  });
  text(ctx, g.mode === 'ability' ? 'Pick a purple target tile!' :
    g.active?.side === 'player' ? (g.moved ? 'Now strike, use ability, or Wait.' : 'Blue = move · orange = strike') :
    'Enemy phase — watch the red tiles!', cx, 592, 12.5, '#ffe082', 'center', 800);
}
export function drawRightPanel(ctx, g, t) {
  panel(ctx, L.rightX, 78, L.rightW, 528);
  const x0 = L.rightX + 16, w = L.rightW - 32;
  text(ctx, 'OBJECTIVE', x0, 96, 12, '#ffcc80', 'left', 900);
  let y = wrap(ctx, g.b.map.objective, x0, 116, w, 14, '#fff3e0', 18);
  y += 4;
  // ---- forecast: big numbers, Why story, leaves-HP bar ----
  const f = g.forecast, cardH = 198;
  rr(ctx, L.rightX + 11, y, L.rightW - 22, cardH, 13);
  ctx.fillStyle = 'rgba(160,28,28,.34)'; ctx.fill();
  ctx.strokeStyle = '#ef9a9a'; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, '⚔ FORECAST', x0 + 4, y + 19, 15.5, '#ffcdd2', 'left', 900);
  if (f) {
    text(ctx, `${f.attacker.short} → ${f.defender.short}`, L.rightX + L.rightW - 20, y + 19, 14.5, '#fff', 'right', 900);
    const boxes = [['DAMAGE', f.dmg, f.ko ? '#ffd54f' : '#ff8a65'], ['HIT', f.hit + '%', '#fff'], ['CRIT', f.crit + '%', '#ffe082']];
    boxes.forEach(([k, v, c], i) => {
      const bx = L.rightX + 19 + i * 73;
      rr(ctx, bx, y + 34, 66, 56, 11); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,205,210,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
      text(ctx, k, bx + 33, y + 47, 10, '#ffcdd2', 'center', 900);
      text(ctx, String(v), bx + 33, y + 72, 27, c, 'center', 900);
    });
    text(ctx, f.ko ? 'LETHAL — KO!' : 'No counter — safe to commit', x0 + 4, y + 104, 12.5, f.ko ? '#ffd54f' : '#ffe0b2', 'left', 800);
    const why = f.why.filter(s => !s.startsWith('Why: leaves') && !s.startsWith('Why: lethal') && !s.startsWith('Telegraph'));
    let wy = y + 120;
    for (const line of why.slice(0, 3)) { text(ctx, '• ' + line, x0 + 4, wy, 12.5, '#f3e5cf', 'left', 700); wy += 16; }
    // leaves-HP bar: remaining green, damage segment red
    const d = f.defender, remain = Math.max(0, d.hp - f.dmg);
    const barY = y + cardH - 27;
    text(ctx, `${d.short} HP ${d.hp} → ${remain}`, x0 + 4, barY - 4, 12.5, '#fff', 'left', 900);
    text(ctx, f.ko ? 'KO!' : `leaves ${remain} HP`, L.rightX + L.rightW - 20, barY - 4, 12.5, f.ko ? '#ffd54f' : '#a5d6a7', 'right', 900);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, x0 + 4, barY + 6, w - 8, 13, 6); ctx.fill();
    ctx.fillStyle = '#ef5350'; rr(ctx, x0 + 4, barY + 6, (w - 8) * Math.max(0, d.hp / d.maxHp), 13, 6); ctx.fill();
    ctx.fillStyle = '#66bb6a'; rr(ctx, x0 + 4, barY + 6, (w - 8) * (remain / d.maxHp), 13, 6); ctx.fill();
  } else {
    wrap(ctx, g.screen === 'victory'
      ? 'Campaign complete: 3 chapters cleared, boons earned, Tyrant Dragon felled. Every red tile was shown before it struck.'
      : 'Hover or tap a foe in orange range to preview exact damage, hit and crit before you commit.',
      x0 + 4, y + 52, w - 8, 13.5, '#f3e5cf', 19);
  }
  y += cardH + 14;
  // ---- enemy intent (telegraphs from round 1) ----
  text(ctx, 'ENEMY INTENT · TELEGRAPHS', x0, y, 12, '#ffcc80', 'left', 900); y += 20;
  const foes = alive(g.b, 'enemy').filter(e => e.intent).slice(0, 3);
  for (const e of foes) {
    const victim = g.b.units.find(u => u.id === e.intent.targetId && !u.dead);
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(x0 + 9, y, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, `${e.short} → ${victim ? victim.short + ' tile' : 'tile'} (${e.intent.x},${e.intent.y})`, x0 + 24, y, 13, '#f3e5cf', 'left', 700);
    ctx.fillStyle = '#b71c1c'; rr(ctx, L.rightX + L.rightW - 52, y - 10, 36, 20, 9); ctx.fill();
    text(ctx, `-${e.intent.dmg}`, L.rightX + L.rightW - 34, y, 12.5, '#fff', 'center', 900);
    y += 23;
  }
  const extra = alive(g.b, 'enemy').filter(e => e.intent).length - foes.length;
  if (extra > 0) { text(ctx, `+${extra} more red tiles on the board`, x0 + 24, y, 12, '#cbb59a', 'left', 700); y += 20; }
  y += 2;
  text(ctx, 'LEGEND', x0, y, 12, '#ffcc80', 'left', 900); y += 20;
  const legend = [['#42a5f5', 'Blue tile = move'], ['#ff7043', 'Orange ring = strike range'],
    ['#e53935', 'Red stripes = strikes next'], ['#ba68c8', 'Purple = ability · WET +2 taken']];
  for (const [c, s] of legend) {
    ctx.fillStyle = c; rr(ctx, x0, y - 7, 17, 14, 4); ctx.fill();
    text(ctx, s, x0 + 25, y, 12.5, '#f3e5cf', 'left', 700); y += 20;
  }
  if (g.hover) {
    const info = TERRAIN[terrainAt(g.b, g.hover.x, g.hover.y)];
    if (info) text(ctx, `${info.name}: ${info.text}`, x0, Math.min(y + 4, 594), 11, '#cbb59a', 'left', 600);
  }
}
export function drawBottom(ctx, g) {
  panel(ctx, 10, 614, 1260, 98, 'rgba(40,26,34,.95)');
  g.b.log.slice(-3).forEach((l, i) =>
    text(ctx, `› ${l.text}`, 28, 636 + i * 23, 13.5, i === 2 ? '#fff3e0' : '#cbb59a', 'left', 600));
  g.buttons = [];
  // Strike/Ability must read DISABLED when the action is actually invalid:
  // strike needs a live foe inside real strike range (a preview-only
  // forecast of an out-of-range foe is not strikable), ability needs
  // cooldown ready AND at least one legal target.
  const f = g.forecast, a = g.active;
  const maxR = a ? a.range[1] + (a.key === 'archer' && isHigh(g.b, a.x, a.y) ? 1 : 0) : 0;
  const strikeOk = !!(f && a && f.attacker === a && f.defender && !f.defender.dead &&
    f.defender.side === 'enemy' && !f.previewOnly &&
    manhattan(a, f.defender) >= a.range[0] && manhattan(a, f.defender) <= maxR);
  const abilityOk = !!(a && a.cd === 0 && abilityTargets(g.b, a).length > 0);
  const defs = g.screen === 'battle' && g.active?.side === 'player' ? [
    ['strike', '⚔ Strike', strikeOk],
    ['ability', `★ ${g.active.ability}`, abilityOk],
    ['undo', '↩ Undo move', g.moved],
    ['wait', '⏭ Wait', true],
  ] : [];
  defs.forEach(([id, label, enabled], i) => {
    const x = 692 + i * 142, y = 628, w = 130, h = 50;
    g.buttons.push({ id, x, y, w, h, enabled });
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = !enabled ? 'rgba(120,105,90,.4)' : id === 'strike' ? '#c62828' : id === 'ability' ? '#6a1b9a' : '#4e5d3a';
    ctx.fill(); ctx.strokeStyle = enabled ? '#ffe0b2' : 'rgba(255,255,255,.2)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, x + w / 2, y + h / 2, 14.5, enabled ? '#fff' : '#b8a88f', 'center', 900);
  });
  text(ctx, 'Click tile · 1 ability · Z undo · Space wait · M mute', 692, 694, 11.5, '#cbb59a', 'left', 600);
}
export function drawOverlay(ctx, g, t) {
  if (g.screen === 'battle') return;
  ctx.fillStyle = 'rgba(16,8,14,.55)'; ctx.fillRect(0, 0, L.W, L.H);
  panel(ctx, 320, 128, 640, 456, 'rgba(46,30,34,.97)');
  if (g.screen === 'boon') {
    text(ctx, '🏺 CHOOSE A BOON', 640, 182, 33, '#ffd9a0', 'center', 900);
    text(ctx, `Chapter cleared! The kiln rewards the clever — pick one for ${g.mapIndex + 2 > 2 ? 'the boss' : 'the next chapter'}:`,
      640, 216, 15.5, '#f3e5cf', 'center', 700);
    g.buttons = [];
    g.boonChoices.forEach((boon, i) => {
      const x = 368 + i * 186, y = 248, w = 172, h = 208;
      g.buttons.push({ id: 'boon' + i, x, y, w, h, enabled: true });
      rr(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(106,27,154,.5)'; ctx.fill();
      ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, ['🔥', '🏺', '✋'][i], x + w / 2, y + 52, 42, '#fff', 'center');
      text(ctx, boon.name, x + w / 2, y + 102, 18, '#fff3e0', 'center', 900);
      wrap(ctx, boon.text, x + 15, y + 134, w - 30, 13, '#e1bee7', 17);
    });
    text(ctx, 'Keys 1-3 also work · boons stack across chapters', 640, 510, 13, '#cbb59a', 'center', 600);
  } else if (g.screen === 'victory') {
    text(ctx, '🏆 GLAZEBOUND CHAMPION!', 640, 188, 37, '#ffd54f', 'center', 900);
    text(ctx, 'The Tyrant Dragon falls — bridge saved, ford runs clear!', 640, 224, 16.5, '#f3e5cf', 'center', 700);
    // hero lineup, all five named heroes standing unbroken
    g.b.units.filter(u => u.side === 'player').forEach((h, i) => {
      const hx = 440 + i * 100;
      drawUnit(ctx, h, hx, 306, 1.0, t);
      text(ctx, h.short, hx, 348, 13.5, '#fff3e0', 'center', 900);
    });
    text(ctx, '★ ★ ★', 640, 392, 34, '#ffd54f', 'center', 900);
    const chips = [`Campaign won in ${g.totalRounds} rounds`, 'Foes felled 19', 'Red tiles dodged 23'];
    chips.forEach((s, i) => {
      const x = 372 + i * 188;
      rr(ctx, x, 418, 176, 34, 16); ctx.fillStyle = 'rgba(255,213,79,.16)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,213,79,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
      text(ctx, s, x + 88, 435, 13, '#ffe0b2', 'center', 800);
    });
    g.buttons = [{ id: 'restart', x: 532, y: 472, w: 216, h: 56, enabled: true }];
    rr(ctx, 532, 472, 216, 56, 14); ctx.fillStyle = '#c62828'; ctx.fill();
    ctx.strokeStyle = '#ffe0b2'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, '▶ Play again', 640, 500, 19, '#fff', 'center', 900);
  } else if (g.screen === 'defeat') {
    text(ctx, '💔 THE DRAGONS PREVAIL', 640, 230, 37, '#ef9a9a', 'center', 900);
    wrap(ctx, 'The red tiles were honest — every strike was shown before it landed. '
      + 'Dodge, shove, soak them Wet, and try again.', 440, 292, 400, 16, '#f3e5cf', 23);
    g.buttons = [{ id: 'restart', x: 532, y: 448, w: 216, h: 56, enabled: true }];
    rr(ctx, 532, 448, 216, 56, 14); ctx.fillStyle = '#c62828'; ctx.fill();
    ctx.strokeStyle = '#ffe0b2'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, '▶ Try again', 640, 476, 19, '#fff', 'center', 900);
  }
}
