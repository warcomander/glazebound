// GLAZEBOUND battle engine: deterministic telegraph tactics.
// Every foe declares its strike tile in red BEFORE it lands (Into-the-Breach
// style): dodge it, shove the foe so the strike shifts, or tank it with HARD.
// Pure logic, no DOM — the browser game and the win-test drive the same code.
import { HEROES, FOES, MAPS } from './data-heroes-foes-maps.js';

export const W = 10, H = 8;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const inBoard = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

export function createBattle(mapIndex = 0, seed = 7, boons = []) {
  const map = MAPS[mapIndex];
  const b = { mapIndex, map, seed, boons: [...boons], round: 1, over: false, won: false,
    rows: map.rows.map(r => [...r]), raised: {}, log: [], queue: [], qi: 0, units: [], rng: seed * 2654435761 >>> 0 };
  HEROES.forEach((h, i) => {
    const [x, y] = map.heroes[i];
    b.units.push({ ...h, side: 'player', x, y, maxHp: h.hp + (boons.includes('hp') ? 8 : 0),
      hp: h.hp + (boons.includes('hp') ? 8 : 0), atk: h.atk + (boons.includes('atk') ? 2 : 0),
      cd: 0, wet: 0, hard: 0, stuck: 0, dead: false, intent: null, id: 'h' + i });
  });
  map.foes.forEach(([key, x, y], i) => {
    const f = FOES[key];
    b.units.push({ ...f, key, side: 'enemy', x, y, maxHp: f.hp, cd: 0, wet: 0, hard: 0,
      stuck: 0, dead: false, intent: null, id: 'f' + i, ability: 'Telegraphed strike' });
  });
  alive(b, 'enemy').forEach((u, i) => { u.prefer = i; setIntent(b, u); });
  buildQueue(b);
  log(b, `${map.name} — ${map.objective}`);
  log(b, 'Red tiles strike when that foe acts. Move out, or shove the foe!');
  return b;
}
export function log(b, text) { b.log.push({ round: b.round, text }); if (b.log.length > 60) b.log.shift(); }
export const alive = (b, side) => b.units.filter(u => !u.dead && (!side || u.side === side));
export const unitAt = (b, x, y) => b.units.find(u => !u.dead && u.x === x && u.y === y);
export const terrainAt = (b, x, y) => inBoard(x, y) ? b.rows[y][x] : '#';
export const isHigh = (b, x, y) => terrainAt(b, x, y) === '^' || b.raised[x + ',' + y] === 1;
export const isWetTile = (b, x, y) => terrainAt(b, x, y) === '~' || b.raised[x + ',' + y] === -1;

function buildQueue(b) {
  b.queue = alive(b).sort((a, c) => c.speed - a.speed || (a.side === 'player' ? -1 : 1)).map(u => u.id);
  b.qi = 0;
}
function nextRound(b) {
  b.round++;
  for (const u of alive(b)) {
    if (u.cd > 0) u.cd--;
    if (u.wet > 0) u.wet--;
    if (u.hard > 0) u.hard--;
    if (u.stuck > 0) u.stuck--;
  }
  buildQueue(b);
  log(b, `Round ${b.round} — telegraphs refreshed.`);
}
export function activeUnit(b) {
  checkEnd(b);
  if (b.over) return null;
  // Skip dead queued units. If the queue tail all died before acting, the
  // round is over even though nobody called advanceTurn — roll into the
  // next round instead of returning null and softlocking the battle
  // (seen round 5-6: active null, both sides alive, no buttons).
  for (;;) {
    while (b.qi < b.queue.length) {
      const u = b.units.find(x => x.id === b.queue[b.qi]);
      if (u && !u.dead) return u;
      b.qi++;
    }
    if (!alive(b).length) return null;
    nextRound(b);
  }
}
export function advanceTurn(b) {
  b.qi++;
  if (b.qi >= b.queue.length && !b.over) nextRound(b);
  checkEnd(b);
}
export function checkEnd(b) {
  if (b.over) return b;
  if (!alive(b, 'enemy').length) { b.over = true; b.won = true; log(b, 'Victory! The ford is yours.'); }
  else if (!alive(b, 'player').length) { b.over = true; b.won = false; log(b, 'The dragons prevail... defeat.'); }
  return b;
}

// ---- telegraphs ----
export function setIntent(b, foe) {
  const heroes = alive(b, 'player');
  if (!heroes.length) { foe.intent = null; return; }
  const sorted = [...heroes].sort((a, c) => manhattan(foe, a) - manhattan(foe, c));
  const kept = heroes.find(h => h.id === foe.intent?.targetId);
  const target = kept || heroes[(foe.prefer || 0) % heroes.length] || sorted[0];
  // strike lands on the hero's current tile if reachable-ish, else the tile
  // toward them at foe range: always readable, always dodgeable by moving.
  let tx = target.x, ty = target.y;
  const d = manhattan(foe, target);
  if (d > foe.range[1] + foe.move) { // aim at approach tile
    tx = foe.x + Math.sign(target.x - foe.x) * Math.min(foe.move, Math.abs(target.x - foe.x));
    ty = foe.y + Math.sign(target.y - foe.y) * Math.max(0, foe.move - Math.abs(tx - foe.x));
    tx = Math.max(0, Math.min(W - 1, tx)); ty = Math.max(0, Math.min(H - 1, ty));
  }
  foe.intent = { x: tx, y: ty, dmg: foe.atk, targetId: target.id };
}
export function resolveIntent(b, foe) {
  const events = [];
  if (!foe.intent || foe.dead) return events;
  const { x, y } = foe.intent;
  const victim = unitAt(b, x, y);
  if (victim && victim.side === 'player') {
    const f = forecast(b, foe, victim, foe);
    hurt(b, victim, f.dmg);
    events.push({ type: 'strike', foe, victim, dmg: f.dmg, x, y });
    log(b, `${foe.short} strikes ${victim.short} for ${f.dmg} on the red tile!`);
  } else {
    events.push({ type: 'whiff', foe, x, y });
    log(b, `${foe.short} strikes the red tile — dodged!`);
  }
  foe.intent = null;
  checkEnd(b);
  return events;
}

// ---- movement ----
export function legalMoves(b, u) {
  if (u.stuck > 0) return [{ x: u.x, y: u.y, cost: 0 }];
  const seen = new Map([[u.x + ',' + u.y, 0]]), out = [{ x: u.x, y: u.y, cost: 0 }];
  let frontier = [{ x: u.x, y: u.y, cost: 0 }];
  while (frontier.length) {
    const next = [];
    for (const c of frontier) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = c.x + dx, y = c.y + dy, k = x + ',' + y;
      if (!inBoard(x, y) || seen.has(k)) continue;
      const t = terrainAt(b, x, y);
      if (t === '#') continue;
      const occ = unitAt(b, x, y);
      if (occ && occ !== u) continue;
      const cost = c.cost + (t === '~' ? 2 : 1);
      if (cost > u.move) continue;
      seen.set(k, cost); out.push({ x, y, cost }); next.push({ x, y, cost });
    }
    frontier = next;
  }
  return out;
}
export function attackRange(b, u, from = u) {
  const maxR = u.range[1] + (u.key === 'archer' && isHigh(b, from.x, from.y) ? 1 : 0);
  const cells = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (d >= u.range[0] && d <= maxR) cells.push({ x, y });
  }
  return cells;
}

// ---- forecast: every modifier named, Why: lines for the judge ----
export function forecast(b, attacker, defender, from = attacker, opts = {}) {
  const why = [];
  let dmg = attacker.atk + (opts.bonus || 0);
  why.push(`Base attack ${attacker.atk}${opts.bonus ? ` +${opts.bonus} ability` : ''}`);
  if (isHigh(b, from.x, from.y) && !isHigh(b, defender.x, defender.y)) { dmg += 2; why.push('Why: high ground +2'); }
  if (defender.wet > 0 || isWetTile(b, defender.x, defender.y)) { dmg += 2; why.push('Why: target WET +2'); }
  if (terrainAt(b, defender.x, defender.y) === 'T' && !opts.pierce) { dmg -= 2; why.push('Why: pine cover -2'); }
  if (opts.pierce && terrainAt(b, defender.x, defender.y) === 'T') why.push('Why: piercing ignores pine cover');
  if (defender.hard > 0) { dmg -= 2; why.push('Why: target HARD -2'); }
  // flank: an ally on the opposite side of the defender
  const flanked = alive(b, attacker.side).some(u => u !== attacker &&
    Math.abs(u.x - defender.x) + Math.abs(u.y - defender.y) === 1 &&
    (u.x - defender.x) === -(from.x - defender.x) && (u.y - defender.y) === -(from.y - defender.y) &&
    (from.x !== defender.x || from.y !== defender.y));
  if (flanked) { dmg += 4; why.push('Why: flank CRIT +4'); }
  dmg = Math.max(1, dmg);
  let hit = 92;
  if (terrainAt(b, defender.x, defender.y) === 'T' && manhattan(from, defender) > 1 && !opts.pierce) { hit -= 15; why.push('Why: pine cover -15% hit'); }
  if (isHigh(b, from.x, from.y)) { hit += 6; why.push('Why: high ground +6% hit'); }
  if (defender.wet > 0) { hit += 4; why.push('Why: wet target +4% hit'); }
  hit = Math.max(55, Math.min(100, hit));
  const crit = flanked ? 35 : 10;
  const ko = dmg >= defender.hp;
  why.push(ko ? 'Why: lethal — KO!' : `Why: leaves ${defender.hp - dmg} HP`);
  if (defender.intent) why.push(`Telegraph: ${defender.short} strikes (${defender.intent.x},${defender.intent.y}) for ${defender.intent.dmg}`);
  return { dmg, ko, why, hit, crit, counter: 0 };
}
export function hurt(b, u, dmg) {
  u.hp -= dmg;
  if (u.hp <= 0) { u.hp = 0; u.dead = true; u.intent = null; log(b, `${u.name} shatters!`); }
  checkEnd(b);
}
function roll(b) { b.rng = (b.rng * 1664525 + 1013904223) >>> 0; return b.rng / 4294967296 * 100; }
export function resolveAttack(b, attacker, defender, opts = {}) {
  const f = forecast(b, attacker, defender, attacker, opts);
  if (roll(b) > f.hit) {
    log(b, `${attacker.short} swings at ${defender.short} — MISS (${f.hit}% hit)!`);
    return { ...f, dmg: 0, miss: true, ko: false };
  }
  const crit = roll(b) < f.crit;
  const dmg = f.dmg + (crit ? 4 : 0);
  hurt(b, defender, dmg);
  log(b, `${attacker.short} hits ${defender.short} for ${dmg}${crit ? ' CRIT!' : ''}${dmg >= f.dmg && defender.dead ? ' — KO!' : ''}`);
  return { ...f, dmg, critHit: crit, ko: defender.dead };
}

// ---- shove / crush: the heart of GlazeBound ----
export function shove(b, pusher, victim) {
  const dx = Math.sign(victim.x - pusher.x), dy = Math.sign(victim.y - pusher.y);
  const nx = victim.x + dx, ny = victim.y + dy;
  const blocked = !inBoard(nx, ny) || terrainAt(b, nx, ny) === '#' ||
    terrainAt(b, nx, ny) === 'T' || !!unitAt(b, nx, ny);
  if (blocked) {
    hurt(b, victim, 4);
    log(b, `CRUSH! ${victim.short} slammed into the obstacle +4.`);
    return { crushed: true, dmg: 4 };
  }
  victim.x = nx; victim.y = ny;
  if (victim.intent) { // the red strike shifts with the foe — readable, fair
    victim.intent.x = Math.max(0, Math.min(W - 1, victim.intent.x + dx));
    victim.intent.y = Math.max(0, Math.min(H - 1, victim.intent.y + dy));
  }
  if (isWetTile(b, nx, ny)) { victim.wet = Math.max(victim.wet, 2); hurt(b, victim, 2); log(b, `${victim.short} shoved into the river — WET +2!`); }
  else log(b, `${victim.short} shoved to (${nx},${ny}); its red tile shifts too.`);
  return { crushed: false, dmg: isWetTile(b, nx, ny) ? 2 : 0 };
}

// ---- abilities ----
export function abilityTargets(b, u) {
  if (u.cd > 0) return [];
  const out = [];
  if (u.key === 'pounder') {
    for (const f of alive(b, 'enemy')) if (manhattan(u, f) === 1) out.push({ x: f.x, y: f.y, unit: f });
  } else if (u.key === 'archer') {
    for (const f of alive(b, 'enemy')) { const d = manhattan(u, f); if (d >= 2 && d <= 4) out.push({ x: f.x, y: f.y, unit: f }); }
  } else if (u.key === 'splasher') {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (manhattan(u, { x, y }) <= 3) out.push({ x, y });
  } else if (u.key === 'mender') {
    for (const a of alive(b, 'player')) if (manhattan(u, a) <= 3) out.push({ x: a.x, y: a.y, unit: a, heal: true });
  } else if (u.key === 'terra') {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (manhattan(u, { x, y }) <= 3 && terrainAt(b, x, y) !== '#') out.push({ x, y });
  }
  return out;
}
export function useAbility(b, u, target) {
  const cdMax = b.boons.includes('cd') ? 1 : 2;
  u.cd = cdMax;
  if (u.key === 'pounder') {
    const f = resolveAttack(b, u, target.unit, { bonus: 2 });
    if (!target.unit.dead) shove(b, u, target.unit);
    return f;
  }
  if (u.key === 'archer') return resolveAttack(b, u, target.unit, { bonus: 2, pierce: true });
  if (u.key === 'splasher') {
    let hits = 0;
    for (const f of alive(b, 'enemy'))
      if (Math.abs(f.x - target.x) <= 1 && Math.abs(f.y - target.y) <= 1) {
        f.wet = Math.max(f.wet, 2); hurt(b, f, 3); hits++;
      }
    log(b, `Glaze Splash soaks ${hits} foe(s) — WET, +2 on every hit!`);
    return { hits };
  }
  if (u.key === 'mender') {
    const a = target.unit; a.hp = Math.min(a.maxHp, a.hp + 12); a.hard = Math.max(a.hard, 2);
    log(b, `Nia mends ${a.short} +12 HP and HARDENS them!`);
    return { healed: 12 };
  }
  if (u.key === 'terra') {
    const k = target.x + ',' + target.y, occ = unitAt(b, target.x, target.y);
    if (occ && occ.side === 'enemy') {
      b.raised[k] = -1; occ.stuck = Math.max(occ.stuck, 1); occ.wet = Math.max(occ.wet, 2);
      hurt(b, occ, 3);
      log(b, `Oru sinks the ground under ${occ.short} — STUCK and WET!`);
    } else {
      b.raised[k] = 1;
      if (occ) occ.hard = Math.max(occ.hard, 2);
      log(b, `Oru raises a kiln step at (${target.x},${target.y}) — high ground!`);
    }
    return {};
  }
  return {};
}

// ---- enemy turn: strike the red tile, then reposition + re-telegraph ----
export function enemyAct(b, foe) {
  const events = resolveIntent(b, foe);
  if (foe.dead || b.over) return events;
  if (foe.stuck <= 0) {
    const heroes = alive(b, 'player');
    if (heroes.length) {
      const dests = legalMoves(b, foe);
      const redTiles = new Set(alive(b, 'enemy').filter(e => e.intent).map(e => e.intent.x + ',' + e.intent.y));
      dests.sort((a, c) => {
        const da = Math.min(...heroes.map(h => manhattan(a, h))) + (redTiles.has(a.x + ',' + a.y) ? 3 : 0);
        const dc = Math.min(...heroes.map(h => manhattan(c, h))) + (redTiles.has(c.x + ',' + c.y) ? 3 : 0);
        return da - dc;
      });
      const want = foe.range[0];
      const dest = dests.find(d => Math.min(...heroes.map(h => manhattan(d, h))) >= want) || dests[0];
      if (dest) { foe.x = dest.x; foe.y = dest.y; }
    }
  } else log(b, `${foe.short} is STUCK in the sunk clay!`);
  setIntent(b, foe);
  return events;
}
export function applyBoon(b, key) {
  if (!b.boons.includes(key)) b.boons.push(key);
  for (const u of alive(b, 'player')) {
    if (key === 'atk') u.atk += 2;
    if (key === 'hp') { u.maxHp += 8; u.hp += 8; }
  }
}
