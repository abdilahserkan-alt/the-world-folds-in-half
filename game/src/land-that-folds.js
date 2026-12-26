// The land itself: spring in the south, autumn in the north, a glowing
// seam where the world was folded in half and never quite unfolded.
import { WORLD } from './config.js';
import { clamp } from './random-that-remembers.js';

export function heightAt(x, z) {
  let h = 3.2 + Math.sin(x * 0.018) * Math.cos(z * 0.021) * 7
    + Math.sin(x * 0.055 + z * 0.03) * 2.4
    + Math.cos(z * 0.07 - x * 0.02) * 1.6;
  const dEdge = Math.max(Math.abs(x), Math.abs(z)) / WORLD.half;
  h += Math.pow(clamp(dEdge - 0.72, 0, 1), 2) * 90;          // rim mountains
  const river = Math.abs(x - Math.sin(z * 0.02) * 46 + 58);   // the river bends west
  if (river < 17) h = Math.min(h, -4.5 + river * 0.22);
  const seam = Math.abs(z - WORLD.foldZ);
  if (seam < 5) h += (5 - seam) * 0.55;                       // the fold ridge
  const village = Math.hypot(x - 62, z + 88);
  if (village < 42) h = h * (village / 42) + 2.2 * (1 - village / 42);
  return h;
}
export const seasonAt = (z) => (z < WORLD.foldZ ? 'spring' : 'autumn');
export function groundColor(x, z, h) {
  if (h < WORLD.water + 0.4) return '#d9c48f';
  const n = Math.sin(x * 1.7 + z * 2.3) * 0.5 + 0.5;
  if (h > 26) return n > 0.5 ? '#8d93a8' : '#7b8199';
  if (h > 15) return '#6f7d5e';
  if (seasonAt(z) === 'spring') return n > 0.66 ? '#57b96a' : n > 0.33 ? '#43a75c' : '#37934f';
  return n > 0.66 ? '#d98a3d' : n > 0.33 ? '#c96f32' : '#b85c2e';
}
export const riverXAt = (z) => Math.sin(z * 0.02) * 46 - 58;
