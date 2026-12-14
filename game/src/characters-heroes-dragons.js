// Hand-drawn procedural characters: five chibi heroes with bodies, faces,
// hair, armour and oversized signature weapons facing right, and five
// dragons (wings, horns, tails, claws, belly scales) facing left.
// No blobs: every class reads from silhouette alone at board size.
import { rr, shade } from './layout-iso-paint.js';

const SKIN = { pounder:'#f2b183', archer:'#c68642', splasher:'#8d5524', terra:'#e0ac69', mender:'#ffdbac' };
const HAIR = { pounder:'#5b2d16', archer:'#20351f', splasher:'#10243e', terra:'#d9d9d9', mender:'#7b2d4e' };

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function poly(ctx, pts, fill, stroke = 'rgba(30,18,10,.45)', lw = 2) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function ball(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

function heroWeapon(ctx, u, hx, hy, s) {
  ctx.save(); ctx.lineCap = 'round';
  if (u.key === 'pounder') { // war hammer + round shield
    limb(ctx, hx, hy + 8*s, hx + 13*s, hy - 30*s, 6*s, '#6d4423');
    const g = ctx.createLinearGradient(hx, hy - 48*s, hx + 34*s, hy - 24*s);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(.5, '#e8a33d'); g.addColorStop(1, '#9c5a17');
    rr(ctx, hx + 1*s, hy - 48*s, 30*s, 22*s, 6*s); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,5,.65)'; ctx.lineWidth = 2.2*s; ctx.stroke();
    ctx.fillStyle = '#fff3c4'; rr(ctx, hx + 6*s, hy - 44*s, 20*s, 5*s, 2.5*s); ctx.fill();
    ball(ctx, hx + 16*s, hy - 37*s, 4*s, '#c62828');
  } else if (u.key === 'archer') { // tall recurve bow, nocked arrow
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5*s; ctx.beginPath();
    ctx.arc(hx + 4*s, hy - 14*s, 34*s, -1.28, 1.28); ctx.stroke();
    ctx.strokeStyle = '#fff8e1'; ctx.lineWidth = 1.8*s; ctx.beginPath();
    ctx.moveTo(hx + 4*s + 34*s*Math.cos(-1.28), hy - 14*s + 34*s*Math.sin(-1.28));
    ctx.lineTo(hx - 8*s, hy - 14*s);
    ctx.lineTo(hx + 4*s + 34*s*Math.cos(1.28), hy - 14*s + 34*s*Math.sin(1.28)); ctx.stroke();
    limb(ctx, hx - 12*s, hy - 14*s, hx + 30*s, hy - 14*s, 3*s, '#d7b98a');
    poly(ctx, [[hx+30*s,hy-14*s],[hx+20*s,hy-19*s],[hx+22*s,hy-14*s],[hx+20*s,hy-9*s]], '#eceff1');
    poly(ctx, [[hx-12*s,hy-14*s],[hx-20*s,hy-20*s],[hx-17*s,hy-14*s],[hx-20*s,hy-8*s]], '#e53935', null);
  } else if (u.key === 'splasher') { // wave staff with droplet orb
    limb(ctx, hx, hy + 12*s, hx + 9*s, hy - 34*s, 5.5*s, '#37474f');
    const g = ctx.createRadialGradient(hx + 6*s, hy - 52*s, 3*s, hx + 11*s, hy - 44*s, 17*s);
    g.addColorStop(0, '#e1f5fe'); g.addColorStop(.55, '#29b6f6'); g.addColorStop(1, '#01579b');
    ctx.beginPath();
    ctx.moveTo(hx + 11*s, hy - 66*s);
    ctx.bezierCurveTo(hx + 28*s, hy - 44*s, hx + 24*s, hy - 28*s, hx + 11*s, hy - 28*s);
    ctx.bezierCurveTo(hx - 2*s, hy - 28*s, hx - 6*s, hy - 44*s, hx + 11*s, hy - 66*s);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(1,60,110,.6)'; ctx.lineWidth = 2*s; ctx.stroke();
    ball(ctx, hx + 5*s, hy - 46*s, 3.4*s, 'rgba(255,255,255,.9)');
    ctx.strokeStyle = 'rgba(129,212,250,.85)'; ctx.lineWidth = 2.4*s; ctx.beginPath();
    ctx.arc(hx + 11*s, hy - 45*s, 21*s, .4, 2.4); ctx.stroke();
  } else if (u.key === 'terra') { // stone maul-axe
    limb(ctx, hx, hy + 10*s, hx + 12*s, hy - 34*s, 6*s, '#5d4037');
    poly(ctx, [[hx+8*s,hy-52*s],[hx+38*s,hy-44*s],[hx+34*s,hy-18*s],[hx+10*s,hy-24*s]], '#90a4ae');
    poly(ctx, [[hx+8*s,hy-52*s],[hx+24*s,hy-47*s],[hx+22*s,hy-26*s],[hx+10*s,hy-24*s]], '#cfd8dc', null);
    ball(ctx, hx + 13*s, hy - 36*s, 4*s, '#ffb300');
  } else { // mender: heart-topped staff
    limb(ctx, hx, hy + 12*s, hx + 8*s, hy - 32*s, 5*s, '#6a4c2f');
    ctx.fillStyle = '#ec407a'; ctx.beginPath();
    ctx.arc(hx + 1*s, hy - 44*s, 9*s, 0, 7); ctx.arc(hx + 17*s, hy - 44*s, 9*s, 0, 7); ctx.fill();
    poly(ctx, [[hx-7*s,hy-41*s],[hx+9*s,hy-24*s],[hx+25*s,hy-41*s]], '#ec407a', null);
    ctx.strokeStyle = 'rgba(120,20,60,.55)'; ctx.lineWidth = 2*s;
    ctx.beginPath(); ctx.arc(hx + 1*s, hy - 44*s, 9*s, Math.PI*.8, Math.PI*1.9); ctx.stroke();
    ball(ctx, hx + 3*s, hy - 47*s, 3*s, 'rgba(255,255,255,.85)');
    ball(ctx, hx + 24*s, hy - 58*s, 2.6*s, '#ffd54f'); ball(ctx, hx - 8*s, hy - 56*s, 2.2*s, '#f8bbd0');
  }
  ctx.restore();
}

function heroHead(ctx, u, cx, cy, s) {
  const skin = SKIN[u.key] || '#f2b183', hair = HAIR[u.key] || '#3a2415';
  // neck + ears
  ctx.fillStyle = shade(skin, .88); rr(ctx, cx - 5*s, cy + 12*s, 10*s, 10*s, 3*s); ctx.fill();
  ball(ctx, cx - 16*s, cy + 2*s, 4.5*s, skin); ball(ctx, cx + 16*s, cy + 2*s, 4.5*s, skin);
  // face
  const g = ctx.createRadialGradient(cx - 6*s, cy - 8*s, 4*s, cx, cy, 21*s);
  g.addColorStop(0, shade(skin, 1.14)); g.addColorStop(1, shade(skin, .92));
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 16.5*s, 17.5*s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,18,.4)'; ctx.lineWidth = 1.8*s; ctx.stroke();
  // hair / headgear per hero
  if (u.key === 'pounder') { // swept hair + gold headband, determined
    ctx.fillStyle = hair; ctx.beginPath();
    ctx.ellipse(cx, cy - 11*s, 17*s, 10*s, 0, Math.PI, 0); ctx.fill();
    poly(ctx, [[cx-17*s,cy-12*s],[cx-8*s,cy-23*s],[cx-2*s,cy-13*s],[cx+6*s,cy-24*s],[cx+11*s,cy-13*s],[cx+17*s,cy-19*s],[cx+17*s,cy-10*s],[cx-17*s,cy-10*s]], hair, null);
    ctx.fillStyle = '#ffb300'; rr(ctx, cx - 17*s, cy - 11*s, 34*s, 6*s, 3*s); ctx.fill();
    ball(ctx, cx, cy - 8*s, 3.2*s, '#c62828');
  } else if (u.key === 'archer') { // hood framing face + feather
    ctx.fillStyle = '#2e5d33'; ctx.beginPath();
    ctx.moveTo(cx - 20*s, cy + 14*s);
    ctx.quadraticCurveTo(cx - 22*s, cy - 22*s, cx, cy - 24*s);
    ctx.quadraticCurveTo(cx + 22*s, cy - 22*s, cx + 20*s, cy + 14*s);
    ctx.quadraticCurveTo(cx + 12*s, cy + 4*s, cx + 13*s, cy - 10*s);
    ctx.quadraticCurveTo(cx, cy - 17*s, cx - 13*s, cy - 10*s);
    ctx.quadraticCurveTo(cx - 12*s, cy + 4*s, cx - 20*s, cy + 14*s); ctx.fill();
    ctx.strokeStyle = 'rgba(15,40,18,.6)'; ctx.lineWidth = 2*s; ctx.stroke();
    ctx.fillStyle = '#ffd54f'; ctx.beginPath();
    ctx.ellipse(cx + 16*s, cy - 22*s, 4*s, 11*s, .55, 0, 7); ctx.fill();
  } else if (u.key === 'splasher') { // dark hair + droplet circlet
    ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(cx, cy - 10*s, 17*s, 11*s, 0, Math.PI, 0); ctx.fill();
    for (const dx of [-13, -5, 4, 12]) poly(ctx, [[cx+(dx-4)*s,cy-13*s],[cx+dx*s,cy-2*s],[cx+(dx+4)*s,cy-13*s]], hair, null);
    ctx.strokeStyle = '#81d4fa'; ctx.lineWidth = 3*s; ctx.beginPath();
    ctx.arc(cx, cy - 8*s, 15*s, Math.PI*1.08, Math.PI*1.92); ctx.stroke();
    ball(ctx, cx, cy - 20*s, 4*s, '#29b6f6');
  } else if (u.key === 'terra') { // straw hat + grey beard
    ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.ellipse(cx, cy - 12*s, 24*s, 6.5*s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(130,85,20,.55)'; ctx.lineWidth = 1.8*s; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - 13*s, 13*s, 9*s, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8d6e63'; rr(ctx, cx - 13*s, cy - 15*s, 26*s, 5*s, 2*s); ctx.fill();
    ctx.fillStyle = '#e8e8e8'; ctx.beginPath();
    ctx.moveTo(cx - 13*s, cy + 6*s); ctx.quadraticCurveTo(cx, cy + 30*s, cx + 13*s, cy + 6*s);
    ctx.quadraticCurveTo(cx, cy + 15*s, cx - 13*s, cy + 6*s); ctx.fill();
  } else { // mender: long pink hair, bun + flower
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.ellipse(cx - 16*s, cy + 8*s, 7*s, 18*s, .12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 16*s, cy + 8*s, 7*s, 18*s, -.12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy - 11*s, 17*s, 10*s, 0, Math.PI, 0); ctx.fill();
    ball(ctx, cx + 13*s, cy - 18*s, 7*s, hair);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2;
      ball(ctx, cx - 14*s + Math.cos(a)*4.5*s, cy - 15*s + Math.sin(a)*4.5*s, 3.6*s, '#fff0f5'); }
    ball(ctx, cx - 14*s, cy - 15*s, 3*s, '#ffd54f');
  }
  // eyes looking right (toward dragons), brows, nose, mouth, cheeks
  for (const dx of [-7, 7]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx + dx*s, cy + 1*s, 3.6*s, 4.4*s, 0, 0, 7); ctx.fill();
    ball(ctx, cx + (dx + 1.6)*s, cy + 1.4*s, 2.1*s, '#241610');
    ball(ctx, cx + (dx + 2.4)*s, cy + .4*s, .8*s, '#fff');
  }
  ctx.strokeStyle = 'rgba(50,28,14,.85)'; ctx.lineWidth = 2.2*s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 11*s, cy - 5*s); ctx.lineTo(cx - 3*s, cy - 3.6*s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 11*s, cy - 5*s); ctx.lineTo(cx + 3*s, cy - 3.6*s); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,70,40,.7)'; ctx.lineWidth = 1.6*s; ctx.beginPath();
  ctx.moveTo(cx + 1*s, cy + 4*s); ctx.lineTo(cx - .5*s, cy + 8*s); ctx.stroke();
  ctx.strokeStyle = '#6d3524'; ctx.lineWidth = 2.2*s; ctx.beginPath();
  if (u.key === 'mender' || u.key === 'splasher') ctx.arc(cx + 1*s, cy + 9*s, 5*s, .15*Math.PI, .8*Math.PI);
  else { ctx.moveTo(cx - 3*s, cy + 12*s); ctx.quadraticCurveTo(cx + 2*s, cy + 10.5*s, cx + 6*s, cy + 12*s); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,130,.4)';
  ctx.beginPath(); ctx.ellipse(cx - 11*s, cy + 8*s, 4*s, 2.6*s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 12*s, cy + 8*s, 4*s, 2.6*s, 0, 0, 7); ctx.fill();
}

export function drawHero(ctx, u, cx, groundY, s, t) {
  const bob = Math.sin(t / 430 + (u.x + u.y) * 1.7) * 1.6 * s;
  const hipY = groundY - 26*s + bob, shY = groundY - 52*s + bob;
  // cape / cloak behind
  poly(ctx, [[cx-13*s,shY+2*s],[cx-26*s,groundY-4*s+bob],[cx-6*s,groundY-2*s+bob],[cx-4*s,shY+16*s]],
    shade(u.dark, .95));
  if (u.key === 'archer') { // quiver on back
    ctx.save(); ctx.translate(cx - 15*s, shY + 8*s); ctx.rotate(.5);
    rr(ctx, -5*s, -6*s, 10*s, 26*s, 4*s); ctx.fillStyle = '#6d4423'; ctx.fill();
    for (const dx of [-3, 0, 3]) { limb(ctx, dx*s, -6*s, dx*s, -16*s, 2*s, '#d7b98a');
      poly(ctx, [[dx*s-3*s,-16*s],[dx*s,-21*s],[dx*s+3*s,-16*s]], '#e53935', null); }
    ctx.restore();
  }
  // legs + boots (stride stance)
  limb(ctx, cx - 6*s, hipY, cx - 11*s, groundY - 8*s, 8.5*s, shade(u.dark, 1.05));
  limb(ctx, cx + 6*s, hipY, cx + 13*s, groundY - 8*s, 8.5*s, shade(u.dark, 1.2));
  for (const [bx, dir] of [[cx - 11*s, -1], [cx + 13*s, 1]]) {
    poly(ctx, [[bx-5*s,groundY-9*s],[bx+6*s,groundY-9*s],[bx+9*s,groundY-1*s],[bx-6*s,groundY-1*s]], '#4a2f1d');
    ctx.fillStyle = u.accent; rr(ctx, bx - 5*s, groundY - 11*s, 11*s, 3.4*s, 1.6*s); ctx.fill();
  }
  // torso: tunic/armour with chest plate, belt, skirt of coat
  const tg = ctx.createLinearGradient(cx - 16*s, shY, cx + 16*s, hipY + 12*s);
  tg.addColorStop(0, shade(u.color, 1.22)); tg.addColorStop(.6, u.color); tg.addColorStop(1, u.dark);
  poly(ctx, [[cx-15*s,shY],[cx+15*s,shY],[cx+12*s,hipY+8*s],[cx+16*s,hipY+16*s],[cx,hipY+11*s],[cx-16*s,hipY+16*s],[cx-12*s,hipY+8*s]], tg);
  // chest plate / robe front
  poly(ctx, [[cx-10*s,shY+3*s],[cx+10*s,shY+3*s],[cx+8*s,hipY-2*s],[cx-8*s,hipY-2*s]],
    u.key === 'pounder' || u.key === 'terra' ? '#b8c4cc' : shade(u.accent, .96));
  ctx.strokeStyle = 'rgba(40,25,15,.35)'; ctx.lineWidth = 1.6*s; ctx.beginPath();
  ctx.moveTo(cx, shY + 4*s); ctx.lineTo(cx, hipY - 3*s); ctx.stroke();
  ball(ctx, cx, shY + 13*s, 4.2*s, u.key === 'mender' ? '#ec407a' : u.key === 'splasher' ? '#29b6f6' : '#ffb300');
  // belt + pouch
  ctx.fillStyle = '#4a2f1d'; rr(ctx, cx - 13*s, hipY - 3*s, 26*s, 7*s, 3*s); ctx.fill();
  ctx.fillStyle = '#ffd54f'; rr(ctx, cx - 4*s, hipY - 2.4*s, 8*s, 5.6*s, 2*s); ctx.fill();
  ctx.fillStyle = '#7a4a21'; rr(ctx, cx - 17*s, hipY + 2*s, 9*s, 10*s, 3*s); ctx.fill();
  // pauldrons
  for (const dir of [-1, 1]) {
    const px = cx + dir * 16*s;
    const pg = ctx.createRadialGradient(px - 3*s, shY - 2*s, 2*s, px, shY + 3*s, 11*s);
    pg.addColorStop(0, shade(u.accent, 1.1)); pg.addColorStop(1, shade(u.dark, 1.05));
    ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(px, shY + 3*s, 9.5*s, 8*s, dir * .3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,25,15,.45)'; ctx.lineWidth = 1.8*s; ctx.stroke();
  }
  // back arm + shield for Pella
  limb(ctx, cx - 16*s, shY + 6*s, cx - 23*s, hipY + 2*s, 8*s, shade(u.color, .9));
  ball(ctx, cx - 23*s, hipY + 3*s, 4.6*s, SKIN[u.key]);
  if (u.key === 'pounder') {
    const sx = cx - 27*s, sy = hipY - 8*s;
    const sg = ctx.createRadialGradient(sx - 5*s, sy - 8*s, 3*s, sx, sy, 20*s);
    sg.addColorStop(0, '#ffe9a8'); sg.addColorStop(.6, '#d84315'); sg.addColorStop(1, '#7f1d0d');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(sx, sy, 15*s, 19*s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d2c0d'; ctx.lineWidth = 2.6*s; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,.8)'; ctx.lineWidth = 2*s; ctx.beginPath();
    ctx.ellipse(sx, sy, 10*s, 14*s, 0, 0, 7); ctx.stroke();
    ball(ctx, sx, sy, 4.5*s, '#ffd54f');
  }
  // weapon arm raised toward dragons
  limb(ctx, cx + 16*s, shY + 6*s, cx + 26*s, shY + 16*s, 8*s, u.color);
  heroWeapon(ctx, u, cx + 26*s, shY + 16*s, s);
  ball(ctx, cx + 26*s, shY + 16*s, 4.8*s, SKIN[u.key]);
  heroHead(ctx, u, cx, shY - 17*s, s);
}

function dragonWing(ctx, cx, cy, s, u, flap) {
  // big bat wing behind body, membrane + finger bones
  const tipX = cx + 44*s, tipY = cy - (52 + flap) * s;
  ctx.beginPath();
  ctx.moveTo(cx + 2*s, cy - 14*s);
  ctx.quadraticCurveTo(cx + 26*s, cy - 46*s, tipX, tipY);
  ctx.quadraticCurveTo(cx + 34*s, cy - 30*s, cx + 40*s, cy - 16*s);
  ctx.quadraticCurveTo(cx + 30*s, cy - 20*s, cx + 30*s, cy - 6*s);
  ctx.quadraticCurveTo(cx + 20*s, cy - 12*s, cx + 16*s, cy + 2*s);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, tipY, cx + 40*s, cy);
  g.addColorStop(0, shade(u.accent, .95)); g.addColorStop(1, shade(u.dark, 1.15));
  ctx.globalAlpha = .94; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(25,10,20,.55)'; ctx.lineWidth = 2.2*s; ctx.stroke();
  ctx.strokeStyle = 'rgba(25,10,20,.4)'; ctx.lineWidth = 1.8*s;
  for (const [ex, ey] of [[tipX, tipY], [cx + 40*s, cy - 16*s], [cx + 30*s, cy - 6*s]]) {
    ctx.beginPath(); ctx.moveTo(cx + 2*s, cy - 14*s);
    ctx.quadraticCurveTo(cx + 22*s, cy - 34*s, ex, ey); ctx.stroke();
  }
  poly(ctx, [[tipX,tipY],[tipX+8*s,tipY-6*s],[tipX+3*s,tipY+5*s]], '#fff3e0');
}

export function drawDragon(ctx, u, cx, groundY, s, t) {
  const big = u.key === 'boss' ? 1.18 : u.key === 'brute' ? 1.1 : u.key === 'wisp' ? .8 : 1;
  s *= big;
  const hover = u.key === 'wisp' ? -10*s + Math.sin(t / 320) * 3*s : Math.sin(t / 520 + u.x) * 1.2*s;
  const bodyY = groundY - 30*s + hover;
  const flap = Math.sin(t / 380 + u.x * 2 + u.y) * 4;
  dragonWing(ctx, cx - 4*s, bodyY, s, u, flap);
  // tail curling right with spade tip
  ctx.strokeStyle = shade(u.color, .92); ctx.lineCap = 'round'; ctx.lineWidth = 11*s;
  ctx.beginPath(); ctx.moveTo(cx + 20*s, bodyY + 6*s);
  ctx.quadraticCurveTo(cx + 46*s, bodyY + 12*s, cx + 52*s, bodyY - 8*s); ctx.stroke();
  ctx.lineWidth = 6*s; ctx.beginPath();
  ctx.moveTo(cx + 50*s, bodyY - 4*s); ctx.quadraticCurveTo(cx + 54*s, bodyY - 14*s, cx + 50*s, bodyY - 20*s); ctx.stroke();
  poly(ctx, [[cx+50*s,bodyY-32*s],[cx+60*s,bodyY-18*s],[cx+50*s,bodyY-12*s],[cx+41*s,bodyY-18*s]], u.accent);
  // far legs
  for (const lx of [cx - 14*s, cx + 16*s]) {
    limb(ctx, lx, bodyY + 12*s, lx - 2*s, groundY - 4*s + hover * .3, 9*s, shade(u.dark, 1.05));
  }
  // body: plump scaled torso
  const bg = ctx.createRadialGradient(cx - 10*s, bodyY - 16*s, 6*s, cx, bodyY, 38*s);
  bg.addColorStop(0, shade(u.color, 1.3)); bg.addColorStop(.6, u.color); bg.addColorStop(1, u.dark);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(cx, bodyY, 30*s, 24*s, -.08, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(25,10,20,.5)'; ctx.lineWidth = 2.2*s; ctx.stroke();
  // belly plates
  ctx.fillStyle = shade(u.accent, 1.02); ctx.beginPath();
  ctx.ellipse(cx - 8*s, bodyY + 9*s, 17*s, 14*s, -.15, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,55,25,.45)'; ctx.lineWidth = 1.7*s;
  for (let i = -1; i < 3; i++) { ctx.beginPath();
    ctx.arc(cx - 8*s, bodyY + (2 + i * 7)*s, 15*s, .25*Math.PI, .75*Math.PI); ctx.stroke(); }
  // back spikes
  for (let i = 0; i < 4; i++) {
    const px = cx + (-6 + i * 11)*s, py = bodyY - (22 - Math.abs(i - 1.5) * 3)*s;
    poly(ctx, [[px-5*s,py+6*s],[px+1*s,py-9*s],[px+7*s,py+6*s]], '#fff3e0');
  }
  // scale speckles
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  for (const [dx, dy] of [[8,-12],[18,-4],[2,-18],[22,6],[-18,-14]])
    { ctx.beginPath(); ctx.ellipse(cx+dx*s, bodyY+dy*s, 4.5*s, 3*s, .5, 0, 7); ctx.fill(); }
  // near legs with claws
  for (const lx of [cx - 18*s, cx + 12*s]) {
    limb(ctx, lx, bodyY + 14*s, lx - 3*s, groundY - 5*s, 10.5*s, u.color);
    ctx.fillStyle = shade(u.dark, 1.1); ctx.beginPath();
    ctx.ellipse(lx - 4*s, groundY - 3*s, 9*s, 5*s, 0, 0, 7); ctx.fill();
    for (const c of [-7, -1, 5]) poly(ctx,
      [[lx+(c-2)*s,groundY-4*s],[lx+(c-7)*s,groundY-.5*s],[lx+(c+2)*s,groundY-1*s]], '#fff8e1', null);
  }
  // neck + head facing left, jaw, horns, teeth, angry eye
  const hx = cx - 34*s, hy = bodyY - 26*s;
  limb(ctx, cx - 18*s, bodyY - 10*s, hx + 8*s, hy + 8*s, 17*s, u.color);
  ctx.fillStyle = shade(u.accent, 1.0); ctx.beginPath();
  ctx.ellipse(hx + 2*s, hy + 13*s, 11*s, 7*s, .5, 0, 7); ctx.fill(); // throat
  const hg = ctx.createRadialGradient(hx - 6*s, hy - 8*s, 4*s, hx, hy, 24*s);
  hg.addColorStop(0, shade(u.color, 1.32)); hg.addColorStop(1, shade(u.color, .88));
  ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(hx, hy, 19*s, 15.5*s, -.12, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(25,10,20,.5)'; ctx.lineWidth = 2.2*s; ctx.stroke();
  // snout
  poly(ctx, [[hx-12*s,hy-6*s],[hx-30*s,hy-1*s],[hx-29*s,hy+7*s],[hx-11*s,hy+9*s]], shade(u.color, 1.08));
  ctx.fillStyle = shade(u.dark, .9); ctx.beginPath();
  ctx.ellipse(hx - 16*s, hy + 10*s, 13*s, 5.5*s, -.08, 0, 7); ctx.fill(); // jaw
  // teeth
  for (const dx of [-27, -20, -13]) poly(ctx,
    [[hx+(dx-2.4)*s,hy+6.5*s],[hx+dx*s,hy+13*s],[hx+(dx+2.4)*s,hy+6.5*s]], '#ffffff', null);
  poly(ctx, [[hx-23*s,hy+11*s],[hx-20*s,hy+5*s],[hx-17*s,hy+11*s]], '#ffffff', null);
  // nostril + smoke / ember breath hint
  ball(ctx, hx - 25*s, hy + 1*s, 2.2*s, 'rgba(30,12,8,.8)');
  ctx.fillStyle = u.key === 'spitter' ? 'rgba(170,255,140,.75)' : 'rgba(255,160,60,.8)';
  ball(ctx, hx - 34*s, hy + 4*s, 3*s, ctx.fillStyle);
  ball(ctx, hx - 41*s, hy + 1*s, 2.2*s, ctx.fillStyle);
  // horns swept back + ear fins
  for (const [ox, oy, len] of [[6,-12,26],[13,-8,20]]) {
    poly(ctx, [[hx+ox*s,hy+oy*s],[hx+(ox+len)*s,hy+(oy-13)*s],[hx+(ox+7)*s,hy+(oy+5)*s]], '#fff3e0');
  }
  poly(ctx, [[hx+12*s,hy-2*s],[hx+26*s,hy+3*s],[hx+13*s,hy+10*s]], shade(u.accent, .9));
  if (u.key === 'boss') { // crown between horns
    poly(ctx, [[hx-8*s,hy-16*s],[hx-8*s,hy-27*s],[hx-2*s,hy-19*s],[hx+3*s,hy-29*s],[hx+8*s,hy-19*s],[hx+13*s,hy-26*s],[hx+13*s,hy-15*s]], '#ffd54f');
    ball(ctx, hx + 2*s, hy - 19*s, 3*s, '#e91e63');
  }
  // angry eye + brow ridge
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(hx - 6*s, hy - 4*s, 5*s, 5.6*s, 0, 0, 7); ctx.fill();
  ball(ctx, hx - 8*s, hy - 3.6*s, 2.9*s, '#1a0d08');
  ball(ctx, hx - 9*s, hy - 5*s, 1*s, '#fff');
  ctx.strokeStyle = 'rgba(25,10,20,.9)'; ctx.lineWidth = 3.4*s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - 14*s, hy - 12*s); ctx.lineTo(hx - 1*s, hy - 8*s); ctx.stroke();
  // cheek spike
  poly(ctx, [[hx+8*s,hy+6*s],[hx+19*s,hy+11*s],[hx+7*s,hy+13*s]], '#fff3e0');
  if (u.key === 'wisp') { // flame crest
    poly(ctx, [[hx-4*s,hy-14*s],[hx+2*s,hy-34*s],[hx+8*s,hy-15*s]], '#ff7043', null);
    poly(ctx, [[hx-1*s,hy-15*s],[hx+3*s,hy-27*s],[hx+7*s,hy-15*s]], '#ffe082', null);
  }
}

export function drawUnit(ctx, u, cx, cy, scale = 1, t = 0) {
  const groundY = cy + 24 * scale;
  ctx.fillStyle = 'rgba(20,30,18,.38)';
  ctx.beginPath(); ctx.ellipse(cx, groundY + 2*scale, 30*scale, 9*scale, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = u.side === 'player' ? 'rgba(129,212,250,.95)' : 'rgba(255,110,90,.95)';
  ctx.lineWidth = 3 * scale; ctx.beginPath();
  ctx.ellipse(cx, groundY + 2*scale, 32*scale, 10*scale, 0, 0, 7); ctx.stroke();
  if (u.side === 'player') drawHero(ctx, u, cx, groundY, scale, t);
  else drawDragon(ctx, u, cx, groundY, scale, t);
}

// Small portrait head for turn order / squad strip.
export function drawPortrait(ctx, u, cx, cy, r, t = 0) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, shade(u.color, 1.25)); g.addColorStop(1, u.dark);
  ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (u.side === 'player') heroHead(ctx, u, cx, cy + r * .12, r / 19);
  else {
    const s = r / 34;
    ctx.translate(cx + 10*s, cy + 6*s);
    drawDragon(ctx, { ...u, x: 0, y: 0 }, 0, 26*s, s, t);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,240,210,.55)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
}
