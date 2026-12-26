// Terrain mesh around the camera, the river, and the glowing seam.
import { heightAt, groundColor, riverXAt } from './land-that-folds.js';
import { quad, shade } from './painter-of-polygons.js';
import { WORLD } from './config.js';

export function drawTerrain(cam, cx, cz, t) {
  const step = 10, range = 190;
  const x0 = Math.max(-WORLD.half, Math.floor((cx - range) / step) * step);
  const x1 = Math.min(WORLD.half, cx + range);
  const z0 = Math.max(-WORLD.half, Math.floor((cz - range) / step) * step);
  const z1 = Math.min(WORLD.half, cz + range);
  for (let x = x0; x < x1; x += step) {
    for (let z = z0; z < z1; z += step) {
      const h00 = heightAt(x, z), h10 = heightAt(x + step, z), h11 = heightAt(x + step, z + step), h01 = heightAt(x, z + step);
      const h = (h00 + h10 + h11 + h01) / 4;
      const slope = Math.abs(h10 - h00) + Math.abs(h01 - h00);
      let color = groundColor(x + step / 2, z + step / 2, h);
      if (slope > 6.5) color = shade('#8d93a8', 0.9);
      quad(cam, [[x, h00, z], [x + step, h10, z], [x + step, h11, z + step], [x, h01, z + step]], color);
    }
  }
  // river ribbon
  for (let z = z0; z < z1; z += 8) {
    const rx = riverXAt(z), rx2 = riverXAt(z + 8);
    const w = 13, y = WORLD.water + Math.sin(t * 2 + z * 0.2) * 0.08;
    quad(cam, [[rx - w, y, z], [rx + w, y, z], [rx2 + w, y, z + 8], [rx2 - w, y, z + 8]], '#3f8fd2');
    quad(cam, [[rx - 4, y + 0.06, z], [rx + 2, y + 0.06, z], [rx2 + 2, y + 0.06, z + 8], [rx2 - 4, y + 0.06, z + 8]], '#7fc4ee');
  }
  // the seam: a ribbon of light where the world folds
  for (let x = x0; x < x1; x += 8) {
    const pulse = 0.5 + Math.sin(t * 3 + x * 0.08) * 0.5;
    const y1 = heightAt(x, 0) + 0.35, y2 = heightAt(x + 8, 0) + 0.35;
    quad(cam, [[x, y1, -1.6], [x + 8, y2, -1.6], [x + 8, y2, 1.6], [x, y1, 1.6]], pulse > 0.5 ? '#ffe98a' : '#ffd34d');
  }
}
