// HUD: title, quest card, compass, minimap with the route, seed count.
import { TITLE, SUBTITLE, WORLD } from './config.js';
import { LANDMARKS } from './landmarks-that-pull-you.js';
import { clamp } from './random-that-remembers.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(16,20,38,0.72)';
  ctx.strokeStyle = 'rgba(255,217,120,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}
export function drawHud(ctx, W, H, state) {
  ctx.textAlign = 'left';
  panel(ctx, 18, 16, 470, 74);
  ctx.fillStyle = '#ffe9b8'; ctx.font = '800 27px Georgia,serif';
  ctx.fillText(TITLE, 34, 50);
  ctx.fillStyle = '#cfe3ff'; ctx.font = '600 14.5px Georgia,serif';
  ctx.fillText(SUBTITLE, 34, 74);
  // quest card
  const q = state.quest;
  panel(ctx, 18, 104, 400, q ? 92 : 70);
  ctx.fillStyle = '#ffd34d'; ctx.font = '800 15px Georgia,serif';
  ctx.fillText(q ? `QUEST ${state.questIndex + 1}/12 — ${state.season.toUpperCase()}` : 'FREE ROAM', 34, 130);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 19px Georgia,serif';
  ctx.fillText(q ? q.title : 'The fold remembers', 34, 156);
  ctx.fillStyle = '#cfe3ff'; ctx.font = '15px Georgia,serif';
  ctx.fillText(q ? q.text : '48 seeds · 9 landmarks · 1 seam', 34, 180);
  if (state.targetDist != null) {
    ctx.fillStyle = '#ffe98a'; ctx.font = '700 15px Georgia,serif';
    ctx.fillText(`➤ ${Math.round(state.targetDist)} m`, 330, 130);
  }
  // seeds + stamina
  panel(ctx, 18, H - 86, 300, 68);
  ctx.fillStyle = '#fff3a6'; ctx.font = '800 21px Georgia,serif';
  ctx.fillText(`✦ Seeds ${state.seeds}/48`, 34, H - 52);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(34, H - 42, 240, 9);
  ctx.fillStyle = '#57b96a'; ctx.fillRect(34, H - 42, 240 * clamp(state.stamina, 0, 1), 9);
  ctx.fillStyle = '#cfe3ff'; ctx.font = '13px Georgia,serif';
  ctx.fillText(state.driving ? 'SKIFF — E to step off' : 'WASD move · Shift sprint · Space jump · E skiff · M map', 34, H - 8);
  drawCompass(ctx, W, state.yaw);
  drawMinimap(ctx, W, H, state);
  if (state.toast && state.toastT > 0) {
    ctx.globalAlpha = clamp(state.toastT, 0, 1);
    panel(ctx, W / 2 - 330, H - 150, 660, 58);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9b8'; ctx.font = '700 20px Georgia,serif';
    ctx.fillText(state.toast, W / 2, H - 114);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  if (state.showMap) drawFullMap(ctx, W, H, state);
}
function drawCompass(ctx, W, yaw) {
  const cx = W / 2;
  panel(ctx, cx - 190, 16, 380, 40);
  ctx.textAlign = 'center'; ctx.font = '800 17px Georgia,serif';
  const dirs = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
  const heading = ((yaw * 180 / Math.PI) % 360 + 360) % 360;
  for (const [label, deg] of dirs) {
    let d = deg - heading;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    if (Math.abs(d) > 70) continue;
    ctx.fillStyle = label === 'N' ? '#ffd34d' : '#e8f0ff';
    ctx.fillText(label, cx + d * 2.4, 43);
  }
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.moveTo(cx - 7, 16); ctx.lineTo(cx + 7, 16); ctx.lineTo(cx, 27); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'left';
}
const toMap = (x, z, cx, cy, scale) => [cx + x * scale, cy - z * scale];
export function drawMinimap(ctx, W, H, state) {
  const size = 196, x0 = W - size - 18, y0 = 16, cx = x0 + size / 2, cy = y0 + size / 2, scale = size / (WORLD.size * 1.04);
  panel(ctx, x0 - 8, y0 - 8, size + 16, size + 44);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0, y0, size, size, 10); ctx.clip();
  ctx.fillStyle = '#43a75c'; ctx.fillRect(x0, cy, size, size / 2);
  ctx.fillStyle = '#d98a3d'; ctx.fillRect(x0, y0, size, size / 2);
  ctx.fillStyle = '#3f8fd2';
  ctx.beginPath();
  for (let z = -WORLD.half; z <= WORLD.half; z += 12) {
    const [mx, my] = toMap(state.riverXAt(z), z, cx, cy, scale);
    z === -WORLD.half ? ctx.moveTo(mx, my) : ctx.lineTo(mx, my);
  }
  ctx.lineWidth = 5; ctx.strokeStyle = '#3f8fd2'; ctx.stroke();
  ctx.fillStyle = '#ffe98a'; ctx.fillRect(x0, cy - 1.5, size, 3);
  // route to quest target
  if (state.target) {
    const [px, py] = toMap(state.player.x, state.player.z, cx, cy, scale);
    const [tx, ty] = toMap(state.target[0], state.target[1], cx, cy, scale);
    ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(tx, ty, 6 + Math.sin(state.t * 5) * 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a4a00'; ctx.stroke();
  }
  ctx.font = '13px Georgia,serif'; ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    const [mx, my] = toMap(l.x, l.z, cx, cy, scale);
    ctx.fillStyle = 'rgba(16,20,38,0.8)'; ctx.beginPath(); ctx.arc(mx, my, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(l.icon, mx, my + 4.5);
  }
  const [px, py] = toMap(state.player.x, state.player.z, cx, cy, scale);
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.yaw);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '700 14px Georgia,serif'; ctx.textAlign = 'center';
  ctx.fillText('SPRING ↓ · ↑ AUTUMN — M full map', cx, y0 + size + 26);
  ctx.textAlign = 'left';
}
export function drawFullMap(ctx, W, H, state) {
  ctx.fillStyle = 'rgba(10,13,26,0.88)'; ctx.fillRect(0, 0, W, H);
  const size = Math.min(W, H) - 130, cx = W / 2, cy = H / 2 + 16, scale = size / (WORLD.size * 1.04);
  ctx.fillStyle = '#43a75c'; ctx.fillRect(cx - size / 2, cy, size, size / 2);
  ctx.fillStyle = '#d98a3d'; ctx.fillRect(cx - size / 2, cy - size / 2, size, size / 2);
  ctx.fillStyle = '#ffe98a'; ctx.fillRect(cx - size / 2, cy - 2, size, 4);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9b8'; ctx.font = '800 34px Georgia,serif';
  ctx.fillText('THE FOLDED WORLD', cx, 58);
  ctx.font = '600 17px Georgia,serif'; ctx.fillStyle = '#cfe3ff';
  ctx.fillText('spring below the seam · autumn above it · dashed line = your route', cx, 86);
  for (const l of LANDMARKS) {
    const [mx, my] = toMap(l.x, l.z, cx, cy, scale);
    ctx.fillStyle = 'rgba(16,20,38,0.85)'; ctx.beginPath(); ctx.arc(mx, my, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.font = '17px Georgia,serif'; ctx.fillText(l.icon, mx, my + 6);
    ctx.font = '700 15px Georgia,serif'; ctx.fillText(l.name, mx, my + 34);
  }
  if (state.target) {
    const [px, py] = toMap(state.player.x, state.player.z, cx, cy, scale);
    const [tx, ty] = toMap(state.target[0], state.target[1], cx, cy, scale);
    ctx.setLineDash([9, 8]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
  }
  const [px, py] = toMap(state.player.x, state.player.z, cx, cy, scale);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '700 16px Georgia,serif';
  ctx.fillText('M to close', cx, H - 26);
  ctx.textAlign = 'left';
}
