// THE WORLD FOLDS IN HALF — an open world crossed on foot or by skiff,
// spring in the south, autumn in the north, one glowing seam between.
import { WORLD, PLAYER, SKIFF, CAMERA, DAY } from './config.js';
import { heightAt, seasonAt } from './land-that-folds.js';
import { buildWorld } from './world-placed-by-hand.js';
import { QUESTS, ENDING } from './quests-that-cross-seasons.js';
import { bindInput, down, mouse } from './input-with-weight.js';
import { makeCamera, flushPolys } from './painter-of-polygons.js';
import { drawSky, drawFalling } from './sky-that-changes-mood.js';
import { drawTerrain } from './terrain-with-a-seam.js';
import { drawWorldThings, drawPeople, drawSeedsAndSkiff, drawFlowers } from './things-standing-in-the-world.js';
import { drawHud } from './hud-that-points-the-way.js';
import { sfx, wakeAudio } from './sounds-the-seam-makes.js';
import { clamp, dist2d, angleLerp } from './random-that-remembers.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.getElementById('fallback').remove();
const world = buildWorld();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  t: 0, dayT: DAY.start, yaw: 0.4, pitch: 0.34, camDist: CAMERA.dist,
  player: { x: 54, z: -72, y: 0, vy: 0, moving: false, face: 0.4 },
  skiff: { x: 70, z: -80, y: 0, face: -0.6 },
  driving: false, stamina: 1, seeds: 0, questIndex: 0, showMap: false,
  toast: 'WASD to walk · drag mouse to look · M for the folded map', toastT: 6,
  season: 'spring', stepAcc: 0, wasNorth: false,
};
state.player.y = heightAt(state.player.x, state.player.z);
state.skiff.y = heightAt(state.skiff.x, state.skiff.z) + SKIFF.hover;

function toast(msg, secs = 5) { state.toast = msg; state.toastT = secs; }
function currentTarget() {
  const q = QUESTS[state.questIndex];
  if (!q) return null;
  if (q.at) return q.at;
  if (q.vehicle) return [state.skiff.x, state.skiff.z];
  if (q.seeds) {
    let best = null, bd = 1e9;
    for (const s of world.seeds) if (!s.got) { const d = dist2d(state.player, s); if (d < bd) { bd = d; best = s; } }
    return best ? [best.x, best.z] : null;
  }
  return null;
}
function completeQuest() {
  const q = QUESTS[state.questIndex];
  sfx.quest();
  state.questIndex++;
  if (state.questIndex >= QUESTS.length) toast(ENDING, 12);
  else toast(`✓ ${q.title} — next: ${QUESTS[state.questIndex].title}`, 6);
}
function checkQuest() {
  const q = QUESTS[state.questIndex];
  if (!q) return;
  if (q.at && Math.hypot(state.player.x - q.at[0], state.player.z - q.at[1]) < q.r) completeQuest();
  else if (q.seeds && state.seeds >= q.seeds) completeQuest();
  else if (q.vehicle && state.driving) completeQuest();
}
bindInput(canvas, (code) => {
  wakeAudio();
  if (code === 'KeyM') state.showMap = !state.showMap;
  if (code === 'Space' && !state.driving && state.player.y <= heightAt(state.player.x, state.player.z) + 0.05) {
    state.player.vy = PLAYER.jump; sfx.jump();
  }
  if (code === 'KeyE') {
    if (state.driving) { state.driving = false; state.player.x = state.skiff.x + 4; state.player.z = state.skiff.z; toast('Stepped off the skiff.'); }
    else if (dist2d(state.player, state.skiff) < 9) { state.driving = true; sfx.engine(); toast('Hover skiff — WASD to sail the land, E to step off.'); }
    else toast('The skiff waits in Petal Village — follow the route.');
  }
});

function update(dt) {
  state.t += dt;
  state.dayT = (state.dayT + dt / DAY.seconds) % 1;
  state.toastT -= dt;
  if (mouse.down) {
    state.yaw += mouse.dx * 0.005;
    state.pitch = clamp(state.pitch + mouse.dy * 0.004, 0.05, 1.05);
  }
  mouse.dx = 0; mouse.dy = 0;
  state.camDist = clamp(state.camDist + mouse.wheel * 3, 14, 58); mouse.wheel = 0;

  const fwd = (down('KeyW', 'ArrowUp') ? 1 : 0) - (down('KeyS', 'ArrowDown') ? 1 : 0);
  const strafe = (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0);
  const sprint = down('ShiftLeft', 'ShiftRight') && state.stamina > 0.02;
  state.stamina = clamp(state.stamina + (sprint && fwd ? -dt * 0.22 : dt * 0.14), 0, 1);
  const body = state.driving ? state.skiff : state.player;
  const speed = state.driving ? SKIFF.speed : sprint ? PLAYER.sprint : PLAYER.walk;
  const sin = Math.sin(state.yaw), cos = Math.cos(state.yaw);
  let mx = (sin * fwd + cos * strafe), mz = (cos * fwd - sin * strafe);
  const len = Math.hypot(mx, mz) || 1;
  body.moving = !!(fwd || strafe);
  if (body.moving) {
    body.x = clamp(body.x + (mx / len) * speed * dt, -WORLD.half + 6, WORLD.half - 6);
    body.z = clamp(body.z + (mz / len) * speed * dt, -WORLD.half + 6, WORLD.half - 6);
    body.face = angleLerp(body.face, Math.atan2(mx, mz), dt * 8);
    state.stepAcc += speed * dt;
    if (!state.driving && state.stepAcc > 4.4) { state.stepAcc = 0; sfx.step(); }
  }
  const ground = heightAt(body.x, body.z);
  if (state.driving) {
    state.skiff.y += ((ground + SKIFF.hover + Math.sin(state.t * 3) * 0.25) - state.skiff.y) * dt * 5;
    state.player.x = state.skiff.x; state.player.z = state.skiff.z; state.player.y = state.skiff.y + 0.8;
    state.player.moving = body.moving;
  } else {
    state.player.vy -= PLAYER.gravity * dt;
    state.player.y += state.player.vy * dt;
    if (state.player.y < ground) { state.player.y = ground; state.player.vy = 0; }
    if (ground < WORLD.water - 0.4) { state.player.y = Math.max(state.player.y, WORLD.water - 0.4); }
  }
  // NPCs amble around home
  for (const n of world.npcs) {
    n.a += Math.sin(state.t * 0.4 + n.x) * dt * 0.7;
    n.x += Math.sin(n.a) * dt * 1.6; n.z += Math.cos(n.a) * dt * 1.6;
    if (Math.hypot(n.x - n.home.x, n.z - n.home.z) > 16) n.a += Math.PI;
    n.h = heightAt(n.x, n.z); n.moving = true;
  }
  // seeds
  for (const s of world.seeds) {
    if (!s.got && Math.hypot(state.player.x - s.x, state.player.z - s.z) < 3.4) {
      s.got = true; state.seeds++; sfx.seed(state.seeds);
      toast(`✦ Spring seed ${state.seeds}/48 gathered`, 2.6);
    }
  }
  const north = state.player.z > 0;
  if (north !== state.wasNorth) {
    state.wasNorth = north; sfx.seam();
    toast(north ? '🍂 You crossed the seam — autumn.' : '🌸 Back across the seam — spring.', 4);
  }
  state.season = seasonAt(state.player.z);
  checkQuest();
}

function stageShot(name) {
  const P = state.player;
  if (name === 'cover') { P.x = 20; P.z = -46; state.yaw = 0.02; state.pitch = 0.38; state.camDist = 36; state.seeds = 7; state.questIndex = 6; }
  if (name === 'village') { P.x = 50; P.z = -74; state.yaw = 2.3; state.pitch = 0.44; state.camDist = 30; state.seeds = 4; state.questIndex = 1; }
  if (name === 'skiff') { state.driving = true; state.skiff.x = 68; state.skiff.z = 38; P.x = 68; P.z = 38; state.yaw = 1.15; state.pitch = 0.4; state.camDist = 42; state.seeds = 16; state.questIndex = 8; }
  if (name === 'map') { P.x = 10; P.z = -20; state.yaw = 0.2; state.showMap = true; state.seeds = 21; state.questIndex = 9; }
  P.y = heightAt(P.x, P.z);
  if (state.driving) { state.skiff.y = heightAt(state.skiff.x, state.skiff.z) + SKIFF.hover; P.y = state.skiff.y + 0.8; }
  state.season = seasonAt(P.z); state.wasNorth = P.z > 0;
  state.toastT = 0; state.t = 12;
}
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else state.t += dt * 0.15;
  const W = canvas.width, H = canvas.height;
  const focus = state.driving ? state.skiff : state.player;
  const dist = state.driving ? Math.max(state.camDist, CAMERA.driveDist) : state.camDist;
  const camX = focus.x - Math.sin(state.yaw) * dist * Math.cos(state.pitch);
  const camZ = focus.z - Math.cos(state.yaw) * dist * Math.cos(state.pitch);
  const camY = Math.max(heightAt(camX, camZ) + 3, focus.y + CAMERA.height * Math.sin(state.pitch + 0.35));
  const cam = makeCamera(camX, camY, camZ, state.yaw, state.pitch - 0.18);
  drawSky(ctx, cam, W, H, state.dayT, state.season);
  drawTerrain(cam, focus.x, focus.z, state.t);
  drawWorldThings(cam, world, state.t);
  flushPolys(ctx, cam, W, H);
  drawFlowers(ctx, cam, W, H, world);
  drawSeedsAndSkiff(ctx, cam, W, H, world, state.skiff, state.t);
  drawPeople(ctx, cam, W, H, world, state.player, state.t);
  // quest beacon: a pillar of light you can navigate by
  const target = currentTarget();
  if (target && !state.showMap) {
    const gy = heightAt(target[0], target[1]);
    const top = { x: 0, y: 0 }, bot = { x: 0, y: 0 };
    const pTop = projectPoint(cam, target[0], gy + 46, target[1], W, H);
    const pBot = projectPoint(cam, target[0], gy, target[1], W, H);
    if (pTop && pBot) {
      const g = ctx.createLinearGradient(0, pTop.y, 0, pBot.y);
      g.addColorStop(0, 'rgba(255,217,120,0)'); g.addColorStop(1, 'rgba(255,217,120,0.75)');
      ctx.fillStyle = g;
      const wdt = Math.max(5, pBot.s * 1.6);
      ctx.fillRect(pBot.x - wdt / 2, pTop.y, wdt, pBot.y - pTop.y);
      ctx.fillStyle = '#ffd34d'; ctx.font = `800 ${Math.max(18, pBot.s * 2.2)}px Georgia,serif`; ctx.textAlign = 'center';
      ctx.fillText('◆', pTop.x, pTop.y - 8); ctx.textAlign = 'left';
    }
  }
  drawFalling(ctx, W, H, state.t, state.season);
  drawHud(ctx, W, H, {
    ...state, target, riverXAt: world.riverXAt,
    targetDist: target ? Math.hypot(state.player.x - target[0], state.player.z - target[1]) : null,
    quest: QUESTS[state.questIndex] || null,
  });
  requestAnimationFrame(frame);
}
import { project as projectPoint } from './painter-of-polygons.js';
requestAnimationFrame(frame);
