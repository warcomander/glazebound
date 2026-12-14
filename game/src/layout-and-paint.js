// Shared layout + painterly paint helpers (procedural clay, no assets).
export const L = {
  W: 1280, H: 720,
  boardX: 276, boardY: 116, tileW: 72, tileH: 60, cols: 10, rows: 8,
  leftX: 12, leftW: 240, rightX: 1028, rightW: 240,
};
export const tilePx = (x, y) => [L.boardX + x * L.tileW, L.boardY + y * L.tileH];
export const tileCenter = (x, y) => [L.boardX + x * L.tileW + L.tileW / 2, L.boardY + y * L.tileH + L.tileH / 2];
export function hash(x, y, s = 0) { let n = (x * 374761393 + y * 668265263 + s * 974634211) | 0; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) >>> 0) / 4294967295; }
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill = 'rgba(43,32,24,0.92)') {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 14); ctx.strokeStyle = 'rgba(255,214,165,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}
export function text(ctx, s, x, y, size = 15, color = '#fff7e8', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, x + 1, y + 1.5);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
export function wrap(ctx, s, x, y, maxW, size = 13, color = '#f3e5cf', lh = 17) {
  ctx.font = `600 ${size}px "Segoe UI", system-ui, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { text(ctx, line.trim(), x, yy, size, color, 'left', 600); line = ''; yy += lh; }
    line += w + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), x, yy, size, color, 'left', 600);
  return yy + lh;
}
export function shade(hex, f) { // hex-only shading: the v4 black-tile bug cannot recur
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
export function clayBlob(ctx, cx, cy, r, color, dark, accent, opts = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.95, r * 0.95, r * 0.32, 0, 0, 7); ctx.fill();
  const grad = ctx.createRadialGradient(cx - r * .4, cy - r * .5, r * .2, cx, cy, r * 1.25);
  grad.addColorStop(0, shade(color, 1.35)); grad.addColorStop(.65, color); grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r * .75);
  ctx.bezierCurveTo(cx - r * 1.05, cy - r * .55, cx - r * .45, cy - r * 1.05, cx, cy - r * 1.05);
  ctx.bezierCurveTo(cx + r * .45, cy - r * 1.05, cx + r * 1.05, cy - r * .55, cx + r, cy + r * .75);
  ctx.bezierCurveTo(cx + r * .5, cy + r * 1.02, cx - r * .5, cy + r * 1.02, cx - r, cy + r * .75);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke();
  // belly plate
  ctx.fillStyle = accent; ctx.globalAlpha = .9;
  ctx.beginPath(); ctx.ellipse(cx, cy + r * .42, r * .48, r * .38, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  // eyes
  const eo = opts.angry ? r * .16 : 0;
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + s * r * .34, cy - r * .28, r * .2, 0, 7); ctx.fill();
    ctx.fillStyle = '#241a12'; ctx.beginPath(); ctx.arc(cx + s * r * .34 + (opts.look || 0), cy - r * .26, r * .1, 0, 7); ctx.fill();
    if (opts.angry) { ctx.strokeStyle = '#241a12'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(cx + s * r * .55, cy - r * .62); ctx.lineTo(cx + s * r * .16, cy - r * .44); ctx.stroke(); }
  }
  // mouth
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 2.5; ctx.beginPath();
  if (opts.angry) { ctx.moveTo(cx - r * .22, cy + r * .14); ctx.lineTo(cx + r * .22, cy + r * .14); }
  else ctx.arc(cx, cy + r * .02, r * .24, .15 * Math.PI, .85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}
