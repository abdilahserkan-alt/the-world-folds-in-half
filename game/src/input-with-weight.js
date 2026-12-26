// Keyboard and mouse, remembered plainly.
export const keys = new Set();
export const mouse = { down: false, dx: 0, dy: 0, wheel: 0 };
export function bindInput(canvas, onKey) {
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) onKey(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
  addEventListener('mousemove', (e) => { if (mouse.down) { mouse.dx += e.movementX; mouse.dy += e.movementY; } });
  canvas.addEventListener('wheel', (e) => { mouse.wheel += Math.sign(e.deltaY); }, { passive: true });
}
export const down = (...codes) => codes.some((c) => keys.has(c));
