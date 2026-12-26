// Everything standing in the world, placed once with a seeded hand.
import { heightAt, seasonAt, riverXAt } from './land-that-folds.js';
import { mulberry } from './random-that-remembers.js';
import { WORLD } from './config.js';

export function buildWorld() {
  const rnd = mulberry(20261226);
  const trees = [], rocks = [], flowers = [], seeds = [], houses = [], npcs = [], shards = [];
  for (let i = 0; i < 300; i++) {
    const x = (rnd() * 2 - 1) * (WORLD.half - 14), z = (rnd() * 2 - 1) * (WORLD.half - 14);
    const h = heightAt(x, z);
    if (h < WORLD.water + 0.6 || h > 24) continue;
    if (Math.hypot(x - 62, z + 88) < 34 || Math.abs(z) < 10) continue;
    if ([[0,2],[-8,-6],[96,74],[-58,-30],[-118,112],[132,-122],[24,158]].some(([lx,lz]) => Math.hypot(x-lx, z-lz) < 19)) continue;
    trees.push({ x, z, h, s: 0.55 + rnd() * 0.65, season: seasonAt(z), hue: rnd() });
  }
  for (let i = 0; i < 130; i++) {
    const x = (rnd() * 2 - 1) * (WORLD.half - 10), z = (rnd() * 2 - 1) * (WORLD.half - 10);
    const h = heightAt(x, z);
    if (h < WORLD.water) continue;
    rocks.push({ x, z, h, s: 0.6 + rnd() * 1.8, rot: rnd() * 6.28 });
  }
  for (let i = 0; i < 700; i++) {
    const x = (rnd() * 2 - 1) * (WORLD.half - 16), z = (rnd() * 2 - 1) * (WORLD.half - 16);
    const h = heightAt(x, z);
    if (h < WORLD.water + 0.5 || h > 18) continue;
    flowers.push({ x, z, h, c: seasonAt(z) === 'spring' ? ['#ff8fb5', '#fff3a6', '#c39bff'][i % 3] : ['#ffb35c', '#ff7a59', '#e8d44d'][i % 3] });
  }
  for (let i = 0; i < 48; i++) {
    const a = rnd() * Math.PI * 2, d = 24 + rnd() * 165;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    seeds.push({ x, z, h: heightAt(x, z), got: false, phase: rnd() * 6.28 });
  }
  const houseSpots = [[48, -98], [76, -98], [48, -74], [78, -76], [62, -108], [38, -88], [88, -90], [62, -66]];
  for (const [x, z] of houseSpots) houses.push({ x, z, h: heightAt(x, z), rot: rnd() * 0.8 - 0.4, c: ['#f2d5a0', '#e8b4a0', '#cfe3b8'][houses.length % 3] });
  const npcNames = ['Elder Mira', 'Pip', 'Sana', 'Old Bram', 'Wren', 'Tomas'];
  npcNames.forEach((name, i) => {
    const x = 62 + Math.cos(i * 1.7) * 18, z = -88 + Math.sin(i * 1.7) * 15;
    npcs.push({ name, x, z, h: heightAt(x, z), a: rnd() * 6.28, home: { x, z }, c: ['#7a4fd0', '#2e9e8b', '#d05a4f', '#4f7ad0', '#c9a227', '#8b5a2b'][i] });
  });
  for (let i = 0; i < 42; i++) {
    const x = (rnd() * 2 - 1) * (WORLD.half - 20);
    shards.push({ x, z: (rnd() - 0.5) * 7, h: 9 + rnd() * 16, s: 0.7 + rnd() * 1.6, phase: rnd() * 6.28 });
  }
  return { trees, rocks, flowers, seeds, houses, npcs, shards, riverXAt };
}
