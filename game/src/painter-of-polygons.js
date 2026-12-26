// A small honest 3D painter: project, sort by depth, fill polygons.
import { CAMERA } from './config.js';

export function makeCamera(x, y, z, yaw, pitch) {
  return { x, y, z, yaw, pitch, polys: [] };
}
export function project(cam, x, y, z, W, H) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  const rx = dx * cy - dz * sy, rz = dx * sy + dz * cy;
  const sp = Math.sin(-cam.pitch), cp = Math.cos(-cam.pitch);
  const ry = dy * cp - rz * sp, fz = dy * sp + rz * cp;
  if (fz < 1.2) return null;
  const s = CAMERA.fov / fz;
  return { x: W / 2 + rx * s, y: H / 2 - ry * s, z: fz, s };
}
export function quad(cam, pts, color) {
  cam.polys.push({ pts, color, depth: pts.reduce((a, p) => a + p[2], 0) / pts.length, cam });
}
export function flushPolys(ctx, cam, W, H) {
  const drawn = [];
  for (const p of cam.polys) {
    const sp = p.pts.map(([x, y, z]) => project(cam, x, y, z, W, H));
    if (sp.some((q) => !q)) continue;
    drawn.push({ sp, color: p.color, depth: sp.reduce((a, q) => a + q.z, 0) / sp.length });
  }
  drawn.sort((a, b) => b.depth - a.depth);
  for (const d of drawn) {
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(d.sp[0].x, d.sp[0].y);
    for (let i = 1; i < d.sp.length; i++) ctx.lineTo(d.sp[i].x, d.sp[i].y);
    ctx.closePath(); ctx.fill();
  }
  cam.polys.length = 0;
}
export function shade(hex, f) {
  if (hex.startsWith('rgb')) { const m = hex.match(/\d+/g).map(Number); return `rgb(${Math.min(255,m[0]*f)|0},${Math.min(255,m[1]*f)|0},${Math.min(255,m[2]*f)|0})`; }
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
// A box standing on the ground, three faces toward the light.
export function box(cam, x, y, z, w, h, d, color, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const P = (lx, ly, lz) => [x + lx * c - lz * s, y + ly, z + lx * s + lz * c];
  const a = P(-w, 0, -d), b = P(w, 0, -d), e = P(w, 0, d), f = P(-w, 0, d);
  const a2 = P(-w, h, -d), b2 = P(w, h, -d), e2 = P(w, h, d), f2 = P(-w, h, d);
  quad(cam, [a, b, b2, a2], shade(color, 0.78));
  quad(cam, [b, e, e2, b2], shade(color, 0.92));
  quad(cam, [e, f, f2, e2], shade(color, 0.66));
  quad(cam, [f, a, a2, f2], shade(color, 0.85));
  quad(cam, [a2, b2, e2, f2], shade(color, 1.12));
}
export function pyramid(cam, x, y, z, w, h, color, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const P = (lx, lz) => [x + lx * c - lz * s, y, z + lx * s + lz * c];
  const apex = [x, y + h, z];
  const cs = [P(-w, -w), P(w, -w), P(w, w), P(-w, w)];
  for (let i = 0; i < 4; i++) quad(cam, [cs[i], cs[(i + 1) % 4], apex], shade(color, 0.72 + i * 0.13));
}
