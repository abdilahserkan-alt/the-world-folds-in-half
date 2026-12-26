// Trees, houses, landmarks, NPCs, seeds and the hover skiff, drawn
// as honest little solids that sit on the land.
import { box, pyramid, quad, shade, project } from './painter-of-polygons.js';
import { heightAt } from './land-that-folds.js';

const near = (cam, x, z, r = 230) => Math.hypot(x - cam.x, z - cam.z) < r;

export function drawWorldThings(cam, world, t) {
  for (const tr of world.trees) {
    if (!near(cam, tr.x, tr.z)) continue;
    box(cam, tr.x, tr.h, tr.z, 0.45 * tr.s, 3.4 * tr.s, 0.45 * tr.s, '#6b4a2f');
    const leaf = tr.season === 'spring' ? (tr.hue > 0.72 ? '#ff9ec4' : '#2f9e57') : (tr.hue > 0.5 ? '#e07b2a' : '#c94f2e');
    pyramid(cam, tr.x, tr.h + 3 * tr.s, tr.z, 1.9 * tr.s, 4.2 * tr.s, leaf, tr.hue * 3);
    pyramid(cam, tr.x, tr.h + 5.2 * tr.s, tr.z, 1.3 * tr.s, 3 * tr.s, shade(leaf, 1.15), tr.hue * 5);
  }
  for (const r of world.rocks) if (near(cam, r.x, r.z, 180)) pyramid(cam, r.x, r.h - 0.3, r.z, 1.6 * r.s, 2.2 * r.s, '#8d93a8', r.rot);
  for (const h of world.houses) {
    box(cam, h.x, h.h, h.z, 4.4, 4.6, 4, h.c, h.rot);
    pyramid(cam, h.x, h.h + 4.6, h.z, 5.4, 3.4, '#a34a3a', h.rot + Math.PI / 4);
    box(cam, h.x, h.h, h.z + 4.05, 0.9, 2.4, 0.15, '#5a3a22', h.rot);
  }
  drawLandmarks(cam, t);
  for (const s of world.shards) {
    if (!near(cam, s.x, s.z, 260)) continue;
    const y = s.h + Math.sin(t * 1.4 + s.phase) * 1.2;
    pyramid(cam, s.x, y, s.z, 1.1 * s.s, 3.4 * s.s, '#ffe98a', t * 0.4 + s.phase);
    pyramid(cam, s.x, y + 3.4 * s.s, s.z, 0.8 * s.s, -2.2 * s.s, '#ffd34d', t * 0.4 + s.phase);
  }
}
function drawLandmarks(cam, t) {
  // Seam Lighthouse
  const lx = -8, lz = -6, lh = heightAt(lx, lz);
  for (let i = 0; i < 5; i++) box(cam, lx, lh + i * 4.4, lz, 3 - i * 0.28, 4.4, 3 - i * 0.28, i % 2 ? '#e8e4da' : '#d05a4f');
  box(cam, lx, lh + 22, lz, 2.2, 2.6, 2.2, '#ffe98a');
  pyramid(cam, lx, lh + 24.6, lz, 3, 3.4, '#33415e', Math.PI / 4);
  // Fold Arch: two pillars and a beam over the seam
  const ah = heightAt(0, 2);
  box(cam, -9, ah, 2, 1.8, 17, 1.8, '#7a6a9e'); box(cam, 9, ah, 2, 1.8, 17, 1.8, '#9e6a7a');
  box(cam, 0, ah + 17, 2, 11, 2.2, 2.2, '#ffd34d');
  // Amber Windmill
  const wx = 96, wz = 74, wh = heightAt(wx, wz);
  box(cam, wx, wh, wz, 4.6, 15, 4.6, '#e8dcc0');
  pyramid(cam, wx, wh + 15, wz, 5.6, 4.4, '#a34a3a', Math.PI / 4);
  for (let i = 0; i < 4; i++) {
    const a = t * 0.7 + i * Math.PI / 2;
    box(cam, wx + Math.cos(a) * 6.4, wh + 12.4 + Math.sin(a) * 6.4, wz - 5.2, 0.5, 6.4, 0.3, '#f2e8d0', a);
  }
  // Root Bridge over the river
  for (let i = 0; i < 9; i++) {
    const x = -82 + i * 6, z = -30 + Math.sin(i * 0.7) * 1.5;
    box(cam, x, 1.2 + Math.sin(i / 8 * Math.PI) * 2.4, z, 3.2, 0.7, 4.6, '#7a5a36');
  }
  // First Frost Crystal
  const cx = -118, cz = 112, ch = heightAt(cx, cz);
  pyramid(cam, cx, ch, cz, 4.4, 19, '#bfe6ff', 0.4);
  pyramid(cam, cx + 6, ch, cz + 3, 2.6, 11, '#8fd0f2', 1.1);
  pyramid(cam, cx - 6, ch, cz - 2, 2, 8, '#dff4ff', 2.0);
  // Cartographer Tower
  const tx = 132, tz = -122, th = heightAt(tx, tz);
  box(cam, tx, th, tz, 4.4, 21, 4.4, '#b8c4d8');
  pyramid(cam, tx, th + 21, tz, 5.8, 6, '#33415e', Math.PI / 4);
  box(cam, tx, th + 15, tz + 4.5, 1.6, 2.6, 0.2, '#ffe98a');
  // North Gate
  const gx = 24, gz = 158, gh = heightAt(gx, gz);
  box(cam, gx - 8, gh, gz, 1.6, 15, 1.6, '#8b3a2e'); box(cam, gx + 8, gh, gz, 1.6, 15, 1.6, '#8b3a2e');
  box(cam, gx, gh + 15, gz, 10.5, 1.8, 2, '#a34a3a');
  box(cam, gx, gh + 11.5, gz, 8.5, 1.2, 1.6, '#c95a3a');
}
export function drawPeople(ctx, cam, W, H, world, player, t) {
  const folks = [...world.npcs.map((n) => ({ ...n, npc: true })), { ...player, name: 'You', c: '#ffd34d' }];
  const drawn = folks.map((f) => ({ f, p: project(cam, f.x, f.h ?? f.y, f.z, W, H) })).filter((d) => d.p).sort((a, b) => b.p.z - a.p.z);
  for (const { f, p } of drawn) {
    const s = p.s, bob = f.moving ? Math.abs(Math.sin(t * 9)) * 0.22 : Math.sin(t * 2 + f.x) * 0.05;
    const gy = p.y, hgt = 5.4 * s;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(p.x, gy + 2, 0.9 * s, 0.3 * s, 0, 0, 7); ctx.fill();
    // cloak body, head, scarf — a little traveller with a season on each side
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.moveTo(p.x - 1.25 * s, gy - bob * s);
    ctx.lineTo(p.x - 0.62 * s, gy - hgt * 0.68 - bob * s);
    ctx.lineTo(p.x + 0.62 * s, gy - hgt * 0.68 - bob * s);
    ctx.lineTo(p.x + 1.25 * s, gy - bob * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(p.x, gy - hgt * 0.82 - bob * s, 0.85 * s, 0, 7); ctx.fill();
    ctx.fillStyle = f.npc ? '#33415e' : '#d05a4f';
    ctx.beginPath(); ctx.arc(p.x, gy - hgt * 0.9 - bob * s, 0.92 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(p.x - 0.92 * s, gy - hgt * 0.9 - bob * s, 1.84 * s, 0.22 * s);
    if (f.npc && p.z < 90) {
      ctx.font = `600 ${Math.max(11, 0.62 * s)}px Georgia,serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(20,24,40,0.65)';
      const w = ctx.measureText(f.name).width + 12;
      ctx.fillRect(p.x - w / 2, gy - hgt - 24, w, 18);
      ctx.fillStyle = '#ffe9b8'; ctx.fillText(f.name, p.x, gy - hgt - 11);
    }
  }
}
export function drawSeedsAndSkiff(ctx, cam, W, H, world, skiff, t) {
  for (const s of world.seeds) {
    if (s.got) continue;
    const p = project(cam, s.x, s.h + 1.6 + Math.sin(t * 3 + s.phase) * 0.5, s.z, W, H);
    if (!p || p.z > 240) continue;
    const r = Math.max(2.5, 0.55 * p.s);
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 3.4);
    g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3a6'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
  }
  // hover skiff: hull, sail of spring cloth, glow underneath
  const p = project(cam, skiff.x, skiff.y, skiff.z, W, H);
  if (p) {
    const s = p.s;
    ctx.fillStyle = 'rgba(255,220,120,0.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 1.1 * s, 3.4 * s, 0.8 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.moveTo(p.x - 3.4 * s, p.y); ctx.lineTo(p.x + 3.6 * s, p.y - 0.4 * s);
    ctx.lineTo(p.x + 2.4 * s, p.y + 0.9 * s); ctx.lineTo(p.x - 2.2 * s, p.y + 0.9 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = Math.max(2, 0.22 * s);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 5.6 * s); ctx.stroke();
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 5.6 * s);
    ctx.quadraticCurveTo(p.x + 3.4 * s, p.y - 3.6 * s + Math.sin(t * 4) * 0.3 * s, p.x, p.y - 1.2 * s);
    ctx.closePath(); ctx.fill();
  }
}
export function drawFlowers(ctx, cam, W, H, world) {
  for (const f of world.flowers) {
    if (!near(cam, f.x, f.z, 120)) continue;
    const p = project(cam, f.x, f.h + 0.5, f.z, W, H);
    if (!p) continue;
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, 0.16 * p.s), 0, 7); ctx.fill();
  }
}
