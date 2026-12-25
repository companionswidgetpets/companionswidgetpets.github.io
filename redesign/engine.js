/*
 * The living part of the design suggestions: fish that swim, bugs that fly, and what they do
 * when you tap the glass, drop one in or feed them. The movement is the app's own (SwimPattern,
 * Roam, FishDrop, BubbleBurst, Startle, Feeding), as in the site's src/scripts/tank.js, with
 * two things added: a scene can change while you watch, and it can fill the whole window.
 *
 *   const s = new Scene(element, { size: 'medium', style: 'minimal', fish: [...ids], props: [...] })
 *   s.add('clownfish')  s.remove('clownfish')  s.water('blossom')  s.decorate(props)
 */
(() => {
  'use strict';
  const D = window.DATA;
  const TAU = Math.PI * 2;
  const GLYPH = 36, SURFACE = 27, WATERLINE = 23, BED_CLEARANCE = 5;
  const WIDE = (190 * 364) / 170;
  const SIZES = {
    small: { w: 190, h: 190 },
    medium: { w: WIDE, h: 190 },
    large: { w: WIDE, h: WIDE * (382 / 364) },
    watch: { w: 190, h: (190 * 248) / 208 },
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const now = () => Date.now() / 1000;
  const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
  const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
  const mix = (a, b, k) => a + (b - a) * k;
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);

  /* ---------- how a fish swims */

  const RECIPES = {
    swimmer: { depth: [0.1, 0.9], glide: [0.25, 0.45], drift: [0.08, 0.16], bob: [3, 7], bobRate: [0.8, 1.4], bed: false, turns: true, lean: 0, feeds: 1 },
    floater: { depth: [0.1, 0.9], glide: [0.15, 0.28], drift: [0.05, 0.1], bob: [1, 2], bobRate: [0.3, 0.5], bed: false, turns: true, lean: 0, feeds: 0.5 },
    creeper: { depth: [1, 1], glide: [0.02, 0.035], drift: [0.008, 0.014], bob: [0, 0], bobRate: [0.2, 0.3], bed: true, turns: false, lean: (15 * Math.PI) / 180, feeds: 0 },
    uprightCreeper: { depth: [1, 1], glide: [0.02, 0.035], drift: [0.008, 0.014], bob: [0, 0], bobRate: [0.2, 0.3], bed: true, turns: false, lean: 0, feeds: 0 },
    crawler: { depth: [1, 1], glide: [0.08, 0.13], drift: [0.03, 0.045], bob: [0.5, 1.2], bobRate: [0.8, 1.4], bed: true, turns: true, lean: 0, feeds: 0 },
  };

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

  class Swing {
    constructor(period, distance, phase) { this.w = TAU / period; this.d = distance / 2; this.phase = phase; }
    offset(t) { return this.d * (1 - Math.cos(this.w * t + this.phase)); }
    velocity(t) { return this.d * Math.sin(this.w * t + this.phase) * this.w; }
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

  function propFrame(prop, at, size) {
    const [fx, fy, fw, fh] = prop.footprint, [pw, ph] = prop.size;
    const side = at.side * size.h, k = Math.min(side / fw, side / fh);
    let x = at.x * size.w - (fx + fw / 2) * k;
    if (at.flipped) x += (fx - (pw - (fx + fw))) * k;
    return { x, y: at.y * size.h - (fy + fh) * k, w: pw * k, h: ph * k };
  }

  /* ---------- how a bug gets about */

  const FLIGHTS = {
    flutterer: { outing: 22, rest: [5.5, 9], reach: [28, 50], hop: 1.95, pause: 0 },
    hoverer: { outing: 19, rest: [3, 5.5], reach: [32, 62], hop: 1.5, pause: 0.35 },
  };
  const wings = (t, beats) => (1 - Math.cos(TAU * beats * t)) / 2;

  class Roam {
    constructor(seed, bug, side, size, perches, rate, top = 0) {
      Object.assign(this, { seed, bug, side, size, perches, rate });
      const inset = side / 2 + 4;
      this.air = { x0: inset, x1: size.w - inset, y0: top + inset + 8, y1: size.h - inset };
      this.flight = FLIGHTS[bug.style];
      this.offset = rng(`${seed}|offset`)();
      if (this.flight) {
        const expanse = (this.air.x1 - this.air.x0 + this.air.y1 - this.air.y0) / 284;
        this.beat = this.flight.outing * Math.sqrt(clamp(expanse, 1, 4));
      }
      this.outings = new Map();
    }
    within(p) { return { x: clamp(p.x, this.air.x0, this.air.x1), y: clamp(p.y, this.air.y0, this.air.y1) }; }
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
      const efforts = points.slice(1).map((p, n) => Math.sqrt(Math.hypot(p.x - points[n].x, p.y - points[n].y) + 12) * (0.85 + 0.3 * r()));
      const total = efforts.reduce((a, b) => a + b, 0);
      let time = start;
      const knots = points.map((p, n) => { if (n) time += (efforts[n - 1] / total) * (arrival - start); return { x: p.x, y: p.y, time }; });
      const made = { start, arrival, from, to, knots };
      this.outings.set(i, made);
      return made;
    }
    at(knots, t) {
      const end = knots.length - 1;
      if (t <= knots[0].time) return knots[0];
      if (t >= knots[end].time) return knots[end];
      let n = 0;
      while (knots[n + 1].time < t) n++;
      const a = knots[Math.max(0, n - 1)], b = knots[n], c = knots[n + 1], d = knots[Math.min(end, n + 2)];
      const raw = (t - b.time) / (c.time - b.time), k = this.flight.pause ? smooth(raw * 1.25) : raw;
      const curve = (p, q, s, u) => 0.5 * (2 * q + (s - p) * k + (2 * p - 5 * q + 4 * s - u) * k * k + (3 * q - p - 3 * s + u) * k * k * k);
      return this.within({ x: curve(a.x, b.x, c.x, d.x), y: curve(a.y, b.y, c.y, d.y) });
    }
    pose(time) { const t = time * this.rate; return this.flight ? this.flying(t) : this.walking(t); }
    flying(t) {
      const o = this.outing(Math.floor(t / this.beat - this.offset));
      const p = this.at(o.knots, t), before = this.at(o.knots, t - 0.25), after = this.at(o.knots, t + 0.25);
      const vx = (after.x - before.x) * 2, vy = (after.y - before.y) * 2;
      const airborne = Math.min(o.from.perched ? smooth((t - o.start) / 0.35) : 1, o.to.perched ? smooth((o.arrival - t) / 0.45) : 1);
      const sitting = t - o.start < o.arrival - t ? o.from : o.to;
      if (this.bug.fromAbove) {
        const effort = 0.55 + 0.45 * smooth((8 - vy) / 20);
        return {
          x: p.x, y: p.y + 1.5 * Math.sin(TAU * 3.1 * t) * airborne * effort,
          lean: mix(sitting.lean, 0.6 * Math.tanh(vx / 24), airborne),
          sx: 1 - mix(0.34 * wings(t, 0.21), 0.62 * wings(t, 3.1) * effort, airborne), sy: 1, lie: 0, right: false,
        };
      }
      if (Math.abs(vx) > 2) this.right = vx > 0;
      return {
        x: p.x, y: p.y + (0.45 * Math.sin(TAU * 7.3 * t) + 0.8 * Math.sin(TAU * 0.9 * t)) * airborne,
        lean: sitting.lean * (1 - airborne),
        lie: mix((this.bug.lie * Math.PI) / 180, -0.3 * Math.tanh(Math.abs(vx) / 40), airborne), sx: 1, sy: 1, right: Boolean(this.right),
      };
    }
    walking(t) {
      const pace = 4.5, turn = 28, i = Math.floor(t / turn - this.offset);
      const where = (n) => mix(this.air.x0 + 4, this.air.x1 - 4, rng(`${this.seed}|walk|${n}`)());
      const reach = pace * (turn - 4), outward = i % 2 === 0, home = where('home');
      const away = clamp(where(outward ? i : i - 1), home - reach, home + reach);
      const [a, b] = outward ? [home, away] : [away, home], far = Math.abs(b - a);
      const since = t - (i + this.offset) * turn, cycles = Math.max(1, Math.round(far / pace / 2));
      const through = clamp(since / (cycles * 2), 0, 1) * cycles, whole = Math.floor(through), cycle = through - whole;
      const stride = cycle * 0.25 + smooth(cycle / 0.8) * 0.75;
      const drawn = 0.11 * -Math.cos(TAU * cycle) * Math.min(smooth(since / 0.5), smooth((cycles * 2 - since) / 0.5));
      return {
        x: a + ((b - a) * Math.min(whole + stride, cycles)) / cycles, y: this.size.h - (this.ground || 8) - this.bug.stand * this.side,
        lean: 0, lie: (this.bug.lie * Math.PI) / 180, sx: 1 + drawn, sy: 1 - drawn * 0.8, right: b > a,
      };
    }
  }

  /* ---------- bubbles: a tap on the glass, or a fish breathing out */

  const BUBBLES = {
    tap: { count: [5, 9], size: [6, 16], shove: [6, 22], delay: 0.2 },
    breath: { count: [2, 3], size: [3, 7], shove: [4, 10], delay: 0.35 },
  };
  class Burst {
    constructor(scene, origin, start, kind, heading) {
      const k = BUBBLES[kind];
      this.start = start;
      this.top = scene.waterline;
      this.all = Array.from({ length: Math.round(rand(k.count[0] - 0.5, k.count[1] + 0.49)) }, (_, i) => {
        const size = k.size[0] + (k.size[1] - k.size[0]) * Math.pow(Math.random(), 1.4);
        const angle = heading === undefined ? rand(0, TAU) : heading + rand(-0.8, 0.8), far = rand(...k.shove), dy = Math.sin(angle);
        const shove = { x: far * Math.cos(angle), y: far * dy * (dy > 0 ? 0.4 : 1) }, delay = i ? rand(0, k.delay) : 0, rise = 55 + 6 * size;
        const surface = delay + Math.max(origin.y + shove.y - this.top, 0) / rise, el = scene.sprite('img', 'bubble');
        el.src = scene.art + 'props/bubble.webp';
        el.alt = '';
        return { el, origin, delay, size, shove, rise, surface, pop: surface + rand(0.1, 0.6), sway: size * 0.35, rate: rand(3.5, 6), phase: rand(0, TAU) };
      });
      this.end = start + Math.max(...this.all.map((b) => b.pop)) + 0.14;
    }
    draw(t, u) {
      const age = t - this.start;
      for (const b of this.all) {
        const a = age - b.delay, popped = age - b.pop;
        if (a <= 0 || popped >= 0.14) { b.el.style.opacity = 0; continue; }
        const x = b.origin.x + b.shove.x * (1 - Math.exp(-14 * a)) + b.sway * (Math.sin(b.rate * a + b.phase) - Math.sin(b.phase));
        const y = Math.max(b.origin.y + b.shove.y * (1 - Math.exp(-14 * a)) - b.rise * a, this.top);
        const grown = b.size * (1 - Math.exp(-16 * a)) * (1 + 0.0006 * Math.max(b.origin.y - y, 0)) * (popped > 0 ? 1 + (0.5 * popped) / 0.14 : 1);
        const flat = 1 - 0.15 * clamp((age - b.surface) / 0.2, 0, 1), px = grown * u;
        b.el.style.opacity = popped > 0 ? 1 - popped / 0.14 : 0.95;
        b.el.style.width = b.el.style.height = `${px}px`;
        b.el.style.transform = `translate(${x * u - px / 2}px, ${y * u - px / 2}px) scaleY(${flat})`;
      }
    }
    clear() { for (const b of this.all) b.el.remove(); }
  }

  /* ---------- petals: a tap on a garden */

  const FLOWERS = [['#ffdbeb', '#ff80b5'], ['#ffffff', '#ffedb3'], ['#ffe866', '#ffab14'], ['#d4a8ff', '#823de0'], ['#ff9970', '#ed402e']];
  const GRASS = ['#6cc04a', '#4fa83d', '#8fd35c'];
  class Petals {
    constructor(scene, origin, start) {
      const r = Math.random, flower = FLOWERS[Math.floor(r() * FLOWERS.length)], count = 12 + Math.floor(r() * 4), first = r() * TAU;
      this.start = start;
      this.all = Array.from({ length: count }, (_, i) => {
        const petal = i % 3 !== 2, way = first + i * 2.39996, far = 58 * Math.sqrt((i + r()) / count), ground = scene.size.h - 4 - r() * 12;
        const fly = { x: clamp(origin.x + far * Math.cos(way), 10, scene.size.w - 10) - origin.x, y: far * Math.sin(way) - 14 };
        if (fly.y > 0) fly.y *= 0.5;
        const fall = petal ? 24 + 14 * r() : 34 + 16 * r(), land = Math.max(0.4, (ground - origin.y - fly.y) / fall + 0.4);
        const length = petal ? 10 + 6 * r() : 14 + 8 * r(), breadth = length * (petal ? 0.62 + 0.25 * r() : 0.2);
        const el = scene.sprite('i', petal ? 'petal' : 'petal petal--grass');
        el.style.background = petal ? `linear-gradient(to top, ${flower[1]}, ${flower[0]} 70%)` : GRASS[Math.floor(r() * 3)];
        return { el, origin, fly, fall, land, length, breadth, swing: 5 + 6 * r(), rate: 2 + 1.4 * r(), phase: r() * TAU, rest: petal ? r() * TAU : Math.PI / 2 + (r() - 0.5) * 0.6, turn: (r() - 0.5) * 2.4, tumble: 1.6 + 2 * r(), gone: land + 0.9 + 1.3 * r() };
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
    clear() { for (const p of this.all) p.el.remove(); }
  }

  /* ---------- food: a pinch of flakes, and hearts for whoever gets one */

  const FLAKES = ['#fa9429', '#e84f38', '#ffcc3d', '#9e5e2e'];
  class Pinch {
    constructor(scene, origin, start) {
      this.start = start;
      this.all = Array.from({ length: Math.round(rand(5, 7)) }, () => {
        const el = scene.sprite('i', 'flake'), w = rand(3.8, 6.2);
        el.style.background = FLAKES[Math.floor(Math.random() * FLAKES.length)];
        return { el, w, h: w * rand(0.55, 0.8), x0: origin.x + rand(-5, 5), y0: origin.y + rand(-4, 4), fan: rand(-26, 26), hop: rand(-14, -2), sink: rand(13, 21), sway: rand(3, 7), rate: rand(1.4, 2.4), phase: rand(0, TAU), tumble: rand(2, 4), lean: rand(0, TAU), bed: scene.size.h - rand(5, 14), eaten: null, x: origin.x, y: origin.y };
      });
      this.end = start + 26;
    }
    draw(t, u) {
      const age = t - this.start;
      for (const f of this.all) {
        const spent = 1 - Math.exp(-3.2 * age);
        f.x = f.x0 + f.fan * spent + f.sway * Math.sin(f.rate * age + f.phase) * smooth(age);
        f.y = Math.min(f.y0 + f.hop * spent + f.sink * Math.max(0, age - 0.5), f.bed);
        let k = 1 - Math.exp(-22 * age), o = clamp((this.end - 1 - t) / 1.5, 0, 1), x = f.x, y = f.y;
        if (f.eaten) {
          const s = clamp((t - f.eaten.t) / 0.14, 0, 1);
          x = mix(f.eaten.x, f.eaten.mx, s); y = mix(f.eaten.y, f.eaten.my, s); k *= 1 - s;
        }
        const turn = f.tumble * age + f.phase, w = f.w * u, h = f.h * u * (0.25 + 0.75 * Math.abs(Math.cos(turn)));
        f.el.style.opacity = o;
        f.el.style.width = `${w}px`;
        f.el.style.height = `${h}px`;
        f.el.style.transform = `translate(${x * u - w / 2}px, ${y * u - h / 2}px) rotate(${f.lean}rad) scale(${k.toFixed(3)})`;
      }
      if (this.all.every((f) => f.eaten && t - f.eaten.t > 0.2)) this.end = t;
    }
    clear() { for (const f of this.all) f.el.remove(); }
  }
  const HEART = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='0' y2='1'%3E%3Cstop stop-color='%23ff8fa8'/%3E%3Cstop offset='1' stop-color='%23ff3b62'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23g)' d='M12 21.2 2.9 12.4A6.2 6.2 0 0 1 11.6 3.6l.4.4.4-.4a6.2 6.2 0 0 1 8.7 8.8z'/%3E%3C/svg%3E";

  /* ---------- a scene */

  const scenes = new Set(), awake = new Set();
  let frame = 0;
  const loop = () => {
    frame = 0;
    if (document.hidden || !awake.size) return;
    const t = now();
    for (const s of awake) s.tick(t);
    frame = requestAnimationFrame(loop);
  };
  const wake = () => { if (!frame && awake.size && !document.hidden) frame = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', wake);
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = e.target.__scene;
      if (e.isIntersecting && !reduced.matches) awake.add(s); else awake.delete(s);
      if (e.isIntersecting) s.draw(now());
    }
    wake();
  }, { rootMargin: '60px' });

  class Scene {
    /**
     * size      'small' | 'medium' | 'large' | 'watch', or { unit } for a scene that fills its
     *           element, a fish being 36 units long: unit(width, height) gives pixels per unit
     * tap       what a tap does: 'bubbles', 'petals', 'food' or nothing
     * perches   () => [{x, y}] in pixels: where bugs may land, for a scene drawn with CSS
     */
    constructor(el, options = {}) {
      const o = (this.options = { size: 'small', habitat: 'tank', style: 'minimal', fish: [], props: [], speed: -1, fishSize: -1, breath: true, art: 'art/', ...options });
      this.el = el;
      el.__scene = this;
      this.art = o.art;
      this.garden = o.habitat === 'garden';
      this.id = o.id || el.id || 'scene';
      this.rate = 1 + o.speed / 8;
      this.fishScale = [0.75, 0.9, 1, 1.1, 1.25][o.fishSize + 2];
      this.offset = (hash(this.id) % 100000) / 7;
      this.waterline = o.waterline ?? WATERLINE;
      this.fish = [];
      this.effects = [];
      this.perches = [];
      this.nextBreath = now() + rand(2, 6);
      if (o.glass !== false && !o.size.unit) {
        this.glass = document.createElement('div');
        this.glass.className = 'glass';
        el.append(this.glass);
      }
      this.stage = document.createElement('div');
      this.stage.className = 'stage';
      this.stage.setAttribute('aria-hidden', 'true');
      el.append(this.stage);
      if (this.glass) {
        const rim = document.createElement('div');
        rim.className = 'rim';
        el.append(rim);
      }
      this.measure();
      if (this.glass) this.water(o.style, true);
      this.decorate(o.props, true);
      for (const f of o.fish) { if (typeof f === 'string') this.add(f, { drop: false }); else this.add(f.id, { drop: false, ...f }); }
      if (o.tap) this.listen(o.tap);
      new ResizeObserver(() => { this.measure(); this.settle(); this.draw(now()); }).observe(el);
      scenes.add(this);
      seen.observe(el);
      this.draw(now());
    }

    measure() {
      const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, { size } = this.options;
      if (size.unit) {
        this.u = size.unit(w, h);
        this.size = { w: w / this.u, h: h / this.u };
      } else {
        this.size = SIZES[size];
        this.u = w / this.size.w;
      }
      this.el.style.setProperty('--u', `${this.u}px`);
    }
    /* After a change of size: everyone's part of the water, and where the bugs can land. */
    settle() {
      if (!this.options.size.unit) return;
      this.findPerches();
      const flyers = this.fish.filter((f) => FLIGHTS[f.sp.bug?.style]);
      for (const f of this.fish) {
        if (f.sp.bug) this.giveWay(f, flyers); else f.area = this.area(f.sp, f.scale, f.lane);
      }
    }

    /* What to stay clear of, in units: `top` (words, say), `bed` and `bottom`. */
    keep() { const k = this.options.keep; return (typeof k === 'function' ? k(this.u) : k) || {}; }
    area(sp, scale, lane) {
      const inset = (GLYPH * Math.max(scale, 1)) / 2 + 4, k = RECIPES[sp.style], keep = this.keep();
      const top = (keep.top ?? SURFACE + 8) + inset;
      const bottom = k.bed ? this.size.h - (keep.bed ?? BED_CLEARANCE) - k.bob[1] - GLYPH * scale * (0.5 - sp.footing) : this.size.h - inset - (keep.bottom ?? 0);
      if (lane && !k.bed) return { x: inset, y: lane[0] * this.size.h + inset, w: this.size.w - inset * 2, h: Math.max((lane[1] - lane[0]) * this.size.h - inset * 2, 1) };
      return { x: inset, y: top, w: this.size.w - inset * 2, h: Math.max(bottom - top, 1) };
    }

    sprite(tag, name) {
      const el = document.createElement(tag);
      el.className = name;
      this.stage.append(el);
      return el;
    }

    /* The water, cross-fading from one colour to the next. */
    water(id, at = false) {
      const style = D.styles.find((s) => s.id === id);
      this.style = id;
      if (!this.glass) return;
      const next = document.createElement('div');
      next.className = 'glass';
      next.style.cssText = style.vars;
      this.glass.after(next);
      const old = this.glass;
      this.glass = next;
      if (at || reduced.matches) old.remove();
      else next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease' }).finished.then(() => old.remove(), () => {});
    }

    /* Plants, corals, flowers: the old ones sink away and the new ones grow. */
    decorate(list, at = false) {
      for (const el of this.stage.querySelectorAll('.prop:not(.going)')) {
        if (at || reduced.matches) { el.remove(); continue; }
        el.classList.add('going');
        el.animate([{}, { translate: '0 30%', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => el.remove(), () => {});
      }
      this.props = list || [];
      this.perches = [];
      this.props.forEach((p, i) => {
        const prop = D.props[p.prop], f = propFrame(prop, p, this.size), k = f.w / prop.size[0];
        this.perches.push({ x: p.x * this.size.w, y: f.y + prop.footprint[1] * k + Math.min(4, prop.footprint[3] * k * 0.1) });
        const img = document.createElement('img');
        img.className = 'prop';
        img.alt = '';
        img.src = `${this.art}props/${prop.img}.webp`;
        img.style.cssText = `left:${(f.x / this.size.w) * 100}%;top:${(f.y / this.size.h) * 100}%;width:${(f.w / this.size.w) * 100}%;height:${(f.h / this.size.h) * 100}%;${p.flipped ? 'scale:-1 1;' : ''}`;
        this.stage.insertBefore(img, this.stage.querySelector('.fish'));
        if (!at && !reduced.matches) img.animate([{ transform: 'translateY(45%) scaleY(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 120 + i * 60, easing: 'cubic-bezier(.2,1.35,.4,1)', fill: 'backwards' });
      });
      this.findPerches();
      const flyers = this.fish.filter((f) => FLIGHTS[f.sp.bug?.style]);
      for (const f of flyers) this.giveWay(f, flyers);
    }
    findPerches() {
      if (this.options.perches) this.perches = this.options.perches().map((p) => ({ x: p.x / this.u, y: p.y / this.u }));
      this.perches.sort((a, b) => a.y - b.y);
    }
    giveWay(f, flyers) {
      const n = flyers.indexOf(f), mine = this.perches.filter((_, i) => i % flyers.length === n);
      const keep = this.keep();
      f.roam = new Roam(f.seed, f.sp.bug, GLYPH * f.scale, this.size, mine, this.rate, keep.top);
      f.roam.ground = keep.bed;
    }

    has(id) { return this.fish.some((f) => f.id === id && !f.leaveAt); }

    /** Puts a fish in. Dropped, it falls in from above the glass after `wait` seconds; held, it is simply there after `hold`. */
    add(id, { drop = true, wait = 0, seed, hold = 0, lane, far = 1 } = {}) {
      const sp = D.species[id], scale = sp.scale * this.fishScale * far, f = { id, sp, scale, lane, seed: seed || `${this.id}-${id}`, frights: [] };
      f.el = this.sprite('img', 'fish');
      f.el.src = `${this.art}fish/${id}.webp`;
      f.el.alt = sp.name;
      f.el.style.setProperty('--g', GLYPH * scale);
      this.fish.push(f);
      if (sp.bug) {
        const flyers = this.fish.filter((x) => FLIGHTS[x.sp.bug?.style]);
        for (const x of sp.bug.style in FLIGHTS ? flyers : [f]) this.giveWay(x, flyers);
      } else {
        const pace = SIZES.small.w - (GLYPH * Math.max(scale, 1) + 8), others = this.fish.filter((x) => x !== f && x.pattern && String(x.lane) === String(lane)).map((x) => x.pattern.depth);
        for (let n = 0; n < 14; n++) {
          f.pattern = new SwimPattern(n ? `${f.seed}#${n}` : f.seed, sp.style, this.rate * far, pace);
          if (RECIPES[sp.style].bed || others.every((d) => Math.abs(d - f.pattern.depth) >= Math.max(0.05, 0.62 / (others.length + 3)))) break;
        }
        f.area = this.area(sp, scale, lane);
      }
      if (drop && !reduced.matches) f.dropAt = now() + wait;
      if (hold && !reduced.matches) { f.showAt = now() + hold; f.el.style.visibility = 'hidden'; }
      this.draw(now());
      return f;
    }
    /**
     * Where something thrown in will arrive `wait` seconds from now, in pixels within the scene:
     * for a fish, the top of its leap above the glass (it falls in from there, see `falling`);
     * for a bug, the very place it will be flying at that moment.
     */
    landing(id, wait) {
      const f = this.fish.find((x) => x.id === id), u = this.u, size = GLYPH * f.scale * u;
      if (f.roam) {
        const p = f.roam.pose(now() + wait + this.offset);
        return { x: p.x * u, y: p.y * u, right: p.right, size, flaps: Boolean(f.sp.bug.fromAbove), lie: p.lie };
      }
      const top = -GLYPH * f.scale * 0.7, fall = Math.sqrt((2 * (this.waterline - top)) / 1600);
      const p = f.pattern.pose(now() + wait + fall + this.offset, f.area);
      return { x: p.x * u, y: top * u, right: p.right, size, fall, gravity: 1600 * u, lean: p.lean };
    }
    /** It swims off through the side of the tank. */
    remove(id) {
      const f = this.fish.find((x) => x.id === id && !x.leaveAt);
      if (!f) return;
      if (reduced.matches) { this.drop(f); return; }
      f.leaveAt = now();
      f.last = f.last || { x: this.size.w / 2, y: this.size.h / 2 };
      f.leaveFrom = { ...f.last };
    }
    drop(f) { f.el.remove(); this.fish = this.fish.filter((x) => x !== f); }

    listen(kind) {
      const act = (e) => {
        if (e.target.closest('a,button,summary')) return;
        const box = this.el.getBoundingClientRect(), at = { x: (e.clientX - box.left) / this.u, y: (e.clientY - box.top) / this.u };
        this.tapAt(at, kind);
      };
      (this.options.tapOn || this.el).addEventListener('click', act);
    }
    tapAt(at, kind = this.options.tap) {
      if (reduced.matches) return;
      const t = now();
      if (this.effects.length > 9) this.effects.shift().clear();
      if (kind === 'petals') this.effects.push(new Petals(this, at, t));
      if (kind === 'bubbles') { this.effects.push(new Burst(this, at, t, 'tap')); this.startle(at, t); }
      if (kind === 'food') this.effects.push(new Pinch(this, at, t));
    }

    /* A knock on the glass: the nearer the fish, the further it darts. */
    startle(at, t) {
      for (const f of this.fish) {
        if (!f.pattern || !f.last || RECIPES[f.sp.style].bed || f.dropAt || f.leaveAt) continue;
        let dx = f.last.x - at.x, dy = f.last.y - at.y, d = Math.hypot(dx, dy) || 1;
        const edge = Math.max(0, d - GLYPH * f.scale * 0.35), reach = (64 / Math.sqrt(Math.max(f.scale, 1))) * Math.exp(-((edge / 80) ** 2));
        if (reach < 1.5) continue;
        const a = f.area, to = { x: clamp(f.last.x + (dx / d) * reach * 1.4, a.x, a.x + a.w), y: clamp(f.last.y + (dy / d) * reach, a.y, a.y + a.h) };
        f.frights.push({ at: t + 0.02 + edge / 800, x: to.x - f.last.x, y: to.y - f.last.y });
        if (f.frights.length > 4) f.frights.shift();
      }
    }

    splash(x) {
      const u = this.u, y = this.waterline * u;
      for (const [delay, r] of [[0, 26], [80, 17]]) {
        const ring = this.sprite('i', 'ring');
        ring.style.cssText = `left:${x * u}px;top:${y}px;width:${r * 2 * u}px;height:${r * 0.6 * u}px`;
        ring.animate([{ scale: 0.15, opacity: 0.9 }, { scale: 1, opacity: 0 }], { duration: 500 - delay, delay, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'both' }).finished.then(() => ring.remove(), () => {});
      }
      this.effects.push(new Burst(this, { x, y: this.waterline + 34 }, now() + 0.06, 'tap', Math.PI / 2));
    }

    /* A fish falling in: gravity, then the water catches it. */
    falling(f, t) {
      const entry = -GLYPH * f.scale * 0.7, wl = this.waterline, fall = Math.sqrt((2 * (wl - entry)) / 1600), since = t - f.dropAt;
      const at = (time) => f.pattern.pose(time + this.offset, f.area), tilt = (28 * Math.PI) / 180, hit = f.dropAt + fall;
      if (since < 0) return { ...at(hit), y: entry - 400 };
      if (since < fall) return { ...at(hit), y: entry + 800 * since * since, tilt: tilt * (since / fall) };
      if (!f.wet) { f.wet = true; this.splash(at(hit).x); }
      const under = since - fall, over = RECIPES[f.sp.style].bed ? 0 : 12, plunge = at(hit).y + over - wl, sinking = Math.exp((-1600 * fall * under) / plunge);
      const p = at(hit + under * (1 - Math.exp(-2 * under)));
      if (under > 5) f.dropAt = null;
      return { ...p, y: p.y - plunge * sinking + over * (1 + 3.5 * under) * Math.exp(-3.5 * under), tilt: tilt * sinking };
    }

    /* Out after food: this one part is stepped, since where a fish heads depends on what is left. */
    feed(t, dt) {
      const food = this.effects.filter((e) => e instanceof Pinch).flatMap((e) => (t - e.start > 0.35 && t < e.end - 2.5 ? e.all.filter((x) => !x.eaten) : []));
      for (const f of this.fish) {
        const paddle = f.pattern && RECIPES[f.sp.style].feeds;
        if (!paddle || f.dropAt || f.leaveAt || !f.last) continue;
        const g = GLYPH * f.scale, home = f.pattern.pose(t + this.offset, f.area);
        let o = f.out;
        if (!o) {
          if (!food.length) continue;
          const near = Math.min(...food.map((x) => Math.hypot(x.x - f.last.x, x.y - f.last.y)));
          o = f.out = { x: f.last.x, y: f.last.y, vx: 0, vy: 0, right: f.last.right, tilt: 0, until: t + 0.1 + near / 500 + (hash(f.seed) % 100) / 330, state: 'notice', keen: 0.85 + (hash(f.seed) % 36) / 100, effort: 0, stroke: 0, home };
        }
        const speed = 90 * o.keen * paddle * this.rate * (this.options.dash || 1) / Math.sqrt(Math.max(f.scale, 1));
        let wx = 0, wy = 0;
        if (o.state === 'notice') {
          o.x = home.x; o.y = home.y; o.right = home.right;
          if (t > o.until) o.state = 'chase';
          o.home = home;
          continue;
        }
        if (o.state === 'munch' && t > o.until) o.state = 'chase';
        if (o.state === 'chase') {
          let best = null;
          for (const x of food) {
            const d = Math.hypot(x.x - o.x, x.y - o.y), rival = this.fish.some((r) => r !== f && r.out?.after === x && Math.hypot(x.x - r.out.x, x.y - r.out.y) < d);
            const cost = d + (rival ? 70 : 0) - (o.after === x ? 14 : 0);
            if (!best || cost < best.cost) best = { x, cost };
          }
          o.after = best?.x;
          if (!best) { o.state = 'linger'; o.until = t + rand(0.5, 1.1); }
          else {
            const x = best.x, side = x.x - o.x;
            if (Math.abs(side) > g * 0.17) o.right = side > 0;
            const mx = o.x + (o.right ? 1 : -1) * 0.42 * g, my = o.y + 0.04 * g, dx = x.x - mx, dy = x.y - my, d = Math.hypot(dx, dy);
            if (d < 6 * Math.max(f.scale, 0.9)) {
              x.eaten = { t, x: x.x, y: x.y, mx, my };
              o.gulp = t; o.state = 'munch'; o.until = t + rand(0.22, 0.4);
              this.heart(f, o);
            } else { const v = Math.min(speed, 5 * d); wx = (dx / d) * v; wy = (dy / d) * v; }
          }
        }
        if (o.state === 'linger' && t > o.until) { o.state = food.length ? 'chase' : 'home'; }
        if (o.state === 'home') {
          if (food.length) o.state = 'chase';
          // drawn back to its lane like a damped spring, matching the lane's own speed
          const k = 1.8, hx = (home.x - o.home.x) / dt, hy = (home.y - o.home.y) / dt;
          const ax = k * k * (home.x - o.x) + 2 * k * (hx - o.vx), ay = k * k * (home.y - o.y) + 2 * k * (hy - o.vy);
          o.vx += ax * dt; o.vy += ay * dt;
          if (Math.abs(o.vx) > 6) o.right = o.vx > 0;
          if (Math.hypot(home.x - o.x, home.y - o.y) < 0.6 && Math.hypot(hx - o.vx, hy - o.vy) < 3) { f.out = null; continue; }
        } else {
          for (const r of this.fish) if (r !== f && r.out && r.out.state !== 'notice') {
            const dx = o.x - r.out.x, dy = o.y - r.out.y, d = Math.hypot(dx, dy) || 1, room = g * (this.options.room || 0.6);
            if (d < room) { wx += (dx / d) * 40 * (1 - d / room); wy += (dy / d) * 40 * (1 - d / room); }
          }
          const k = 1 - Math.exp(-(wx || wy ? 6 : 4) * dt);
          o.vx += (wx - o.vx) * k; o.vy += (wy - o.vy) * k;
        }
        o.x += o.vx * dt; o.y = clamp(o.y + o.vy * dt, this.waterline + g * 0.3, this.size.h - g * 0.35);
        const pitch = clamp(Math.atan2(o.vy, Math.max(Math.abs(o.vx), o.state === 'home' ? 40 : 14)), -0.87, 0.87) * (o.state === 'home' ? 0.4 : 1);
        o.tilt += (pitch - o.tilt) * (1 - Math.exp(-9 * dt));
        o.effort += (clamp(Math.hypot(o.vx, o.vy) / speed, 0, 1) - o.effort) * (1 - Math.exp(-6 * dt));
        o.stroke += 32 * dt * (0.4 + 0.6 * o.effort);
        o.home = home;
      }
    }
    heart(f, o) {
      const u = this.u, el = this.sprite('img', 'heart'), s = 13 * u;
      el.src = HEART;
      el.alt = '';
      el.style.cssText = `width:${s}px;left:${o.x * u - s / 2}px;top:${(o.y - GLYPH * f.scale * 0.5) * u - s}px`;
      const drift = rand(-10, 10) * u;
      el.animate([{ transform: 'translateY(40%) scale(.2)', opacity: 0 }, { transform: 'translateY(-10%) scale(1.12)', opacity: 1, offset: 0.18 }, { transform: 'translateY(-30%) scale(1)', opacity: 1, offset: 0.4 }, { transform: `translate(${drift}px, -230%) scale(.9)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' }).finished.then(() => el.remove(), () => {});
    }

    pose(f, t) {
      if (f.leaveAt) {
        const s = t - f.leaveAt, from = f.leaveFrom;
        if (f.roam) return { ...f.roam.pose(t + this.offset), x: from.x + (from.x > this.size.w / 2 ? 1 : -1) * 60 * s * s, y: from.y - 200 * s * s, gone: from.y - 200 * s * s < -30 };
        const way = from.x > this.size.w / 2 ? 1 : -1, x = from.x + way * (30 * s + 260 * s * s), g = GLYPH * f.scale;
        return { x, y: from.y, right: way > 0, lean: 0, tilt: 0.09 * Math.sin(34 * s), gone: x < -g || x > this.size.w + g };
      }
      if (f.roam) {
        const p = f.roam.pose(t + this.offset);
        if (!f.dropAt) return p;
        const share = (t - f.dropAt) / 1.5;
        if (share >= 1) { f.dropAt = null; return p; }
        const left = 1 - smooth(share), side = GLYPH * f.scale;
        return { ...p, x: p.x + 20 * Math.sin(2.4 * Math.PI * Math.max(share, 0)) * left, y: p.y - (p.y + side) * left };
      }
      if (f.dropAt) return this.falling(f, t);
      if (f.out) {
        const o = f.out, gulp = o.gulp ? Math.max(0, 1 - (t - o.gulp) / 0.25) : 0;
        if (o.state !== 'notice') return { x: o.x, y: o.y, right: o.right, lean: 0.078 * o.effort * Math.sin(o.stroke), tilt: o.tilt, swell: 1 + 0.14 * Math.sin(Math.PI * gulp) };
      }
      const p = f.pattern.pose(t + this.offset, f.area);
      if (f.frights.length) {
        const shift = (time) => f.frights.reduce((sum, r) => {
          const a = Math.max(0, time - r.at), k = (1 - Math.exp(-4 * a)) * (1 + 1.3 * a) * Math.exp(-1.3 * a);
          return { x: sum.x + r.x * k, y: sum.y + r.y * k };
        }, { x: 0, y: 0 });
        const s = shift(t), n = shift(t + 0.05), vx = (n.x - s.x) / 0.05, vy = (n.y - s.y) / 0.05, fast = Math.hypot(vx, vy);
        f.frights = f.frights.filter((r) => t - r.at < 5.4);
        p.x += s.x; p.y += s.y;
        if (Math.abs(vx) > 12) p.right = vx > 0;
        p.tilt = clamp(Math.atan2(vy, Math.max(Math.abs(vx), 60)), -0.49, 0.49);
        p.lean += 0.078 * clamp(fast / 110, 0, 1) * Math.sin(32 * t);
      }
      return p;
    }

    draw(t) {
      const u = this.u;
      for (const f of [...this.fish]) {
        const p = this.pose(f, t), half = (GLYPH * f.scale * u) / 2;
        if (p.gone) { this.drop(f); continue; }
        f.last = p;
        if (f.showAt && t >= f.showAt) { f.showAt = null; f.el.style.visibility = ''; }
        f.el.style.transform = f.roam
          ? `translate(${p.x * u - half}px, ${p.y * u - half}px) rotate(${p.lean.toFixed(4)}rad) scale(${((p.right ? -1 : 1) * p.sx).toFixed(4)}, ${p.sy.toFixed(4)}) rotate(${p.lie.toFixed(4)}rad)`
          : `translate(${(p.x * u - half).toFixed(2)}px, ${(p.y * u - half).toFixed(2)}px) scaleX(${p.right ? -1 : 1}) rotate(${(p.lean - (p.tilt || 0)).toFixed(4)}rad) scale(${p.swell || 1})`;
      }
      for (const e of this.effects) e.draw(t, u);
    }
    tick(t) {
      const dt = clamp(t - (this.then || t), 0.001, 0.05);
      this.then = t;
      if (this.options.tap === 'food') this.feed(t, dt);
      if (!this.garden && this.options.breath && t > this.nextBreath) {
        this.nextBreath = t + rand(5, 12) / Math.max(1, this.fish.length / 5);
        const f = this.fish[Math.floor(Math.random() * this.fish.length)];
        if (f?.last && f.pattern && !RECIPES[f.sp.style].bed && !f.dropAt && !f.leaveAt) {
          const g = GLYPH * f.scale, way = f.last.right ? 1 : -1;
          this.effects.push(new Burst(this, { x: f.last.x + way * 0.42 * g, y: f.last.y + 0.04 * g }, t, 'breath', f.last.right ? 0 : Math.PI));
        }
      }
      this.draw(t);
      this.effects = this.effects.filter((e) => { if (t <= e.end) return true; e.clear(); return false; });
    }
  }

  window.Scene = Scene;
  window.calm = reduced;
})();
