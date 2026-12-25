/*
 * Everything on the site that swims, flies or crawls, moving the way it does in the app.
 *
 * A scene is one of two things: a tank or a garden behind glass, as the widget shows it
 * (components/Tank.astro), or open water, which fills the top of a page and has the page's
 * words in it (components/Opening.astro). Either way it is an element with a `data-tank`
 * attribute holding JSON. The scenes on a page are found when it loads and filled in as they
 * come near the screen, so a long page doesn't lay out and download every animal before it
 * can draw the first. They move only while they are on screen and the tab is in front.
 *
 * The movement is a port of the app's SwimPattern, Roam, BubbleBurst, Startle, PetalBurst and
 * Feeding. Everything is in the app's own units (the small tank is 190 across, a fish 36) and
 * scaled to the element, so a fish reads the same in a widget and in open water. Where a fish
 * is depends only on the time, as in the app, so one that was scrolled away has got on with
 * its day when it comes back. Food is the exception: who goes for it depends on what is left.
 *
 * What a tap does: food in open water, bubbles and a startled fish or two in a tank, a burst
 * of petals in a garden. Nothing, when the scene is part of a link.
 */

const TAU = Math.PI * 2;
/** A fish's picture, in units. */
const GLYPH = 36;
/** The top of a tank: where bubbles pop, and the nearest to it a fish goes. */
const WATERLINE = 23;
const CEILING = 35;
/** How far above the bottom edge something that keeps to the bed rests. */
const BED = 5;
const MEDIUM = (190 * 364) / 170;
const SIZES = {
  small: { w: 190, h: 190 },
  medium: { w: MEDIUM, h: 190 },
  large: { w: MEDIUM, h: MEDIUM * (382 / 364) },
  watch: { w: 190, h: (190 * 248) / 208 },
};
/** A phone: fewer animals, a little smaller. The CSS draws the line in the same place. */
const phone = matchMedia('(max-width: 700px)');

/** Whether the visitor has asked for less movement: every scene then holds still. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

const now = () => Date.now() / 1000;
const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
const smooth = (x) => {
  const k = clamp(x, 0, 1);
  return k * k * (3 - 2 * k);
};
const mix = (a, b, k) => a + (b - a) * k;
const rand = (lo, hi) => lo + Math.random() * (hi - lo);

/* ---------- a small seeded generator, so a fish swims the same way on every visit */

function hash(str) {
  let h1 = 0xdeadbeef ^ 0x9e3779b9, h2 = 0x41c6ce57 ^ 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0) * 4294967296 + (h1 >>> 0);
}

function rng(seed) {
  let a = hash(String(seed)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (r, [lo, hi]) => lo + (hi - lo) * r();

/* ---------- fish: SwimPattern and the SwimStyle recipes */

/* The ranges a pattern is drawn from, per style. Rates are radians a second at the normal
   speed in the small tank; `feeds` is how fast it goes after food, beside a swimmer. */
const RECIPES = {
  swimmer: { depth: [0.1, 0.9], glide: [0.25, 0.45], drift: [0.08, 0.16], bob: [3, 7], bobRate: [0.8, 1.4], bed: false, turns: true, lean: 0, feeds: 1 },
  floater: { depth: [0.1, 0.9], glide: [0.15, 0.28], drift: [0.05, 0.1], bob: [1, 2], bobRate: [0.3, 0.5], bed: false, turns: true, lean: 0, feeds: 0.5 },
  creeper: { depth: [1, 1], glide: [0.02, 0.035], drift: [0.008, 0.014], bob: [0, 0], bobRate: [0.2, 0.3], bed: true, turns: false, lean: (15 * Math.PI) / 180, feeds: 0 },
  uprightCreeper: { depth: [1, 1], glide: [0.02, 0.035], drift: [0.008, 0.014], bob: [0, 0], bobRate: [0.2, 0.3], bed: true, turns: false, lean: 0, feeds: 0 },
  crawler: { depth: [1, 1], glide: [0.08, 0.13], drift: [0.03, 0.045], bob: [0.5, 1.2], bobRate: [0.8, 1.4], bed: true, turns: true, lean: 0, feeds: 0 },
};

class Swing {
  constructor(period, distance, phase) {
    this.w = TAU / period;
    this.d = distance / 2;
    this.phase = phase;
  }
  offset(t) {
    return this.d * (1 - Math.cos(this.w * t + this.phase));
  }
  velocity(t) {
    return this.d * Math.sin(this.w * t + this.phase) * this.w;
  }
}

class SwimPattern {
  constructor(seed, style, rate, paceWidth) {
    const r = rng(seed), k = RECIPES[style];
    this.recipe = k;
    this.paceWidth = paceWidth;
    this.depth = between(r, k.depth);
    this.glide = [TAU / (between(r, k.glide) * rate), r() * TAU];
    this.drift = [TAU / (between(r, k.drift) * rate), r() * TAU];
    this.bobHeight = between(r, k.bob);
    this.bob = [TAU / (between(r, k.bobRate) * rate), r() * TAU];
  }
  pose(t, area) {
    // Wider water takes longer to cross: the fish keeps its pace.
    const stretch = Math.max(area.w / this.paceWidth, 0.2);
    const glide = new Swing(this.glide[0] * stretch, 0.7 * area.w, this.glide[1]);
    const drift = new Swing(this.drift[0] * stretch, 0.3 * area.w, this.drift[1]);
    const bob = new Swing(this.bob[0], 2 * this.bobHeight, this.bob[1]);
    const right = glide.velocity(t) + drift.velocity(t) > 0;
    return {
      x: area.x + glide.offset(t) + drift.offset(t),
      y: area.y + this.depth * area.h - this.bobHeight + bob.offset(t),
      right: this.recipe.turns && right,
      lean: right ? -this.recipe.lean : this.recipe.lean,
      tilt: 0,
    };
  }
}

/* Prop.pictureFrame: where a prop's whole picture goes for a placement, in units. */
function propFrame(prop, at, size) {
  const [fx, fy, fw, fh] = prop.footprint, [pw, ph] = prop.size;
  const side = at.side * size.h, k = Math.min(side / fw, side / fh);
  let x = at.x * size.w - (fx + fw / 2) * k;
  if (at.flipped) x += (fx - (pw - (fx + fw))) * k;
  return { x, y: at.y * size.h - (fy + fh) * k, w: pw * k, h: ph * k };
}

/* ---------- bugs: Roam

   A bug's time is a string of outings. It sets off from where it has been sitting, goes to
   a place it has picked on one of the plants, and sits there until the next. Like a swim it
   is a pure function of time, drawn from the bug's seed. The app reads where a bug can land
   from the props' outlines; here each plant has one perch, at its top. */

const FLIGHTS = {
  flutterer: { outing: 22, rest: [5.5, 9], reach: [28, 50], hop: 1.95, pause: 0 },
  hoverer: { outing: 19, rest: [3, 5.5], reach: [32, 62], hop: 1.5, pause: 0.35 },
};
/** How closed the wings are at `beats` a second: 0 open, 1 shut. */
const wings = (t, beats) => (1 - Math.cos(TAU * beats * t)) / 2;

class Roam {
  /** `perches` are the ones that are this bug's to land on; `top` and `ground` its bounds. */
  constructor(seed, bug, side, size, perches, rate, top = 0, ground = 8) {
    Object.assign(this, { seed, bug, side, size, perches, rate, ground });
    const inset = side / 2 + 4;
    this.air = { x0: inset, x1: size.w - inset, y0: top + inset + 8, y1: size.h - inset };
    this.flight = FLIGHTS[bug.style];
    this.offset = rng(`${seed}|offset`)();
    if (this.flight) {
      // A bigger garden has further to go between its plants, and more to see.
      const expanse = (this.air.x1 - this.air.x0 + this.air.y1 - this.air.y0) / 284;
      this.beat = this.flight.outing * Math.sqrt(clamp(expanse, 1, 4));
    }
    this.outings = new Map();
  }

  within(p) {
    return { x: clamp(p.x, this.air.x0, this.air.x1), y: clamp(p.y, this.air.y0, this.air.y1) };
  }

  /* Where it sits after its `i`th flight: each of its perches in turn, or, with none to its
     name, a spot in the air. */
  stop(i) {
    const r = rng(`${this.seed}|stop|${i}`), n = this.perches.length, turn = (r() * 2 - 1) * 0.3;
    if (n) {
      const p = this.perches[((i % n) + n) % n];
      return { ...this.within({ x: p.x, y: p.y - this.bug.stand * this.side }), lean: this.bug.fromAbove ? turn : 0, perched: true };
    }
    return { x: mix(this.air.x0, this.air.x1, r()), y: mix(this.air.y0, this.air.y1, r()), lean: 0, perched: false };
  }

  outing(i) {
    const known = this.outings.get(i);
    if (known) return known;
    if (this.outings.size > 12) this.outings.clear();
    const { flight, beat } = this, r = rng(`${this.seed}|way|${i}`);
    const from = this.stop(i - 1), to = this.stop(i);
    const start = (i + this.offset) * beat, arrival = start + beat - between(r, flight.rest);
    const above = (p) => this.within({ x: p.x + (r() < 0.5 ? -1 : 1) * (11 + 15 * r()), y: p.y - 14 - 14 * r() });
    const hops = Math.max(3, Math.round((arrival - start) / (flight.hop + flight.pause)));
    const points = [from, above(from)], last = above(to);
    let heading = r() * TAU;
    while (points.length < hops - 1) {
      const here = points[points.length - 1], range = (hops - points.length - 1) * flight.reach[1];
      let best = null;
      for (let n = 0; n < 8; n++) {
        const way = heading + (r() * 2 - 1) * 1.9, length = between(r, flight.reach);
        const p = { x: here.x + Math.cos(way) * length, y: here.y + Math.sin(way) * length * 0.8 }, kept = this.within(p);
        const fault = Math.hypot(p.x - kept.x, p.y - kept.y) + Math.max(Math.hypot(last.x - kept.x, last.y - kept.y) - range, 0);
        if (!best || fault < best.fault) best = { p: kept, way, fault };
        if (fault === 0) break;
      }
      points.push(best.p);
      heading = best.way;
    }
    points.push(last, to);
    // The time is shared out by how far each hop is, though less than evenly.
    const efforts = points.slice(1).map((p, n) => Math.sqrt(Math.hypot(p.x - points[n].x, p.y - points[n].y) + 12) * (0.85 + 0.3 * r()));
    const total = efforts.reduce((a, b) => a + b, 0);
    let time = start;
    const knots = points.map((p, n) => {
      if (n) time += (efforts[n - 1] / total) * (arrival - start);
      return { x: p.x, y: p.y, time };
    });
    const made = { start, arrival, from, to, knots };
    this.outings.set(i, made);
    return made;
  }

  /* Along the knots by a curve that passes through each (Catmull-Rom). */
  at(knots, t) {
    const end = knots.length - 1;
    if (t <= knots[0].time) return knots[0];
    if (t >= knots[end].time) return knots[end];
    let n = 0;
    while (knots[n + 1].time < t) n++;
    const a = knots[Math.max(0, n - 1)], b = knots[n], c = knots[n + 1], d = knots[Math.min(end, n + 2)];
    const raw = (t - b.time) / (c.time - b.time);
    const k = this.flight.pause ? smooth(raw * 1.25) : raw; // a hoverer hangs before it goes on
    const curve = (p, q, s, u) => 0.5 * (2 * q + (s - p) * k + (2 * p - 5 * q + 4 * s - u) * k * k + (3 * q - p - 3 * s + u) * k * k * k);
    return this.within({ x: curve(a.x, b.x, c.x, d.x), y: curve(a.y, b.y, c.y, d.y) });
  }

  pose(time) {
    const t = time * this.rate;
    return this.flight ? this.flying(t) : this.walking(t);
  }

  flying(t) {
    const o = this.outing(Math.floor(t / this.beat - this.offset));
    const p = this.at(o.knots, t), before = this.at(o.knots, t - 0.25), after = this.at(o.knots, t + 0.25);
    const vx = (after.x - before.x) * 2, vy = (after.y - before.y) * 2;
    const airborne = Math.min(o.from.perched ? smooth((t - o.start) / 0.35) : 1, o.to.perched ? smooth((o.arrival - t) / 0.45) : 1);
    const sitting = t - o.start < o.arrival - t ? o.from : o.to;
    if (this.bug.fromAbove) {
      const effort = 0.55 + 0.45 * smooth((8 - vy) / 20);
      return {
        x: p.x,
        y: p.y + 1.5 * Math.sin(TAU * 3.1 * t) * airborne * effort,
        lean: mix(sitting.lean, 0.6 * Math.tanh(vx / 24), airborne),
        sx: 1 - mix(0.34 * wings(t, 0.21), 0.62 * wings(t, 3.1) * effort, airborne),
        sy: 1,
        lie: 0,
        right: false,
      };
    }
    // Which way it last went, so it doesn't turn about while it hangs or sits.
    if (Math.abs(vx) > 2) this.right = vx > 0;
    return {
      x: p.x,
      y: p.y + (0.45 * Math.sin(TAU * 7.3 * t) + 0.8 * Math.sin(TAU * 0.9 * t)) * airborne,
      lean: sitting.lean * (1 - airborne),
      lie: mix((this.bug.lie * Math.PI) / 180, -0.3 * Math.tanh(Math.abs(vx) / 40), airborne),
      sx: 1,
      sy: 1,
      right: Boolean(this.right),
    };
  }

  /* A caterpillar: along the ground from its home to somewhere new, a wait, and back again,
     so that each walk sets off from where the last one ended. */
  walking(t) {
    const pace = 4.5, turn = 28, i = Math.floor(t / turn - this.offset);
    const where = (n) => mix(this.air.x0 + 4, this.air.x1 - 4, rng(`${this.seed}|walk|${n}`)());
    const reach = pace * (turn - 4); // as far as it can get in a turn, with time for a rest
    const outward = i % 2 === 0, home = where('home');
    const away = clamp(where(outward ? i : i - 1), home - reach, home + reach);
    const [a, b] = outward ? [home, away] : [away, home], far = Math.abs(b - a);
    const since = t - (i + this.offset) * turn, cycles = Math.max(1, Math.round(far / pace / 2));
    const through = clamp(since / (cycles * 2), 0, 1) * cycles, whole = Math.floor(through), cycle = through - whole;
    const stride = cycle * 0.25 + smooth(cycle / 0.8) * 0.75;
    const drawn = 0.11 * -Math.cos(TAU * cycle) * Math.min(smooth(since / 0.5), smooth((cycles * 2 - since) / 0.5));
    return {
      x: a + ((b - a) * Math.min(whole + stride, cycles)) / cycles,
      y: this.size.h - this.ground - this.bug.stand * this.side,
      lean: 0,
      lie: (this.bug.lie * Math.PI) / 180,
      sx: 1 + drawn,
      sy: 1 - drawn * 0.8,
      right: b > a,
    };
  }
}

/* ---------- bubbles: BubbleBurst, from a tap on the glass or a fish breathing out */

const BUBBLES = {
  tap: { count: [5, 9], size: [6, 16], shove: [6, 22], delay: 0.2 },
  breath: { count: [2, 3], size: [3, 7], shove: [4, 10], delay: 0.35 },
};

class Burst {
  constructor(scene, origin, start, kind, heading) {
    const k = BUBBLES[kind];
    this.start = start;
    this.top = scene.waterline();
    this.all = Array.from({ length: Math.round(rand(k.count[0] - 0.5, k.count[1] + 0.49)) }, (_, i) => {
      const size = k.size[0] + (k.size[1] - k.size[0]) * Math.pow(Math.random(), 1.4);
      const angle = heading === undefined ? rand(0, TAU) : heading + rand(-0.8, 0.8), far = rand(...k.shove), dy = Math.sin(angle);
      const shove = { x: far * Math.cos(angle), y: far * dy * (dy > 0 ? 0.4 : 1) }, delay = i ? rand(0, k.delay) : 0, rise = 55 + 6 * size;
      const surface = delay + Math.max(origin.y + shove.y - this.top, 0) / rise, el = scene.sprite('img', 'bubble');
      el.src = scene.options.bubble;
      return { el, origin, delay, size, shove, rise, surface, pop: surface + rand(0.1, 0.6), sway: size * 0.35, rate: rand(3.5, 6), phase: rand(0, TAU) };
    });
    this.end = start + Math.max(...this.all.map((b) => b.pop)) + 0.14;
  }
  draw(t, u) {
    const age = t - this.start;
    for (const b of this.all) {
      const a = age - b.delay, popped = age - b.pop;
      if (a <= 0 || popped >= 0.14) {
        b.el.style.opacity = 0;
        continue;
      }
      const x = b.origin.x + b.shove.x * (1 - Math.exp(-14 * a)) + b.sway * (Math.sin(b.rate * a + b.phase) - Math.sin(b.phase));
      const y = Math.max(b.origin.y + b.shove.y * (1 - Math.exp(-14 * a)) - b.rise * a, this.top);
      const grown = b.size * (1 - Math.exp(-16 * a)) * (1 + 0.0006 * Math.max(b.origin.y - y, 0)) * (popped > 0 ? 1 + (0.5 * popped) / 0.14 : 1);
      const flat = 1 - 0.15 * clamp((age - b.surface) / 0.2, 0, 1), px = grown * u;
      b.el.style.opacity = popped > 0 ? 1 - popped / 0.14 : 0.95;
      b.el.style.width = b.el.style.height = `${px}px`;
      b.el.style.transform = `translate(${x * u - px / 2}px, ${y * u - px / 2}px) scaleY(${flat})`;
    }
  }
  clear() {
    for (const b of this.all) b.el.remove();
  }
}

/* ---------- petals: PetalBurst, a tap on a garden

   Each piece flies out, the air stops it almost at once, and it comes down swinging and
   turning over. All a burst's petals are off one kind of flower. */

const FLOWERS = [['#ffdbeb', '#ff80b5'], ['#ffffff', '#ffedb3'], ['#ffe866', '#ffab14'], ['#d4a8ff', '#823de0'], ['#ff9970', '#ed402e']];
const GRASS = ['#6cc04a', '#4fa83d', '#8fd35c'];
let lastFlower = -1;

class Petals {
  constructor(scene, origin, start) {
    const r = Math.random, count = 12 + Math.floor(r() * 4), first = r() * TAU;
    let flower = Math.floor(r() * FLOWERS.length);
    if (flower === lastFlower) flower = (flower + 1) % FLOWERS.length;
    lastFlower = flower;
    this.start = start;
    this.all = Array.from({ length: count }, (_, i) => {
      const petal = i % 3 !== 2, way = first + i * 2.39996, far = 58 * Math.sqrt((i + r()) / count), ground = scene.size.h - 4 - r() * 12;
      const fly = { x: clamp(origin.x + far * Math.cos(way), 10, scene.size.w - 10) - origin.x, y: far * Math.sin(way) - 14 };
      if (fly.y > 0) fly.y *= 0.5;
      const fall = petal ? 24 + 14 * r() : 34 + 16 * r(), land = Math.max(0.4, (ground - origin.y - fly.y) / fall + 0.4);
      const length = petal ? 10 + 6 * r() : 14 + 8 * r(), breadth = length * (petal ? 0.62 + 0.25 * r() : 0.2);
      const el = scene.sprite('i', petal ? 'petal' : 'petal petal--grass');
      el.style.background = petal ? `linear-gradient(to top, ${FLOWERS[flower][1]}, ${FLOWERS[flower][0]} 70%)` : GRASS[Math.floor(r() * GRASS.length)];
      return {
        el, origin, fly, fall, land, length, breadth,
        swing: 5 + 6 * r(), rate: 2 + 1.4 * r(), phase: r() * TAU,
        rest: petal ? r() * TAU : Math.PI / 2 + (r() - 0.5) * 0.6,
        turn: (r() - 0.5) * 2.4, tumble: 1.6 + 2 * r(), gone: land + 0.9 + 1.3 * r(),
      };
    });
    this.end = start + Math.max(...this.all.map((p) => p.gone)) + 0.6;
  }
  draw(t, u) {
    const age = t - this.start;
    for (const p of this.all) {
      const a = Math.min(age, p.land), left = p.land - a, sway = (1 - Math.exp(-2 * a)) * smooth(left / 0.5 + 0.15);
      const x = p.origin.x + p.fly.x * (1 - Math.exp(-7 * a)) + p.swing * sway * Math.sin(p.rate * a + p.phase);
      const y = p.origin.y + p.fly.y * (1 - Math.exp(-7 * a)) + p.fall * Math.max(0, a - (1 - Math.exp(-2.5 * a)) / 2.5);
      const w = p.breadth * u, h = p.length * u;
      p.el.style.opacity = clamp((p.gone + 0.6 - age) / 0.6, 0, 1);
      p.el.style.width = `${w}px`;
      p.el.style.height = `${h}px`;
      p.el.style.transform = `translate(${x * u - w / 2}px, ${y * u - h / 2}px) rotate(${p.rest - p.turn * left}rad) scaleX(${mix(1, Math.cos(p.tumble * left), 0.8).toFixed(3)}) scale(${Math.min(1, age * 12).toFixed(3)})`;
    }
  }
  clear() {
    for (const p of this.all) p.el.remove();
  }
}

/* ---------- food: a pinch of flakes, and a heart from whoever gets one */

const FLAKES = ['#fa9429', '#e84f38', '#ffcc3d', '#9e5e2e'];

class Pinch {
  constructor(scene, origin, start) {
    this.start = start;
    this.all = Array.from({ length: Math.round(rand(5, 7)) }, () => {
      const el = scene.sprite('i', 'flake'), w = rand(3.8, 6.2);
      el.style.background = FLAKES[Math.floor(Math.random() * FLAKES.length)];
      return {
        el, w, h: w * rand(0.55, 0.8),
        x0: origin.x + rand(-5, 5), y0: origin.y + rand(-4, 4), fan: rand(-26, 26), hop: rand(-14, -2), sink: rand(13, 21),
        sway: rand(3, 7), rate: rand(1.4, 2.4), phase: rand(0, TAU), tumble: rand(2, 4), lean: rand(0, TAU),
        bed: scene.size.h - rand(5, 14), eaten: null, x: origin.x, y: origin.y,
      };
    });
    this.end = start + 26;
  }
  draw(t, u) {
    const age = t - this.start;
    for (const f of this.all) {
      const spent = 1 - Math.exp(-3.2 * age);
      f.x = f.x0 + f.fan * spent + f.sway * Math.sin(f.rate * age + f.phase) * smooth(age);
      f.y = Math.min(f.y0 + f.hop * spent + f.sink * Math.max(0, age - 0.5), f.bed);
      let k = 1 - Math.exp(-22 * age), x = f.x, y = f.y;
      if (f.eaten) {
        const s = clamp((t - f.eaten.t) / 0.14, 0, 1);
        x = mix(f.eaten.x, f.eaten.mx, s);
        y = mix(f.eaten.y, f.eaten.my, s);
        k *= 1 - s;
      }
      const turn = f.tumble * age + f.phase, w = f.w * u, h = f.h * u * (0.25 + 0.75 * Math.abs(Math.cos(turn)));
      f.el.style.opacity = clamp((this.end - 1 - t) / 1.5, 0, 1);
      f.el.style.width = `${w}px`;
      f.el.style.height = `${h}px`;
      f.el.style.transform = `translate(${x * u - w / 2}px, ${y * u - h / 2}px) rotate(${f.lean}rad) scale(${k.toFixed(3)})`;
    }
    if (this.all.every((f) => f.eaten && t - f.eaten.t > 0.2)) this.end = t;
  }
  clear() {
    for (const f of this.all) f.el.remove();
  }
}

const HEART =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='0' y2='1'%3E%3Cstop stop-color='%23ff8fa8'/%3E%3Cstop offset='1' stop-color='%23ff3b62'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23g)' d='M12 21.2 2.9 12.4A6.2 6.2 0 0 1 11.6 3.6l.4.4.4-.4a6.2 6.2 0 0 1 8.7 8.8z'/%3E%3C/svg%3E";

/* ---------- the time or the date in a corner

   In the page's language. A visitor whose browser speaks that language keeps their own
   region's habits (9 Nov or Nov 9, a 24-hour clock or not); Chinese always follows the
   page, whose script the region would change. */

const PAGE = document.documentElement.lang || undefined;
const LANG = PAGE && !PAGE.startsWith('zh') && (navigator.language || '').split('-')[0] === PAGE.split('-')[0] ? undefined : PAGE;

function complication(el) {
  const write = () => {
    const d = new Date();
    el.textContent =
      el.dataset.kind === 'time'
        ? d.toLocaleTimeString(LANG, { hour: 'numeric', minute: '2-digit' })
        : d.toLocaleDateString(LANG, { weekday: 'short', day: 'numeric', month: 'short' });
    setTimeout(write, 15000);
  };
  write();
}

/* ---------- the loop: one frame for every scene that is on screen */

const scenes = new Set(), awake = new Set();
let frame = 0;

function loop() {
  frame = 0;
  if (document.hidden || !awake.size) return;
  const t = now();
  for (const scene of awake) scene.tick(t);
  frame = requestAnimationFrame(loop);
}
function wake() {
  if (!frame && awake.size && !document.hidden) frame = requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', wake);

const seen = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const scene = e.target.scene;
      if (e.isIntersecting && !calm.matches) awake.add(scene);
      else awake.delete(scene);
      if (e.isIntersecting) scene.draw(now());
    }
    wake();
  },
  { rootMargin: '60px' }
);
calm.addEventListener('change', () => {
  awake.clear();
  for (const { el } of scenes) {
    seen.unobserve(el);
    seen.observe(el);
  }
});

/* ---------- a scene */

export class Scene {
  /**
   * What the element's JSON may hold (Tank.astro and lib/scene.ts write it):
   *
   *   id        keeps this scene's animals out of step with the other scenes'
   *   habitat   'tank' or 'garden'
   *   fish      [{ seed, alt, species, far, lane, only }], in the order they were put in
   *   props     [{ prop, x, y, side, flipped }], for a tank: open water's plants are CSS
   *   size      'small', 'medium', 'large' or 'watch', for a tank
   *   unit      pixels to a unit in open water: [on a phone, elsewhere]
   *   below     a selector: open water's words, which every animal stays under
   *   perches   a selector: open water's plants, for the bugs to land on
   *   bed       how far above the bottom edge the bed is, in units
   *   tap       'food', 'bubbles' or 'petals'
   *   bubble    the bubble's picture; without it nobody breathes out
   *
   * A script can pass more, or override: `unit` as a function of the width and height, and
   * `tapOn`, the element whose taps count.
   */
  constructor(el, more = {}) {
    const o = (this.options = { habitat: 'tank', fish: [], props: [], speed: -1, fishSize: -1, dash: 1, ...JSON.parse(el.dataset.tank || '{}'), ...more });
    this.el = el;
    el.scene = this;
    this.open = !o.size;
    this.garden = o.habitat === 'garden';
    this.rate = 1 + o.speed / 8;
    this.fishScale = [0.75, 0.9, 1, 1.1, 1.25][o.fishSize + 2];
    this.offset = (hash(o.id || 'tank') % 100000) / 7;
    this.fish = [];
    this.effects = [];
    this.perches = [];
    this.pictures = [];
    this.nextBreath = now() + rand(2, 6);
    this.stage = el.querySelector('.stage') || el.appendChild(Object.assign(document.createElement('div'), { className: 'stage' }));
    this.stage.setAttribute('aria-hidden', 'true');
    this.measure();
    this.decorate(o.props);
    for (const f of o.fish) this.add(f);
    this.settle();
    if (o.tap && !el.closest('a')) this.listen();
    const corner = el.querySelector('[data-kind]');
    if (corner) complication(corner);
    const watcher = new ResizeObserver(() => {
      this.measure();
      this.settle();
      this.draw(now());
    });
    watcher.observe(el);
    // The words grow when a font arrives or the window narrows, and the animals make room.
    if (this.words) watcher.observe(this.words);
    this.draw(now());
    scenes.add(this);
    seen.observe(el);
  }

  get words() {
    const { below } = this.options;
    return below ? this.el.querySelector(below) || this.el.parentElement.querySelector(below) : null;
  }

  measure() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, { size, unit } = this.options;
    if (this.open) {
      this.u = typeof unit === 'function' ? unit(w, h) : unit[phone.matches ? 0 : 1];
      this.size = { w: w / this.u, h: h / this.u };
      this.el.style.setProperty('--u', `${this.u}px`);
    } else {
      this.size = SIZES[size];
      this.u = w / this.size.w;
    }
    for (const p of this.pictures) this.sizePicture(p);
  }

  /* Who is in, and how much of the water is theirs. In open water all of it changes with
     the window. */
  settle() {
    const { below, bed } = this.options;
    if (this.open) {
      const words = below && this.words;
      this.keep = {
        top: words ? (words.getBoundingClientRect().bottom - this.el.getBoundingClientRect().top) / this.u : 0,
        bed: bed ?? BED,
      };
      this.findPerches();
    } else this.keep = { top: CEILING, bed: BED };
    for (const f of this.fish) {
      f.away = f.only ? (f.only === 'phone') !== phone.matches : false;
      f.el.hidden = f.away;
      if (f.pattern) f.area = this.area(f);
    }
    this.sharePerches();
  }

  /* TankView.swimArea: where a fish's middle may go. */
  area({ species, scale, lane }) {
    const recipe = RECIPES[species.swimStyle], inset = (GLYPH * Math.max(scale, 1)) / 2 + 4, w = this.size.w - inset * 2;
    if (lane && !recipe.bed) return { x: inset, y: lane[0] * this.size.h + inset, w, h: Math.max((lane[1] - lane[0]) * this.size.h - inset * 2, 1) };
    const y = this.keep.top + inset;
    const bottom = recipe.bed ? this.size.h - this.keep.bed - recipe.bob[1] - GLYPH * scale * (0.5 - species.footing) : this.size.h - inset;
    return { x: inset, y, w, h: Math.max(bottom - y, 1) };
  }

  /* Where bubbles pop. Open water's go up behind the words to the top of the page. */
  waterline() {
    return this.open ? 4 : WATERLINE;
  }

  sprite(tag, name) {
    const el = document.createElement(tag);
    el.className = name;
    if (tag === 'img') el.alt = '';
    this.stage.append(el);
    return el;
  }

  /* Each picture is offered at a few widths, and the browser is told how wide it is drawn
     (`sizes`) so it fetches the smallest that is sharp, and none for an animal that this
     window hides. `w` is in units. */
  addPicture(img, picture, w) {
    const p = { img, w, px: 0 };
    this.pictures.push(p);
    this.sizePicture(p); // before the sources, so the browser never picks for the whole window
    img.loading = 'lazy';
    img.decoding = 'async';
    img.srcset = picture.srcset;
    img.src = picture.image;
  }
  sizePicture(p) {
    const px = Math.max(1, Math.ceil(p.w * this.u));
    if (px !== p.px) p.img.sizes = `${(p.px = px)}px`;
  }

  /** Stands `list` on the bed, in place of whatever was there. */
  decorate(list) {
    for (const el of this.stage.querySelectorAll('.prop')) el.remove();
    this.pictures = this.pictures.filter((p) => p.img.isConnected);
    this.perches = [];
    for (const at of list) {
      const { prop } = at, f = propFrame(prop, at, this.size), k = f.w / prop.size[0];
      this.perches.push({ x: at.x * this.size.w, y: f.y + prop.footprint[1] * k + Math.min(4, prop.footprint[3] * k * 0.1) });
      const img = document.createElement('img');
      img.className = 'prop';
      img.alt = '';
      this.addPicture(img, prop, f.w);
      img.style.cssText = `left:${(f.x / this.size.w) * 100}%;top:${(f.y / this.size.h) * 100}%;width:${(f.w / this.size.w) * 100}%;height:${(f.h / this.size.h) * 100}%;${at.flipped ? 'scale:-1 1' : ''}`;
      this.stage.insertBefore(img, this.stage.querySelector('.fish'));
    }
  }

  /* Open water's plants are pictures laid out in CSS, so where a bug can land is measured. */
  findPerches() {
    if (!this.options.perches) return;
    const box = this.el.getBoundingClientRect();
    this.perches = [...this.el.querySelectorAll(this.options.perches)]
      .filter((plant) => plant.offsetParent)
      .map((plant) => {
        const r = plant.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height * 0.16 };
      })
      .filter((p) => p.x > 40 && p.x < box.width - 40)
      .map((p) => ({ x: p.x / this.u, y: p.y / this.u }));
  }

  /* The perches are dealt out among the bugs that fly, the highest first so the bugs show up
     against the sky, and no two ever want the same one. */
  sharePerches() {
    const bugs = this.fish.filter((f) => f.species.bug && !f.away), flyers = bugs.filter((f) => FLIGHTS[f.species.bug.style]);
    if (!bugs.length) return;
    this.perches.sort((a, b) => a.y - b.y);
    for (const f of bugs) {
      const n = flyers.indexOf(f), mine = this.perches.filter((_, i) => n >= 0 && i % flyers.length === n);
      f.roam = new Roam(f.seed, f.species.bug, GLYPH * f.scale, this.size, mine, this.rate, this.open ? this.keep.top : 0, this.open ? this.keep.bed : 8);
    }
  }

  /** Puts an animal in. `far` (0 to 1) is one in the distance: smaller, slower and paler. */
  add({ species, seed, alt, far = 1, lane, only }) {
    const scale = species.tankScale * this.fishScale * far, f = { species, scale, lane, only, seed, far, frights: [] };
    f.el = this.sprite('img', far < 1 ? 'fish fish--far' : 'fish');
    f.el.alt = alt ?? '';
    f.el.style.setProperty('--g', GLYPH * scale);
    this.addPicture(f.el, species, GLYPH * scale);
    if (!species.bug) {
      // A lane clear of the others', as the app's SwimSpread deals them: try a few seeds
      // until this one's depth is a lane's width from every fish already in.
      const pace = SIZES.small.w - (GLYPH * Math.max(scale, 1) + 8);
      const others = this.fish.filter((x) => x.pattern && String(x.lane) === String(lane)).map((x) => x.pattern.depth);
      const room = this.open ? Math.max(0.05, 0.62 / (others.length + 3)) : 0.14;
      for (let n = 0; n < 14; n++) {
        f.pattern = new SwimPattern(n ? `${seed}#${n}` : seed, species.swimStyle, this.rate * far, pace);
        if (RECIPES[species.swimStyle].bed || others.every((d) => Math.abs(d - f.pattern.depth) >= room)) break;
      }
    }
    this.fish.push(f);
  }

  listen() {
    (this.options.tapOn || this.el).addEventListener('click', (e) => {
      if (e.target.closest('a, button, summary')) return;
      const box = this.el.getBoundingClientRect(), k = this.size.w / box.width;
      this.tapAt({ x: (e.clientX - box.left) * k, y: (e.clientY - box.top) * k });
    });
  }

  /** A tap at a place in the scene, in units. */
  tapAt(at) {
    if (calm.matches) return;
    const t = now(), kind = this.options.tap;
    if (this.effects.length > 9) this.effects.shift().clear();
    if (kind === 'petals') this.effects.push(new Petals(this, at, t));
    if (kind === 'food') {
      this.effects.push(new Pinch(this, at, t));
      this.fed = true;
    }
    if (kind === 'bubbles') {
      this.effects.push(new Burst(this, at, t, 'tap'));
      this.startle(at, t);
    }
  }

  /* A knock on the glass: the nearer the fish, the further it darts. */
  startle(at, t) {
    for (const f of this.fish) {
      if (!f.pattern || !f.last || RECIPES[f.species.swimStyle].bed) continue;
      const dx = f.last.x - at.x, dy = f.last.y - at.y, d = Math.hypot(dx, dy) || 1;
      const edge = Math.max(0, d - GLYPH * f.scale * 0.35), reach = (64 / Math.sqrt(Math.max(f.scale, 1))) * Math.exp(-((edge / 80) ** 2));
      if (reach < 1.5) continue;
      const a = f.area, to = { x: clamp(f.last.x + (dx / d) * reach * 1.4, a.x, a.x + a.w), y: clamp(f.last.y + (dy / d) * reach, a.y, a.y + a.h) };
      f.frights.push({ at: t + 0.02 + edge / 800, x: to.x - f.last.x, y: to.y - f.last.y });
      if (f.frights.length > 4) f.frights.shift();
    }
  }

  /* Out after food. This one part is stepped, since where a fish heads depends on what is
     left: it notices, chases the nearest flake no one nearer is after, eats, looks about and
     goes back to its lane. */
  feed(t, dt) {
    const food = this.effects.filter((e) => e instanceof Pinch).flatMap((e) => (t - e.start > 0.35 && t < e.end - 2.5 ? e.all.filter((x) => !x.eaten) : []));
    for (const f of this.fish) {
      const paddle = f.pattern && !f.away && RECIPES[f.species.swimStyle].feeds;
      if (!paddle || !f.last) continue;
      const g = GLYPH * f.scale, home = f.pattern.pose(t + this.offset, f.area);
      let o = f.out;
      if (!o) {
        if (!food.length) continue;
        const near = Math.min(...food.map((x) => Math.hypot(x.x - f.last.x, x.y - f.last.y)));
        o = f.out = {
          x: f.last.x, y: f.last.y, vx: 0, vy: 0, right: f.last.right, tilt: 0, effort: 0, stroke: 0, home,
          state: 'notice', until: t + 0.1 + near / 500 + (hash(f.seed) % 100) / 330, keen: 0.85 + (hash(f.seed) % 36) / 100,
        };
      }
      if (o.state === 'notice') {
        Object.assign(o, { x: home.x, y: home.y, right: home.right, home });
        if (t > o.until) o.state = 'chase';
        continue;
      }
      const speed = (90 * o.keen * paddle * this.rate * this.options.dash) / Math.sqrt(Math.max(f.scale, 1));
      let wx = 0, wy = 0;
      if (o.state === 'munch' && t > o.until) o.state = 'chase';
      if (o.state === 'chase') {
        let best = null;
        for (const x of food) {
          const d = Math.hypot(x.x - o.x, x.y - o.y), rival = this.fish.some((r) => r !== f && r.out?.after === x && Math.hypot(x.x - r.out.x, x.y - r.out.y) < d);
          const cost = d + (rival ? 70 : 0) - (o.after === x ? 14 : 0);
          if (!best || cost < best.cost) best = { x, cost };
        }
        o.after = best?.x;
        if (!best) {
          o.state = 'linger';
          o.until = t + rand(0.5, 1.1);
        } else {
          const x = best.x, side = x.x - o.x;
          if (Math.abs(side) > g * 0.17) o.right = side > 0;
          const mx = o.x + (o.right ? 1 : -1) * 0.42 * g, my = o.y + 0.04 * g, dx = x.x - mx, dy = x.y - my, d = Math.hypot(dx, dy);
          if (d < 6 * Math.max(f.scale, 0.9)) {
            x.eaten = { t, x: x.x, y: x.y, mx, my };
            Object.assign(o, { gulp: t, state: 'munch', until: t + rand(0.22, 0.4) });
            this.heart(f, o);
          } else {
            const v = Math.min(speed, 5 * d);
            wx = (dx / d) * v;
            wy = (dy / d) * v;
          }
        }
      }
      if (o.state === 'linger' && t > o.until) o.state = food.length ? 'chase' : 'home';
      if (o.state === 'home') {
        if (food.length) o.state = 'chase';
        // Drawn back to its lane like a damped spring, matching the lane's own speed.
        const k = 1.8, hx = (home.x - o.home.x) / dt, hy = (home.y - o.home.y) / dt;
        o.vx += (k * k * (home.x - o.x) + 2 * k * (hx - o.vx)) * dt;
        o.vy += (k * k * (home.y - o.y) + 2 * k * (hy - o.vy)) * dt;
        if (Math.abs(o.vx) > 6) o.right = o.vx > 0;
        if (Math.hypot(home.x - o.x, home.y - o.y) < 0.6 && Math.hypot(hx - o.vx, hy - o.vy) < 3) {
          f.out = null;
          continue;
        }
      } else {
        // Elbow room: whoever is out gives the others a little.
        for (const r of this.fish) {
          if (r === f || !r.out || r.out.state === 'notice') continue;
          const dx = o.x - r.out.x, dy = o.y - r.out.y, d = Math.hypot(dx, dy) || 1, room = g * 0.95;
          if (d < room) {
            wx += (dx / d) * 40 * (1 - d / room);
            wy += (dy / d) * 40 * (1 - d / room);
          }
        }
        const k = 1 - Math.exp(-(wx || wy ? 6 : 4) * dt);
        o.vx += (wx - o.vx) * k;
        o.vy += (wy - o.vy) * k;
      }
      o.x += o.vx * dt;
      o.y = clamp(o.y + o.vy * dt, this.waterline() + g * 0.3, this.size.h - g * 0.35);
      const pitch = clamp(Math.atan2(o.vy, Math.max(Math.abs(o.vx), o.state === 'home' ? 40 : 14)), -0.87, 0.87) * (o.state === 'home' ? 0.4 : 1);
      o.tilt += (pitch - o.tilt) * (1 - Math.exp(-9 * dt));
      o.effort += (clamp(Math.hypot(o.vx, o.vy) / speed, 0, 1) - o.effort) * (1 - Math.exp(-6 * dt));
      o.stroke += 32 * dt * (0.4 + 0.6 * o.effort);
      o.home = home;
    }
  }

  heart(f, o) {
    const u = this.u, el = this.sprite('img', 'heart'), s = 13 * u, drift = rand(-10, 10) * u;
    el.src = HEART;
    el.style.cssText = `width:${s}px;left:${o.x * u - s / 2}px;top:${(o.y - GLYPH * f.scale * 0.5) * u - s}px`;
    el.animate(
      [
        { transform: 'translateY(40%) scale(.2)', opacity: 0 },
        { transform: 'translateY(-10%) scale(1.12)', opacity: 1, offset: 0.18 },
        { transform: 'translateY(-30%) scale(1)', opacity: 1, offset: 0.4 },
        { transform: `translate(${drift}px, -230%) scale(.9)`, opacity: 0 },
      ],
      { duration: 1500, easing: 'ease-out' }
    ).finished.then(() => el.remove(), () => {});
  }

  pose(f, t) {
    if (f.roam) return f.roam.pose(t + this.offset);
    if (f.out && f.out.state !== 'notice') {
      const o = f.out, gulp = o.gulp ? Math.max(0, 1 - (t - o.gulp) / 0.25) : 0;
      return { x: o.x, y: o.y, right: o.right, lean: 0.078 * o.effort * Math.sin(o.stroke), tilt: o.tilt, swell: 1 + 0.14 * Math.sin(Math.PI * gulp) };
    }
    const p = f.pattern.pose(t + this.offset, f.area);
    if (f.frights.length) {
      const shift = (time) =>
        f.frights.reduce(
          (sum, r) => {
            const a = Math.max(0, time - r.at), k = (1 - Math.exp(-4 * a)) * (1 + 1.3 * a) * Math.exp(-1.3 * a);
            return { x: sum.x + r.x * k, y: sum.y + r.y * k };
          },
          { x: 0, y: 0 }
        );
      const s = shift(t), n = shift(t + 0.05), vx = (n.x - s.x) / 0.05, vy = (n.y - s.y) / 0.05;
      f.frights = f.frights.filter((r) => t - r.at < 5.4);
      p.x += s.x;
      p.y += s.y;
      if (Math.abs(vx) > 12) p.right = vx > 0;
      p.tilt = clamp(Math.atan2(vy, Math.max(Math.abs(vx), 60)), -0.49, 0.49);
      p.lean += 0.078 * clamp(Math.hypot(vx, vy) / 110, 0, 1) * Math.sin(32 * t);
    }
    return p;
  }

  draw(t) {
    const u = this.u;
    for (const f of this.fish) {
      if (f.away) continue;
      const p = this.pose(f, t), half = (GLYPH * f.scale * u) / 2, at = `translate(${(p.x * u - half).toFixed(2)}px, ${(p.y * u - half).toFixed(2)}px)`;
      f.last = p;
      f.el.style.transform = f.roam
        ? // Turned level first, then stretched, mirrored to face its way, and leaned.
          `${at} rotate(${p.lean.toFixed(4)}rad) scale(${((p.right ? -1 : 1) * p.sx).toFixed(4)}, ${p.sy.toFixed(4)}) rotate(${p.lie.toFixed(4)}rad)`
        : `${at} scaleX(${p.right ? -1 : 1}) rotate(${(p.lean - (p.tilt || 0)).toFixed(4)}rad) scale(${(p.swell || 1).toFixed(3)})`;
    }
    for (const e of this.effects) e.draw(t, u);
  }

  breathe(t) {
    if (!this.options.bubble || this.garden || t < this.nextBreath) return;
    this.nextBreath = t + rand(5, 12) / Math.max(1, this.fish.length / 5);
    const f = this.fish[Math.floor(Math.random() * this.fish.length)];
    if (!f?.last || !f.pattern || f.away || RECIPES[f.species.swimStyle].bed) return;
    const g = GLYPH * f.scale, way = f.last.right ? 1 : -1;
    this.effects.push(new Burst(this, { x: f.last.x + way * 0.42 * g, y: f.last.y + 0.04 * g }, t, 'breath', f.last.right ? 0 : Math.PI));
  }

  tick(t) {
    const dt = clamp(t - (this.then || t), 0.001, 0.05);
    this.then = t;
    if (this.options.tap === 'food') this.feed(t, dt);
    this.breathe(t);
    this.draw(t);
    this.effects = this.effects.filter((e) => {
      if (t <= e.end) return true;
      e.clear();
      return false;
    });
  }
}

/* ---------- finding them

   A scene is filled in (its animals and props made, their pictures fetched) when it comes
   within a screen of the window. One marked `data-by-hand` waits for its own script. */

const near = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      near.unobserve(e.target);
      if (!e.target.scene) new Scene(e.target);
    }
  },
  { rootMargin: '100% 0px' }
);
for (const el of document.querySelectorAll('[data-tank]:not([data-by-hand])')) near.observe(el);
