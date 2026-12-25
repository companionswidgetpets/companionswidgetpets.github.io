/*
 * The home page's dive (components/Hero.astro): the sea that fills the window, and pulling
 * back from it, as the page scrolls, until it is the widget on the phone.
 *
 * The window is one camera. The sea and the phone move together under it, and the sea is
 * trimmed to the widget's shape on the way; at the end the live widget takes its place. The
 * tank in it is planted with the sea's own plants in the same places, so nothing jumps.
 */
import { Scene } from './tank.js';

const $ = (q) => document.querySelector(q);
const dive = $('[data-dive]'), view = $('.dive__view'), sea = $('.sea'), phone = $('.phone');
const words = $('.sea__words'), fits = $('.fits__words'), mist = $('.fits__mist');
const reef = JSON.parse(dive.dataset.reef);
/* When the sea and the phone just follow each other; the same condition as in Hero.astro. */
const still = matchMedia('(prefers-reduced-motion: reduce), (min-height: 2400px)');

/* As big as the widget's fish are when the widget is as big as the window. */
const unit = (w, h) => Math.max(1.45, Math.min(w / 480, h / 345));
const far = new Scene($('[data-far]'), { unit });
const near = new Scene($('[data-near]'), { unit, tapOn: sea });

/* The tank on the phone: the medium one, or the small one where the window is narrow. */
const tanks = new Map([$('#widget-wide'), $('#widget-small')].map((el) => [el, new Scene(el)]));
const showing = () => [...tanks.keys()].find((el) => el.offsetParent);

/* Plants the tank with what is growing in `crop`, the part of the sea it shows. */
function plant(crop, scene) {
  const at = Object.fromEntries(
    ['left', 'right'].map((side) => {
      const el = $(`.reef--${side}`);
      return [side, { x: el.offsetLeft, y: el.offsetTop, k: el.offsetHeight / reef.heights[side] }];
    })
  );
  scene.decorate(
    reef.growing.map(({ prop, side, x, y, size, flipped }) => {
      const p = at[side];
      return { prop, flipped, x: (p.x + x * p.k - crop.x) / crop.w, y: (p.y + y * p.k - crop.y) / crop.h, side: (size * p.k) / crop.h };
    })
  );
}

const ease = (x) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/** Where everything is before and after, or nothing when there is no pulling back. */
let shot = null;

function layout() {
  const tank = showing(), W = sea.offsetWidth, H = sea.offsetHeight;
  // The part of the sea that becomes the tank: as much as its shape allows, along the bottom.
  const ratio = tank.offsetWidth / tank.offsetHeight, w = Math.min(W, H * ratio), h = w / ratio;
  const crop = { x: (W - w) / 2, y: H - h, w, h };
  plant(crop, tanks.get(tank));
  for (const el of [sea, phone, words, fits, mist, ...tanks.keys()]) el.style.transform = el.style.clipPath = el.style.opacity = el.style.visibility = el.style.pointerEvents = el.style.translate = '';
  if (still.matches) {
    shot = null;
    return;
  }
  const v = view.getBoundingClientRect(), t = tank.getBoundingClientRect(), p = phone.getBoundingClientRect();
  shot = {
    H,
    crop,
    tank,
    // where the tank is in the window, how much smaller than the sea, and its corners
    x: t.left - v.left,
    y: t.top - v.top,
    k: t.width / w,
    corner: (30 * w) / (tank.classList.contains('tank--medium') ? 406.82 : 190),
    // and where in the phone
    inX: t.left - p.left,
    inY: t.top - p.top,
  };
  move();
}

function move() {
  if (!shot) return;
  const { H, crop, tank, x: x1, y: y1, k, corner, inX, inY } = shot;
  const box = dive.getBoundingClientRect(), p = Math.min(1, Math.max(0, -box.top / (box.height - H) / 0.86));
  const zoom = Math.exp(Math.log(k) * ease(p)), t = (1 - zoom) / (1 - k), trim = ease(p / 0.55);
  // Where the tank's part of the sea is just now.
  const x = crop.x + (x1 - crop.x) * t, y = crop.y + (y1 - crop.y) * t;
  sea.style.transform = p ? `translate(${x - crop.x * zoom}px,${y - crop.y * zoom}px) scale(${zoom})` : 'none';
  sea.style.clipPath = p ? `inset(${crop.y * trim}px ${crop.x * trim}px 0px ${crop.x * trim}px round ${corner * trim}px)` : 'none';
  phone.style.transform = `translate(${x - x1 + inX - (inX * zoom) / k}px,${y - y1 + inY - (inY * zoom) / k}px) scale(${zoom / k})`;
  const said = 1 - ease(p / 0.16);
  words.style.opacity = said;
  words.style.visibility = said ? '' : 'hidden';
  const over = ease((p - 0.9) / 0.1);
  sea.style.opacity = 1 - over;
  sea.style.visibility = over === 1 ? 'hidden' : '';
  tank.style.visibility = over ? '' : 'hidden';
  const arrived = ease((p - 0.66) / 0.24);
  mist.style.opacity = fits.style.opacity = arrived;
  fits.style.pointerEvents = arrived ? '' : 'none';
  fits.style.translate = `0 ${(1 - arrived) * 26}px`;
}

let asked = false;
addEventListener(
  'scroll',
  () => {
    if (asked) return;
    asked = true;
    requestAnimationFrame(() => {
      asked = false;
      move();
    });
  },
  { passive: true }
);
/* The phone's words are there for a screen reader from the start, and someone going from link
   to link with the keyboard is taken to them. */
fits.addEventListener('focusin', () => {
  if (shot && fits.style.opacity < 1) scrollTo(0, dive.offsetTop + dive.offsetHeight - shot.H);
});
new ResizeObserver(layout).observe(view);
still.addEventListener('change', layout);

/* Nobody reads instructions: the first pinch of food falls on its own. */
setTimeout(() => {
  if (scrollY < 60 && !near.fed) near.tapAt({ x: near.size.w * 0.5, y: near.size.h * 0.63 });
}, 2600);
