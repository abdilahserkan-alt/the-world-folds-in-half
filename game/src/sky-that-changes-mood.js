// Sky, sun, drifting clouds and falling leaves-or-petals by season.
import { project } from './painter-of-polygons.js';
import { mulberry } from './random-that-remembers.js';

const clouds = [];
{ const r = mulberry(77); for (let i = 0; i < 26; i++) clouds.push({ x: (r() * 2 - 1) * 380, y: 62 + r() * 40, z: (r() * 2 - 1) * 380, s: 18 + r() * 30 }); }
export function drawSky(ctx, cam, W, H, dayT, season) {
  const top = dayT < 0.5 ? '#79b7e8' : '#5a6fb8';
  const horizon = season === 'spring' ? '#dff3d8' : '#ffe3ba';
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(0.55, '#bcd9ea'); g.addColorStop(0.78, horizon); g.addColorStop(1, horizon);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sunA = Math.PI * (0.15 + dayT * 0.7);
  const sun = project(cam, cam.x + Math.cos(sunA) * 500, 150 + Math.sin(sunA) * 180, cam.z + 420, W, H);
  if (sun) {
    const rg = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 130);
    rg.addColorStop(0, 'rgba(255,246,190,0.95)'); rg.addColorStop(0.25, 'rgba(255,230,150,0.55)'); rg.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = rg; ctx.fillRect(sun.x - 140, sun.y - 140, 280, 280);
    ctx.fillStyle = '#fff7cf'; ctx.beginPath(); ctx.arc(sun.x, sun.y, 26, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (const c of clouds) {
    const p = project(cam, c.x, c.y, c.z, W, H);
    if (!p || p.z > 700) continue;
    const s = c.s * p.s * 0.06;
    for (const [ox, oy, r] of [[0, 0, 1], [-0.8, 0.15, 0.7], [0.8, 0.12, 0.75], [0.2, -0.3, 0.65]]) {
      ctx.beginPath(); ctx.ellipse(p.x + ox * s, p.y + oy * s, s * r, s * r * 0.42, 0, 0, 7); ctx.fill();
    }
  }
}
export function drawFalling(ctx, W, H, t, season) {
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173 + t * (14 + (i % 5) * 6)) % (W + 60)) - 30;
    const y = ((i * 211 + t * (26 + (i % 7) * 5)) % (H + 40)) - 20;
    ctx.fillStyle = season === 'spring' ? 'rgba(255,170,200,0.75)' : 'rgba(255,150,70,0.8)';
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
