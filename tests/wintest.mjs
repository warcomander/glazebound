// Win-test: greedy auto-player must WIN all 3 maps; telegraph/shove/crush/
// wet/forecast-Why/stuck mechanics must behave. Pure engine, no DOM.
import { createBattle, activeUnit, advanceTurn, legalMoves, forecast, resolveAttack,
  abilityTargets, useAbility, enemyAct, alive, unitAt, manhattan, checkEnd, shove }
  from '../game/src/battle-engine-telegraph.js';

let checks = 0, failures = 0;
const ok = (c, label) => { checks++; if (!c) { failures++; console.log('FAIL', label); } };

function heroAct(b, hero) {
  // dodge red tiles first if standing on one and a safe move exists
  const red = new Set(alive(b, 'enemy').filter(e => e.intent).map(e => e.intent.x + ',' + e.intent.y));
  const moves = legalMoves(b, hero);
  if (hero.cd === 0) {
    const targets = abilityTargets(b, hero);
    if (hero.key === 'splasher') {
      let best = null, bn = 0;
      for (const t of targets) {
        const n = alive(b, 'enemy').filter(f => Math.abs(f.x - t.x) <= 1 && Math.abs(f.y - t.y) <= 1).length;
        if (n > bn) { bn = n; best = t; }
      }
      if (bn >= 2) { useAbility(b, hero, best); return; }
    }
    if (hero.key === 'pounder' || hero.key === 'archer') {
      const t = targets.sort((a, c) => a.unit.hp - c.unit.hp)[0];
      if (t) { useAbility(b, hero, t); return; }
    }
    if (hero.key === 'mender') {
      const hurt = targets.filter(t => t.unit.hp < t.unit.maxHp - 6)[0];
      if (hurt) { useAbility(b, hero, hurt); return; }
    }
    if (hero.key === 'terra') {
      const foe = alive(b, 'enemy').sort((a, c) => manhattan(hero, a) - manhattan(hero, c))[0];
      if (foe && manhattan(hero, foe) <= 3) { useAbility(b, hero, { x: foe.x, y: foe.y }); return; }
    }
  }
  let best = null;
  for (const dest of moves) for (const foe of alive(b, 'enemy')) {
    const d = manhattan(dest, foe);
    if (d < hero.range[0] || d > hero.range[1]) continue;
    const f = forecast(b, hero, foe, dest);
    const score = f.dmg + (f.ko ? 60 : 0) - (red.has(dest.x + ',' + dest.y) ? 25 : 0);
    if (!best || score > best.score) best = { dest, foe, score };
  }
  if (best) { hero.x = best.dest.x; hero.y = best.dest.y; resolveAttack(b, hero, best.foe); return; }
  const foes = alive(b, 'enemy'); if (!foes.length) return;
  const dests = moves.sort((a, c) =>
    (Math.min(...foes.map(f => manhattan(a, f))) + (red.has(a.x + ',' + a.y) ? 4 : 0)) -
    (Math.min(...foes.map(f => manhattan(c, f))) + (red.has(c.x + ',' + c.y) ? 4 : 0)));
  if (dests.length) { hero.x = dests[0].x; hero.y = dests[0].y; }
}
function playMap(mapIndex, boons) {
  const b = createBattle(mapIndex, 7, boons);
  let guard = 0;
  while (!b.over && guard++ < 1200) {
    const u = activeUnit(b);
    if (!u) { advanceTurn(b); continue; }
    if (u.side === 'player') heroAct(b, u); else enemyAct(b, u);
    checkEnd(b);
    if (!b.over) advanceTurn(b);
  }
  return b;
}
for (const boons of [[], ['atk'], ['hp'], ['atk', 'hp', 'cd']]) {
  let allBoons = [...boons];
  for (let m = 0; m < 3; m++) {
    const b = playMap(m, allBoons);
    ok(b.won, `map ${m + 1} won with boons [${allBoons}] (round ${b.round}, heroes ${alive(b, 'player').length})`);
    if (m === 0 && !allBoons.includes('atk')) allBoons.push('atk');
    if (m === 1 && !allBoons.includes('hp')) allBoons.push('hp');
  }
}
// mechanics
{
  const b = createBattle(0, 7, []);
  ok(alive(b, 'enemy').every(e => e.intent), 'telegraphs set from round 1');
  ok(alive(b, 'enemy').length >= 5, 'battle 1 has 5+ foes');
  const pella = b.units[0], foe = alive(b, 'enemy')[0];
  const f = forecast(b, pella, foe);
  ok(f.why.some(w => w.startsWith('Why:')), 'forecast names Why modifiers');
  ok(f.hit >= 55 && f.hit <= 100 && f.crit >= 10 && f.counter === 0, 'forecast hit/crit/counter');
  // shove shifts intent
  foe.x = pella.x + 1; foe.y = pella.y; foe.intent = { x: pella.x, y: pella.y, dmg: foe.atk };
  const ix = foe.intent.x;
  shove(b, pella, foe);
  ok(foe.x === pella.x + 2 && foe.intent.x === ix + 1, 'shove moves foe and shifts red tile');
  // crush into pine
  const b2 = createBattle(0, 7, []);
  const p2 = b2.units[0], f2 = alive(b2, 'enemy')[0];
  // find a pine tile
  let pine = null;
  for (let y = 0; y < 8 && !pine; y++) for (let x = 1; x < 10; x++) if (b2.rows[y][x] === 'T') { pine = { x, y }; break; }
  f2.x = pine.x - 1; f2.y = pine.y; p2.x = pine.x - 2; p2.y = pine.y;
  const hpBefore = f2.hp; const res = shove(b2, p2, f2);
  ok(res.crushed && f2.hp === hpBefore - 4, 'crush into pine +4');
  // wet bonus in forecast
  const b3 = createBattle(0, 7, []);
  const f3 = alive(b3, 'enemy')[0]; f3.wet = 2;
  const fw = forecast(b3, b3.units[0], f3);
  ok(fw.why.some(w => w.includes('WET')), 'wet modifier in forecast Why');
  // terra sink -> stuck
  const b4 = createBattle(0, 7, []);
  const oru = b4.units.find(u => u.key === 'terra'), f4 = alive(b4, 'enemy')[0];
  f4.x = oru.x + 1; f4.y = oru.y;
  useAbility(b4, oru, { x: f4.x, y: f4.y });
  ok(f4.stuck > 0 && f4.wet > 0, 'sink makes foe stuck+wet');
  // dodge: hero leaves red tile, strike whiffs
  const b5 = createBattle(0, 7, []);
  const foe5 = alive(b5, 'enemy')[0], hero5 = b5.units[0];
  foe5.intent = { x: hero5.x, y: hero5.y, dmg: foe5.atk };
  hero5.x += 2;
  const hp5 = hero5.hp; enemyAct(b5, foe5);
  ok(hero5.hp === hp5, 'dodging red tile avoids strike');
}
// regression: queue tail dies before acting (round 5-6 softlock) —
// activeUnit must roll into the next round, never return null mid-battle
{
  const b = createBattle(0, 7, []);
  b.round = 5;
  b.qi = b.queue.length - 1;
  const last = b.units.find(u => u.id === b.queue[b.qi]);
  last.dead = true; last.hp = 0; last.intent = null;
  const u = activeUnit(b);
  ok(!!u && !u.dead && !b.over, 'softlock: dead queue tail rolls to next round, active not null');
  ok(b.round === 6, 'softlock: round advanced 5 -> 6');
  // every queued unit dead but both sides still alive off-queue is impossible
  // (queue holds all alive), so also: kill all but one hero + one foe mid-queue
  const b2 = createBattle(1, 7, []);
  const hero = alive(b2, 'player')[0], foe = alive(b2, 'enemy')[0];
  for (const x of b2.units) if (x !== hero && x !== foe) { x.dead = true; x.hp = 0; x.intent = null; }
  b2.qi = b2.queue.length; // queue exhausted entirely
  const u2 = activeUnit(b2);
  ok(!!u2 && (u2 === hero || u2 === foe), 'softlock: exhausted queue rebuilds with survivors');
}
console.log(`wintest: ${checks} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
