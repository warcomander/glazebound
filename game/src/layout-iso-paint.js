// Shared layout + painterly paint helpers. TRUE isometric projection:
// screen x grows with (x - y), screen y grows with (x + y) / 2.
export const L = {
  W: 1280, H: 720,
  originX: 612, originY: 132, tileW: 80, tileH: 44, cols: 10, rows: 8,
  leftX: 10, leftW: 234, rightX: 1018, rightW: 252,
};
export const tileCenter = (x, y) => [
  L.originX + (x - y) * L.tileW / 2,
  L.originY + (x + y) * L.tileH / 2,
];
export function screenToTile(mx, my) {
  const u = (mx - L.originX) / (L.tileW / 2);
  const v = (my - L.originY) / (L.tileH / 2);
  const x = Math.round((u + v) / 2), y = Math.round((v - u) / 2);
  return (x >= 0 && y >= 0 && x < L.cols && y < L.rows) ? { x, y } : null;
}
export function hash(x, y, s = 0) { let n = (x * 374761393 + y * 668265263 + s * 974634211) | 0; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) >>> 0) / 4294967295; }
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill = 'rgba(46,30,34,0.94)') {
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
