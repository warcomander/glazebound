// Painterly isometric valley: sunset sky, snow mountains, waterfall,
// kiln village, forest — and a raised diamond-tile island (cliff sides,
// diagonal river with wooden bridge, dirt path, flower meadows, stone
// terraces) that fills the centre. Ranges/telegraphs are diamond overlays
// that never hide the board; heroes and dragons stand LARGE on the tiles.
import { L, tileCenter, hash, rr, text, shade } from './layout-iso-paint.js';
import { drawUnit } from './characters-heroes-dragons.js';
import { terrainAt, isHigh, isWetTile, legalMoves, attackRange, alive, unitAt } from './battle-engine-telegraph.js';
export { drawUnit };

const MEADOW = ['#79b657', '#8ac263', '#6cab4e', '#97c96b'];
function diamond(ctx, cx, cy, lift = 0, scale = 1) {
  const w = L.tileW / 2 * scale, h = L.tileH / 2 * scale;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h - lift); ctx.lineTo(cx + w, cy - lift);
  ctx.lineTo(cx, cy + h - lift); ctx.lineTo(cx - w, cy - lift);
  ctx.closePath();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

export function drawPine(ctx, cx, baseY, s, tint = 0) {
  ctx.fillStyle = 'rgba(20,35,20,.35)';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 17*s, 5*s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6d4c2f'; ctx.fillRect(cx - 3*s, baseY - 14*s, 6*s, 14*s);
  const greens = tint ? ['#7a5a1e', '#9a7425', '#c08f2e'] : ['#1f4d2a', '#2a6636', '#3a8a46'];
  greens.forEach((c, i) => {
    const w = (26 - i * 6) * s, yb = baseY - 9*s - i * 15*s, h = (32 - i * 5) * s;
    poly(ctx, [[cx-w,yb],[cx,yb-h],[cx+w,yb]], c);
    poly(ctx, [[cx,yb-h],[cx+w,yb],[cx,yb]], 'rgba(255,255,230,.20)');
  });
}
function drawRoundTree(ctx, cx, baseY, s, autumn = false) {
  ctx.fillStyle = 'rgba(20,35,20,.35)';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 16*s, 5*s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 5*s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 18*s); ctx.stroke();
  ctx.lineWidth = 3.4*s;
  ctx.beginPath(); ctx.moveTo(cx, baseY - 13*s); ctx.lineTo(cx - 11*s, baseY - 24*s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, baseY - 15*s); ctx.lineTo(cx + 11*s, baseY - 26*s); ctx.stroke();
  const cols = autumn ? ['#c96a26', '#e08a35', '#eda94e'] : ['#2e6b38', '#3c8a46', '#55a856'];
  [[-13,-30,15],[13,-30,15],[0,-45,19],[-6,-38,14],[8,-40,13]].forEach(([dx,dy,r], i) => {
    ctx.fillStyle = cols[i % 3]; ctx.beginPath(); ctx.arc(cx + dx*s, baseY + dy*s, r*s, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,220,.22)'; ctx.beginPath();
    ctx.arc(cx + (dx-5)*s, baseY + (dy-6)*s, r*.45*s, 0, 7); ctx.fill();
  });
  if (autumn) { ctx.fillStyle = '#d84315';
    for (const [dx,dy] of [[-14,-34],[6,-50],[15,-28],[-4,-28]]) {
      ctx.beginPath(); ctx.arc(cx+dx*s, baseY+dy*s, 2.4*s, 0, 7); ctx.fill(); } }
}
function drawHouse(ctx, cx, baseY, s, roof = '#b8502e') {
  ctx.fillStyle = 'rgba(20,25,20,.35)';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 30*s, 7*s, 0, 0, 7); ctx.fill();
  poly(ctx, [[cx-24*s,baseY],[cx,baseY-12*s],[cx+24*s,baseY],[cx+24*s,baseY-24*s],[cx,baseY-36*s],[cx-24*s,baseY-24*s]], '#e8d3ae');
  poly(ctx, [[cx,baseY-12*s],[cx+24*s,baseY],[cx+24*s,baseY-24*s],[cx,baseY-36*s]], '#cbb086');
  poly(ctx, [[cx-29*s,baseY-22*s],[cx,baseY-50*s],[cx+29*s,baseY-22*s],[cx+20*s,baseY-22*s],[cx,baseY-40*s],[cx-20*s,baseY-22*s]], roof);
  poly(ctx, [[cx,baseY-50*s],[cx+29*s,baseY-22*s],[cx+20*s,baseY-22*s],[cx,baseY-40*s]], shade(roof, .78));
  // kiln chimney with smoke
  ctx.fillStyle = '#8d6e63'; ctx.fillRect(cx + 12*s, baseY - 48*s, 8*s, 16*s);
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 3; i++) { ctx.beginPath();
    ctx.arc(cx + (17 + i*5)*s, baseY - (54 + i*9)*s, (4 + i*2)*s, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#5d3a1e'; rr(ctx, cx - 5*s, baseY - 17*s, 10*s, 17*s, 4*s); ctx.fill();
  ctx.fillStyle = '#ffd54f'; rr(ctx, cx - 19*s, baseY - 20*s, 8*s, 8*s, 2*s); ctx.fill();
  rr(ctx, cx + 11*s, baseY - 20*s, 8*s, 8*s, 2*s); ctx.fill();
}
function drawBackdrop(ctx, t) {
  const sky = ctx.createLinearGradient(0, 60, 0, 620);
  sky.addColorStop(0, '#3d6b82'); sky.addColorStop(.38, '#8fb4b2');
  sky.addColorStop(.62, '#e8c39a'); sky.addColorStop(1, '#d99a72');
  ctx.fillStyle = sky; ctx.fillRect(244, 70, 774, 540);
  // sun + glow
  const sun = ctx.createRadialGradient(872, 150, 8, 872, 150, 130);
  sun.addColorStop(0, 'rgba(255,246,200,.95)'); sun.addColorStop(.25, 'rgba(255,214,140,.55)');
  sun.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = sun; ctx.fillRect(720, 20, 300, 260);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(872, 150, 27, 0, 7); ctx.fill();
  // clouds drifting
  ctx.fillStyle = 'rgba(255,250,240,.8)';
  for (let i = 0; i < 6; i++) {
    const cx = 290 + ((hash(i, 4) * 700 + t / (90 + i * 25)) % 740), cy = 96 + hash(i, 8) * 58, s = .7 + hash(i, 2) * .8;
    for (const [dx, dy, r] of [[-26,4,15],[0,-4,20],[26,4,16],[8,7,17]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx*s, cy + dy*s, r*s, r*.55*s, 0, 0, 7); ctx.fill(); }
  }
  // snow mountains
  const peaks = [[300,252,150],[430,228,190],[575,246,160],[720,220,205],[865,242,175],[985,258,140]];
  for (const [px, py, h] of peaks) {
    poly(ctx, [[px-h*.85,py],[px,py-h],[px+h*.85,py]], '#5d7d94');
    poly(ctx, [[px,py-h],[px+h*.85,py],[px,py]], '#496a82');
    poly(ctx, [[px-h*.22,py-h*.74],[px,py-h],[px+h*.22,py-h*.74],[px+h*.1,py-h*.8],[px,py-h*.7],[px-h*.1,py-h*.82]], '#f4fbff');
  }
  // waterfall from mountains into the valley (right)
  const wf = ctx.createLinearGradient(0, 210, 0, 400);
  wf.addColorStop(0, 'rgba(220,245,255,.9)'); wf.addColorStop(1, 'rgba(140,210,240,.25)');
  ctx.fillStyle = wf;
  ctx.beginPath(); ctx.moveTo(946, 216); ctx.quadraticCurveTo(958, 310, 950, 398);
  ctx.lineTo(972, 398); ctx.quadraticCurveTo(968, 300, 962, 216); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath();
    ctx.moveTo(952 + i*6, 230 + (t/9 + i*37) % 150); ctx.lineTo(954 + i*6, 258 + (t/9 + i*37) % 150); ctx.stroke(); }
  // distant forest band
  for (let i = 0; i < 30; i++) {
    const px = 252 + i * 26 + hash(i, 21) * 12, py = 268 + hash(i, 23) * 16;
    ctx.globalAlpha = .45;
    drawPine(ctx, px, py, .8 + hash(i, 25) * .45);
    ctx.globalAlpha = 1;
  }
  // valley floor behind island
  const floor = ctx.createLinearGradient(0, 260, 0, 612);
  floor.addColorStop(0, '#6f9e57'); floor.addColorStop(1, '#3f6b3a');
  ctx.fillStyle = floor; ctx.fillRect(244, 262, 774, 348);
  // village corners (left kiln houses, right watch house)
  drawHouse(ctx, 282, 302, .78);
  drawHouse(ctx, 978, 308, .72, '#2e7d8c');
  // side meadows: scattered trees, rocks, flower drifts
  for (let i = 0; i < 8; i++) {
    const leftSide = i % 2 === 0;
    const px = leftSide ? 258 + hash(i, 71) * 52 : 918 + hash(i, 71) * 86;
    const py = 360 + hash(i, 73) * 210;
    if (i % 3 === 0) drawRoundTree(ctx, px, py, .62 + hash(i, 75) * .3, i % 6 === 0);
    else if (i % 3 === 1) drawPine(ctx, px, py, .7 + hash(i, 75) * .35);
    else { ctx.fillStyle = 'rgba(255,220,150,.75)';
      for (let fI = 0; fI < 6; fI++) { ctx.beginPath();
        ctx.arc(px - 14 + hash(i, fI + 80) * 28, py - hash(fI, i + 80) * 10, 2.4, 0, 7); ctx.fill(); } }
  }
  // river pool in the foreground below the island cliff
  const pool = ctx.createRadialGradient(640, 578, 20, 640, 578, 190);
  pool.addColorStop(0, 'rgba(120,215,245,.9)'); pool.addColorStop(1, 'rgba(46,140,190,.15)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(640, 580, 205, 34, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(240,252,255,.8)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) { ctx.beginPath();
    ctx.ellipse(640, 578, 60 + i * 48 + Math.sin(t / 600 + i) * 5, 10 + i * 7, 0, .15*Math.PI, .85*Math.PI); ctx.stroke(); }
  drawRoundTree(ctx, 272, 540, 1.05, true);
  drawPine(ctx, 986, 548, 1.15);
  // birds
  ctx.strokeStyle = 'rgba(40,50,60,.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 340 + ((hash(i, 31) * 560 + t / 55) % 620), by = 118 + hash(i, 33) * 46 + Math.sin(t/300+i)*3;
    const w = 7 + hash(i, 35) * 4, f = Math.sin(t / 180 + i * 2) * 3;
    ctx.beginPath(); ctx.moveTo(bx - w, by - f); ctx.quadraticCurveTo(bx, by + 3, bx, by);
    ctx.quadraticCurveTo(bx, by + 3, bx + w, by - f); ctx.stroke();
  }
}

function drawTileTop(ctx, b, x, y, t) {
  const [cx, cy] = tileCenter(x, y);
  const terr = terrainAt(b, x, y);
  const high = isHigh(b, x, y), wet = isWetTile(b, x, y);
  const lift = high ? 15 : 0;
  let base;
  if (terr === '~') base = '#147d9e';
  else if (terr === '^' || high) base = '#c99a5b';
  else if (wet) base = '#5d9c8a';
  else base = MEADOW[Math.floor(hash(x, y, 3) * 4) % 4];
  if ((x + y) % 2) base = shade(base, 1.13);
  // raised terrace side faces
  if (lift) {
    poly(ctx, [[cx-L.tileW/2,cy-lift],[cx,cy+L.tileH/2-lift],[cx,cy+L.tileH/2],[cx-L.tileW/2,cy]], '#8a6238');
    poly(ctx, [[cx+L.tileW/2,cy-lift],[cx,cy+L.tileH/2-lift],[cx,cy+L.tileH/2],[cx+L.tileW/2,cy]], '#6f4c2a');
    ctx.strokeStyle = 'rgba(60,35,15,.5)'; ctx.lineWidth = 1.4;
    for (let i = 1; i < 3; i++) { ctx.beginPath();
      ctx.moveTo(cx - L.tileW/2 + i*13, cy - lift + i*7); ctx.lineTo(cx, cy + L.tileH/2 - lift + i*5); ctx.stroke(); }
  }
  const g = ctx.createLinearGradient(cx - 40, cy - 22 - lift, cx + 40, cy + 22 - lift);
  g.addColorStop(0, shade(base, 1.24)); g.addColorStop(.55, base); g.addColorStop(1, shade(base, .84));
  diamond(ctx, cx, cy, lift); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(30,55,28,.65)'; ctx.lineWidth = 1.7; ctx.stroke();
  ctx.save(); diamond(ctx, cx, cy, lift); ctx.clip();
  const top = cy - lift;
  if (terr === '.' || terr === 'T') {
    // painterly brush dabs + grass + flowers
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = .18; ctx.fillStyle = hash(x, y, i + 50) > .5 ? '#d8f0a8' : '#3f7a34';
      ctx.beginPath(); ctx.ellipse(cx - 24 + hash(x, y, i) * 48, top - 8 + hash(y, x, i) * 17,
        17, 5.5, -.45, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    // dirt path winding through the meadow (visual trail west -> bridge)
    if ((y === 4 && x <= 3) || (y === 3 && x === 3) || (y === 5 && x >= 6)) {
      ctx.fillStyle = 'rgba(205,170,115,.85)';
      ctx.beginPath(); ctx.ellipse(cx, top, 34, 13, -.45, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(160,125,80,.7)';
      for (let i = 0; i < 5; i++) { ctx.beginPath();
        ctx.ellipse(cx - 22 + hash(x, y, i + 70) * 44, top - 6 + hash(y, x, i + 70) * 12, 4.5, 2.4, 0, 0, 7); ctx.fill(); }
    }
    for (let i = 0; i < 13; i++) {
      const gx = cx - 30 + hash(x, y, i) * 60, gy = top - 9 + hash(y, x, i + 40) * 19;
      if (Math.abs(gx - cx) / 40 + Math.abs(gy - top) / 22 > .92) continue;
      ctx.strokeStyle = i % 4 ? 'rgba(42,92,36,.6)' : 'rgba(205,240,160,.85)';
      ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 2.4, gy - 6); ctx.stroke();
      if (i % 5 === 0) {
        ctx.fillStyle = ['#fff3f8', '#ffd54f', '#f48fb1'][i % 3];
        for (let p = 0; p < 4; p++) { const a = p * Math.PI / 2;
          ctx.beginPath(); ctx.arc(gx + Math.cos(a) * 2.6, gy - 7 + Math.sin(a) * 2.6, 2.1, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.arc(gx, gy - 7, 1.7, 0, 7); ctx.fill();
      }
    }
    if (hash(x, y, 91) > .78 && terr === '.') { // rocks + mushrooms
      ctx.fillStyle = '#93a5ad'; ctx.beginPath();
      ctx.ellipse(cx + 20, top + 6, 9, 6, -.3, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath();
      ctx.ellipse(cx + 17, top + 3, 5, 3, -.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#f5e6c8'; ctx.fillRect(cx - 24, top + 2, 3.4, 6);
      ctx.fillStyle = '#d84315'; ctx.beginPath(); ctx.ellipse(cx - 22.3, top + 2, 6, 4, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 24, top, 1.3, 0, 7); ctx.fill();
    }
  }
  if (terr === '~' || wet) {
    // animated current, foam, sparkles, stepping stones
    for (let i = 0; i < 3; i++) {
      const wy = top - 10 + i * 10 + Math.sin(t / 480 + x * 1.3 + i) * 1.8;
      ctx.strokeStyle = `rgba(235,250,255,${.85 - i * .18})`; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let sI = 0; sI <= 6; sI++) {
        const wx = cx - 32 + sI * 64 / 6;
        const yy = wy + Math.sin(t / 340 + sI * 1.5 + y + x) * 2.2 - Math.abs(sI - 3) * 1.6;
        sI ? ctx.lineTo(wx, yy) : ctx.moveTo(wx, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 4; i++) {
      const sx = cx - 26 + hash(x, y, i + 12) * 52, sy = top - 8 + hash(y, x, i + 12) * 16;
      const tw = 2 + Math.sin(t / 260 + i * 2 + x) * 1.2;
      ctx.beginPath(); ctx.moveTo(sx, sy - tw); ctx.lineTo(sx + tw*.4, sy);
      ctx.lineTo(sx, sy + tw); ctx.lineTo(sx - tw*.4, sy); ctx.closePath(); ctx.fill();
    }
    if (hash(x, y, 63) > .55) {
      ctx.fillStyle = '#8fa3ab'; ctx.beginPath();
      ctx.ellipse(cx + 14, top + 5, 10, 5.5, -.4, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath();
      ctx.ellipse(cx + 11, top + 2.5, 5.5, 2.8, -.4, 0, 7); ctx.fill();
    }
  }
  if (terr === '^' || high) {
    ctx.strokeStyle = 'rgba(95,55,22,.45)'; ctx.lineWidth = 1.5;
    for (let i = -1; i < 2; i++) { ctx.beginPath();
      ctx.moveTo(cx - 30, top + i * 9); ctx.lineTo(cx + 30, top + i * 9 - 4); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,210,.5)';
    for (let i = 0; i < 5; i++) { ctx.beginPath();
      ctx.ellipse(cx - 24 + hash(x, y, i + 80) * 48, top - 7 + hash(y, x, i + 80) * 15, 5, 2.4, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  if (terr === '^' || high) text(ctx, '▲ HIGH +2', cx, cy - lift - 15, 9.5, '#fff3d6', 'center', 900);
  return lift;
}

function drawBridge(ctx, b, t) {
  // wooden bridge over the river at row 3 (the ford the heroes defend)
  const [x1, y1] = tileCenter(3, 3), [x2, y2] = tileCenter(6, 3);
  ctx.save();
  ctx.strokeStyle = 'rgba(40,25,12,.5)'; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1 + 8, y1 + 7); ctx.lineTo(x2 - 8, y2 + 7); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const px = x1 + 14 + (x2 - x1 - 28) * i / 10, py = y1 + 2 + (y2 - y1) * i / 10;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
    ctx.fillStyle = i % 2 ? '#c98d4e' : '#dda45e';
    rr(ctx, -5.5, -19, 11, 38, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(70,42,16,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
  for (const side of [-19, 19]) {
    ctx.strokeStyle = '#6d4423'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(x1 + 10, y1 + side * .62); ctx.lineTo(x2 - 10, y2 + side * .62); ctx.stroke();
    for (let i = 0; i <= 4; i++) {
      const px = x1 + 16 + (x2 - x1 - 32) * i / 4, py = y1 + (y2 - y1) * i / 4 + side * .62;
      ctx.fillStyle = '#5d3a1e'; ctx.fillRect(px - 2.4, py - 11, 4.8, 13);
      if (i === 0 || i === 4) { // torch
        const fl = Math.sin(t / 130 + i) * 2;
        ctx.fillStyle = '#ff7043'; ctx.beginPath();
        ctx.ellipse(px, py - 17 + fl * .4, 4.6, 7.5, fl * .06, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffe082'; ctx.beginPath();
        ctx.ellipse(px, py - 15, 2.4, 4.4, 0, 0, 7); ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawBoard(ctx, g, t) {
  const b = g.b;
  ctx.fillStyle = '#241722'; ctx.fillRect(0, 0, L.W, L.H);
  ctx.save(); ctx.beginPath(); ctx.rect(244, 70, 774, 540); ctx.clip();
  drawBackdrop(ctx, t);
  // island cliff sides under the diamond board
  const top = tileCenter(0, 0), right = tileCenter(9, 0),
        bottom = tileCenter(9, 7), left = tileCenter(0, 7);
  const depth = 46;
  poly(ctx, [[left[0]-40,left[1]],[bottom[0],bottom[1]+22],[bottom[0],bottom[1]+22+depth],[left[0]-40,left[1]+depth]], '#5d4630');
  poly(ctx, [[right[0]+40,right[1]],[bottom[0],bottom[1]+22],[bottom[0],bottom[1]+22+depth],[right[0]+40,right[1]+depth]], '#4a3826');
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(left[0] - 40, left[1] + i * 12);
    ctx.lineTo(bottom[0], bottom[1] + 22 + i * 12); ctx.lineTo(right[0] + 40, right[1] + i * 12); ctx.stroke();
  }
  // strata rocks + hanging vines on cliff
  for (let i = 0; i < 16; i++) {
    const fx = left[0] + hash(i, 41) * (right[0] - left[0]);
    const fy = 500 + hash(i, 43) * 44;
    ctx.fillStyle = i % 3 ? 'rgba(150,125,95,.8)' : 'rgba(90,140,70,.85)';
    ctx.beginPath(); ctx.ellipse(fx, fy, 9 + hash(i, 45) * 12, 5 + hash(i, 47) * 5, .2, 0, 7); ctx.fill();
  }
  // tiles back-to-front
  const lifts = {};
  for (let sum = 0; sum <= 16; sum++)
    for (let x = 0; x < L.cols; x++) {
      const y = sum - x;
      if (y < 0 || y >= L.rows) continue;
      lifts[x + ',' + y] = drawTileTop(ctx, b, x, y, t);
    }
  drawBridge(ctx, b, t);
  // trees on T tiles (behind units on same row band)
  const sel = g.selected;
  // telegraph diamonds + dashed intent lines, from round 1
  for (const foe of alive(b, 'enemy')) {
    if (!foe.intent) continue;
    const { x, y, dmg } = foe.intent;
    const [cx, cy] = tileCenter(x, y); const lift = lifts[x + ',' + y] || 0;
    const pulse = .4 + Math.sin(t / 260) * .12;
    diamond(ctx, cx, cy, lift, .96); ctx.fillStyle = `rgba(229,57,53,${pulse})`; ctx.fill();
    ctx.save(); diamond(ctx, cx, cy, lift, .96); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 5;
    for (let sI = -3; sI < 5; sI++) { ctx.beginPath();
      ctx.moveTo(cx + sI * 18 - 14, cy + 24 - lift); ctx.lineTo(cx + sI * 18 + 14, cy - 24 - lift); ctx.stroke(); }
    ctx.restore();
    diamond(ctx, cx, cy, lift, .96); ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3; ctx.stroke();
    const [fx, fy] = tileCenter(foe.x, foe.y);
    ctx.strokeStyle = 'rgba(255,82,82,.85)'; ctx.lineWidth = 2.6; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(fx - 18, fy - 42); ctx.lineTo(cx, cy - lift - 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#b71c1c'; rr(ctx, cx + 16, cy - lift - 34, 38, 22, 10); ctx.fill();
    ctx.strokeStyle = '#ffcdd2'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, `-${dmg}`, cx + 35, cy - lift - 22.5, 13.5, '#fff', 'center', 900);
  }
  // move / strike / ability diamonds
  if (sel && !sel.dead && g.screen === 'battle') {
    if (!g.moved && g.mode !== 'ability') for (const m of legalMoves(b, sel)) {
      if (m.x === sel.x && m.y === sel.y) continue;
      const [cx, cy] = tileCenter(m.x, m.y); const lift = lifts[m.x + ',' + m.y] || 0;
      diamond(ctx, cx, cy, lift, .9);
      ctx.fillStyle = 'rgba(41,182,246,.55)'; ctx.fill();
      ctx.strokeStyle = 'rgba(10,35,80,.9)'; ctx.lineWidth = 4.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(225,245,255,.95)'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    const targets = g.mode === 'ability' ? g.abilityCells : attackRange(b, sel);
    for (const c of targets || []) {
      const [cx, cy] = tileCenter(c.x, c.y); const lift = lifts[c.x + ',' + c.y] || 0;
      const heal = g.mode === 'ability' && sel.key === 'mender';
      diamond(ctx, cx, cy, lift, .93);
      ctx.fillStyle = heal ? 'rgba(102,187,106,.3)' : g.mode === 'ability' ? 'rgba(186,104,200,.26)' : 'rgba(255,112,67,.2)';
      ctx.fill();
      ctx.strokeStyle = heal ? '#66bb6a' : g.mode === 'ability' ? '#ce93d8' : 'rgba(255,112,67,.98)';
      ctx.lineWidth = 4; ctx.stroke();
    }
    const [sx, sy] = tileCenter(sel.x, sel.y);
    diamond(ctx, sx, sy, lifts[sel.x + ',' + sel.y] || 0, .98);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4.5; ctx.stroke();
  }
  if (g.hover && g.screen === 'battle') {
    const [cx, cy] = tileCenter(g.hover.x, g.hover.y);
    diamond(ctx, cx, cy, lifts[g.hover.x + ',' + g.hover.y] || 0, .96);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.2; ctx.stroke();
  }
  // combo story tags from real state
  const f = g.forecast;
  if (f && g.screen === 'battle' && !f.defender.dead) {
    const d = f.defender, [dcx, dcy] = tileCenter(d.x, d.y);
    const dlift = lifts[d.x + ',' + d.y] || 0;
    if (d.wet > 0 || isWetTile(b, d.x, d.y)) {
      ctx.fillStyle = '#0277bd'; rr(ctx, dcx - 40, dcy - 104 - dlift, 80, 23, 11); ctx.fill();
      ctx.strokeStyle = '#b3e5fc'; ctx.lineWidth = 1.8; ctx.stroke();
      text(ctx, '💧 WET +2', dcx, dcy - 92 - dlift, 13, '#fff', 'center', 900);
    }
    if (f.attacker.key === 'pounder' && Math.abs(d.x - f.attacker.x) + Math.abs(d.y - f.attacker.y) === 1) {
      const dx = Math.sign(d.x - f.attacker.x), dy = Math.sign(d.y - f.attacker.y);
      const nx = d.x + dx, ny = d.y + dy;
      const blocked = nx < 0 || ny < 0 || nx > 9 || ny > 7 || terrainAt(b, nx, ny) === 'T' ||
        terrainAt(b, nx, ny) === '#' || !!unitAt(b, nx, ny);
      const [tx2, ty2] = tileCenter(Math.max(0, Math.min(9, nx)), Math.max(0, Math.min(7, ny)));
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(dcx + 12, dcy - 34 - dlift);
      ctx.quadraticCurveTo((dcx + tx2) / 2, Math.min(dcy, ty2) - 58, tx2, ty2 - 26); ctx.stroke();
      ctx.fillStyle = '#ffd54f'; ctx.beginPath();
      ctx.moveTo(tx2 + 13, ty2 - 20); ctx.lineTo(tx2 - 3, ty2 - 34); ctx.lineTo(tx2 - 1, ty2 - 14);
      ctx.closePath(); ctx.fill();
      const label = g.mode !== 'ability' ? null : blocked ? 'SHOVE → CRUSH +4'
        : isWetTile(b, nx, ny) ? 'SHOVE → RIVER WET!' : 'SHOVE → red tile shifts';
      if (label) {
        ctx.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
        const tw = ctx.measureText(label).width + 18;
        const lx = Math.max(320 + tw / 2, Math.min(1000 - tw / 2, dcx + 30));
        ctx.fillStyle = 'rgba(90,50,0,.94)'; rr(ctx, lx - tw / 2, dcy - 136 - dlift, tw, 23, 11); ctx.fill();
        ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.8; ctx.stroke();
        text(ctx, label, lx, dcy - 124 - dlift, 12.5, '#ffe082', 'center', 900);
      }
    }
  }
  if (g.mode === 'ability' && sel?.key === 'splasher' && g.screen === 'battle') {
    const foe = alive(b, 'enemy')[0];
    if (foe) {
      const corners = [[foe.x-1,foe.y-1],[foe.x+1,foe.y-1],[foe.x+1,foe.y+1],[foe.x-1,foe.y+1]]
        .map(([x,y]) => tileCenter(Math.max(0,Math.min(9,x)), Math.max(0,Math.min(7,y))));
      ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = 4; ctx.setLineDash([10, 6]);
      ctx.beginPath();
      const pts = [[corners[0][0],corners[0][1]-24],[corners[1][0]+42,corners[1][1]],
        [corners[2][0],corners[2][1]+24],[corners[3][0]-42,corners[3][1]]];
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      const [fcx, fcy] = tileCenter(foe.x, foe.y);
      ctx.fillStyle = '#0277bd'; rr(ctx, fcx - 82, fcy + 86, 164, 25, 12); ctx.fill();
      ctx.strokeStyle = '#b3e5fc'; ctx.lineWidth = 1.8; ctx.stroke();
      text(ctx, 'GLAZE SPLASH 3×3 · WET!', fcx, fcy + 99, 13, '#fff', 'center', 900);
    }
  }
  if (g.mode === 'ability' && sel?.key === 'mender' && g.screen === 'battle') {
    const [cx, cy] = tileCenter(sel.x, sel.y);
    ctx.fillStyle = '#2e7d32'; rr(ctx, cx - 80, cy - 126, 160, 25, 12); ctx.fill();
    ctx.strokeStyle = '#a5d6a7'; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, 'KILN MEND +12 · HARD', cx, cy - 113, 13, '#fff', 'center', 900);
  }
  // trees + units interleaved back-to-front so depth reads correctly
  const drawables = [];
  for (let y = 0; y < L.rows; y++) for (let x = 0; x < L.cols; x++)
    if (terrainAt(b, x, y) === 'T') drawables.push({ sum: x + y, kind: 'tree', x, y });
  for (const u of alive(b)) drawables.push({ sum: u.x + u.y + .5, kind: 'unit', u });
  drawables.sort((a, c) => a.sum - c.sum);
  for (const d of drawables) {
    if (d.kind === 'tree') {
      const [cx, cy] = tileCenter(d.x, d.y);
      const autumn = hash(d.x, d.y, 17) > .72;
      if (hash(d.x, d.y, 19) > .45) drawPine(ctx, cx, cy + 12, 1.18, autumn ? 1 : 0);
      else drawRoundTree(ctx, cx, cy + 12, 1.05, autumn);
      continue;
    }
    const u = d.u;
    const [cx, cy] = tileCenter(u.x, u.y);
    const lift = lifts[u.x + ',' + u.y] || 0;
    if (g.active === u) {
      ctx.fillStyle = 'rgba(255,213,79,.4)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 6 - lift, 38, 13, 0, 0, 7); ctx.fill();
      text(ctx, '▼', cx, cy - 102 - lift + Math.sin(t / 300) * 3.5, 20, '#ffd54f', 'center', 900);
    }
    drawUnit(ctx, u, cx, cy - 16 - lift,
      u.key === 'boss' ? 1.04 : u.key === 'brute' ? .98 : .92, t);
    const bw = 62, bx = cx - bw / 2, by = cy + 13 - lift;
    ctx.fillStyle = 'rgba(0,0,0,.68)'; rr(ctx, bx - 2, by - 2, bw + 4, 16, 8); ctx.fill();
    ctx.fillStyle = u.side === 'player' ? '#66bb6a' : '#ef5350';
    rr(ctx, bx, by, bw * Math.max(0, u.hp / u.maxHp), 12, 6); ctx.fill();
    text(ctx, `${u.short} ${u.hp}`, cx, by + 6, 10.5, '#fff', 'center', 900);
    const chips = [];
    if (u.wet > 0 && g.forecast?.defender !== u) chips.push(['WET', '#0288d1']);
    if (u.hard > 0) chips.push(['HARD', '#8d6e63']);
    if (u.stuck > 0) chips.push(['STUCK', '#6a1b9a']);
    chips.forEach(([s, c], i) => {
      ctx.fillStyle = c; rr(ctx, cx - 29, cy - 96 - lift + i * 19, 58, 17, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.2; ctx.stroke();
      text(ctx, s, cx, cy - 87 - lift + i * 19, 10, '#fff', 'center', 900);
    });
  }
  // foreground meadow corners + fireflies
  for (const [fx, flip] of [[268, 1], [992, -1]]) {
    for (let i = 0; i < 26; i++) {
      const gx = fx + flip * hash(i, 51) * 90, gy = 566 + hash(i, 53) * 40;
      ctx.strokeStyle = 'rgba(30,80,34,.85)'; ctx.lineWidth = 2.4; ctx.beginPath();
      ctx.moveTo(gx, gy + 14); ctx.quadraticCurveTo(gx + flip * 3, gy, gx + flip * 7, gy - 12 - hash(i, 55) * 12); ctx.stroke();
      if (i % 6 === 0) { ctx.fillStyle = ['#f48fb1', '#ffd54f', '#fff'][i % 3];
        ctx.beginPath(); ctx.arc(gx + flip * 7, gy - 14 - hash(i, 55) * 12, 3.2, 0, 7); ctx.fill(); }
    }
  }
  for (let i = 0; i < 22; i++) {
    const fx = 280 + hash(i, 61) * 700, fy = 300 + hash(i, 63) * 280 + Math.sin(t / 700 + i * 2) * 7;
    ctx.globalAlpha = .35 + .4 * Math.abs(Math.sin(t / 500 + i));
    ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (const fl of g.floaters) text(ctx, fl.text, fl.x, fl.y, fl.size || 20, fl.color, 'center', 900);
  ctx.restore();
  const vg = ctx.createRadialGradient(640, 360, 450, 640, 360, 850);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(12,6,10,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, L.W, L.H);
}
