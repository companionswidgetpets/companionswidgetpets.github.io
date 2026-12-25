/*
 * From the page into the tank: tap a fish and it leaps out of the tray, over the rim and in, where
 * the engine's own splash takes over. A bug simply flies there.
 *
 *   leap(scene, 'clownfish', pictureInTheTray, layer)     layer: a positioned element over both
 */
window.leap = (scene, id, from, layer) => {
  'use strict';
  if (calm.matches || !from || !layer) { scene.add(id); return; }
  const TAU = Math.PI * 2, bug = scene.garden, up = bug ? 1.15 : 0.52;
  const base = layer.getBoundingClientRect(), a = from.getBoundingClientRect(), tank = (scene.el.closest('.frame') || scene.el).getBoundingClientRect();
  scene.add(id, bug ? { drop: false, hold: up } : { wait: up });
  const to = scene.landing(id, up), img = new Image(), t0 = performance.now();
  const p0 = { x: a.left - base.left + a.width / 2, y: a.top - base.top + a.height / 2 }, p1 = { x: tank.left - base.left + to.x, y: tank.top - base.top + to.y };
  const draw = (x, y, size, turn, flip, thin = 1) => {
    img.style.width = `${size}px`;
    img.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scaleX(${(flip ? -1 : 1) * thin}) rotate(${turn}rad)`;
  };
  img.src = from.src;
  img.alt = '';
  layer.append(img);
  let over; // the last part of the leap is cut off by the rim, so the fish goes in behind the glass
  const step = (now) => {
    const t = (now - t0) / 1000, k = Math.min(t / up, 1), size = a.width + (to.size - a.width) * k;
    if (bug) {
      if (k >= 1) { img.remove(); return; }
      const e = k * k * (3 - 2 * k), stray = Math.sin(k * Math.PI);
      draw(p0.x + (p1.x - p0.x) * e + Math.sin(t * 9) * 16 * stray, p0.y + (p1.y - p0.y) * e + Math.cos(t * 13) * 9 * stray, size, to.flaps ? Math.sin(t * 8) * 0.2 : (to.lie || 0) * k, to.right, to.flaps ? 1 - 0.62 * (1 - Math.cos(TAU * 4 * t)) / 2 : 1);
    } else if (k < 1) {
      draw(p0.x + (p1.x - p0.x) * k, p0.y + (p1.y - p0.y) * (1 - (1 - k) ** 2), size, 1.15 * (1 - k) ** 0.8, to.right);
    } else {
      const s = t - up;
      if (s > to.fall + 0.1) { over?.remove(); img.remove(); return; }
      if (!over) {
        over = document.createElement('div');
        over.className = 'leap__over';
        over.style.cssText = `left:${tank.left - base.left - 80}px;width:${tank.width + 160}px;top:${tank.top - base.top - 300}px;height:300px`;
        over.append(img);
        layer.append(over);
      }
      draw(to.x + 80, 300 + to.y + (to.gravity * s * s) / 2, to.size, (-0.49 * s) / to.fall, to.right);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
