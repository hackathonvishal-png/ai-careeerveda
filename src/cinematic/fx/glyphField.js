/* ────────────────────────────────────────────────────────────────────────────
   GlyphField — the Canvas 2D particle engine behind the CareerVeda flagship hero.

   The hero needs one continuous intelligence that transforms on scroll rather
   than three unrelated illustrations, so every scene is reduced to a cloud of
   sample points and every particle springs between the clouds. The masks are
   generated here with Canvas 2D — no external art, no horse, no poppies — which
   keeps the hero self-contained and lets the particle count adapt to the
   viewport.

   Scene order: humanoid robot → neural network → GEN AI / AGENTIC AI.
   ──────────────────────────────────────────────────────────────────────────── */

const TAU = Math.PI * 2;
const SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* The robot is allowed to hold while the reader lands, then the network and
   the wordmark each get their own long beat. The morphs overlap, so the
   particle cloud never visibly "cuts" from one drawing to the next. */
export const chapterOf = (p) =>
  smoothStep(0.30, 0.46, p) +
  smoothStep(0.64, 0.80, p);

export const releaseOf = (p) => smoothStep(0.89, 0.99, p);

export const STOPS = [0, 0.54, 0.86, 1];

function smoothStep(a, b, v) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/* Deterministic per-particle noise. Using an index rather than Math.random()
   means a resize rebuilds the same cloud instead of reshuffling it. */
const hash01 = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ── Mask artwork ─────────────────────────────────────────────────────────── */

const roundRectPath = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radius = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

/* High-contrast white-on-black masks. Only luminance is sampled, so the black
   plate can be opaque (the sampler never reads alpha). Thick strokes and large
   fills survive the downsample to a few thousand particle targets. */
const paintRobot = (ctx) => {
  const block = (x, y, w, h, r) => {
    ctx.fillStyle = "#fff";
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();
  };
  const line = (points, width) => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };
  const circle = (x, y, radius) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = "#fff";
    ctx.fill();
  };

  // Antenna.
  line([[450, 65], [450, 105]], 22);
  circle(450, 48, 24);

  // Head and side modules.
  block(300, 115, 300, 265, 82);
  block(245, 205, 55, 125, 24);
  block(600, 205, 55, 125, 24);

  // Faceplate: a dark inset so the eyes read as two separate lights.
  ctx.fillStyle = "#000";
  roundRectPath(ctx, 340, 170, 220, 155, 48);
  ctx.fill();
  circle(395, 235, 22);
  circle(505, 235, 22);

  // Mouth grille.
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(390 + i * 28, 285, 15, 8);
  }

  // Neck.
  block(390, 375, 120, 75, 24);

  // Shoulder frame and arms.
  line([[390, 470], [280, 485], [210, 590], [190, 745]], 78);
  line([[510, 470], [620, 485], [690, 590], [710, 745]], 78);
  circle(280, 485, 48);
  circle(620, 485, 48);
  circle(210, 590, 43);
  circle(690, 590, 43);

  // Hands and fingers.
  block(150, 735, 80, 105, 30);
  block(670, 735, 80, 105, 30);
  for (let i = 0; i < 3; i += 1) {
    block(150 + i * 25, 815, 18, 65, 9);
    block(670 + i * 25, 815, 18, 65, 9);
  }

  // Torso.
  block(300, 445, 300, 340, 58);

  // Chest inset and bright reactor core.
  ctx.fillStyle = "#000";
  roundRectPath(ctx, 355, 500, 190, 220, 42);
  ctx.fill();
  circle(450, 610, 56);
  circle(450, 610, 25);

  // Chest circuitry.
  line([[385, 535], [420, 560]], 9);
  line([[515, 535], [480, 560]], 9);
  line([[385, 685], [420, 660]], 9);
  line([[515, 685], [480, 660]], 9);

  // Waist, legs and feet.
  block(355, 785, 190, 85, 25);
  line([[390, 845], [370, 970]], 88);
  line([[510, 845], [530, 970]], 88);
  block(300, 950, 145, 75, 28);
  block(455, 950, 145, 75, 28);

  // Collar panels.
  for (let i = 0; i < 4; i += 1) {
    block(385 + i * 38, 465, 18, 12, 5);
  }
};

/* Deterministic node positions for the neural-network mask. The same graph is
   handed to the renderer so the animated signals travel along the drawn links
   instead of floating over unrelated lines. */
export const neuralGraph = () => {
  const width = 1000;
  const height = 700;
  const nodes = [];
  for (let i = 0; i < 180; i += 1) {
    nodes.push({
      x: (70 + ((i * 137.5) % 860)) / width,
      y: (60 + ((i * 83.7) % 580)) / height,
      r: i % 9 === 0 ? 9 : 4,
    });
  }

  const edges = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < Math.min(i + 5, nodes.length); j += 1) {
      const dx = (nodes[j].x - nodes[i].x) * width;
      const dy = (nodes[j].y - nodes[i].y) * height;
      if (Math.hypot(dx, dy) < 180) edges.push([i, j]);
    }
  }

  return {nodes, edges, width, height};
};

const paintNeural = (ctx) => {
  const graph = neuralGraph();
  const {nodes, edges, width, height} = graph;

  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  edges.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(nodes[a].x * width, nodes[a].y * height);
    ctx.lineTo(nodes[b].x * width, nodes[b].y * height);
    ctx.stroke();
  });

  ctx.fillStyle = "#fff";
  nodes.forEach((node) => {
    ctx.beginPath();
    ctx.arc(node.x * width, node.y * height, node.r, 0, TAU);
    ctx.fill();
  });
};

export const makeArtwork = (kind) => {
  const c = document.createElement("canvas");
  c.width = kind === "neural" ? 1000 : 900;
  c.height = kind === "neural" ? 700 : 1100;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, c.width, c.height);

  if (kind === "robot") paintRobot(ctx);
  if (kind === "neural") paintNeural(ctx);

  return c;
};

/* The finale typography, rendered to a mask canvas. Two or three lines keep
   the words large enough to read once they are made of particles. */
const wordmarkCache = new Map();

export const wordmark = (lines) => {
  const key = lines.join("|");
  if (wordmarkCache.has(key)) return wordmarkCache.get(key);

  const c = document.createElement("canvas");
  const probe = c.getContext("2d");
  if (!probe) {
    wordmarkCache.set(key, c);
    return c;
  }

  const fontSize = 210;
  const family = SERIF;
  const font = `italic 400 ${fontSize}px ${family}`;
  probe.font = font;

  const width = Math.ceil(Math.max(...lines.map((line) => probe.measureText(line).width)));
  const lineHeight = fontSize * 1.04;

  c.width = width + 120;
  c.height = Math.ceil(lineHeight * lines.length + 100);

  const ctx = c.getContext("2d");
  if (!ctx) {
    wordmarkCache.set(key, c);
    return c;
  }
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#fff";
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  lines.forEach((line, i) => {
    ctx.fillText(line, c.width / 2, 50 + lineHeight * (i + 0.5));
  });

  wordmarkCache.set(key, c);
  return c;
};

/* ── Sampling ─────────────────────────────────────────────────────────────── */

/* Read a mask's luminance and map surviving pixels into the scene rect. The
   rect is fitted to the source aspect ratio so the robot and wordmark are never
   stretched to fill a different-shaped box. */
const sampleMask = (source, threshold, rect) => {
  if (!source || !source.width || !source.height) return {points: [], fitted: rect};
  const ctx = source.getContext && source.getContext("2d");
  if (!ctx) return {points: [], fitted: rect};

  let data;
  try {
    data = ctx.getImageData(0, 0, source.width, source.height).data;
  } catch {
    return {points: [], fitted: rect};
  }

  const aspect = source.width / source.height;
  let rw = rect.w;
  let rh = rect.h;
  if (rw / rh > aspect) rw = rh * aspect;
  else rh = rw / aspect;
  const fitted = {cx: rect.cx, cy: rect.cy, w: rw, h: rh};

  const scan = 2;
  const raw = [];
  for (let y = 0; y < source.height; y += scan) {
    for (let x = 0; x < source.width; x += scan) {
      const lum = data[(y * source.width + x) * 4] / 255;
      if (lum > threshold) {
        raw.push(
          rect.cx + (x / source.width - 0.5) * rw,
          rect.cy + (y / source.height - 0.5) * rh,
        );
      }
    }
  }

  return {points: raw, fitted};
};

/* Spread the surviving pixels evenly across the particle budget. Without this a
   scan-order slice would fill only the top rows of every shape. */
const evenSample = (flat, target) => {
  const pairs = flat.length / 2;
  if (!pairs) return flat;
  if (pairs <= target) return flat;
  const out = [];
  const step = pairs / target;
  for (let i = 0; i < target; i += 1) {
    const at = Math.floor(i * step) * 2;
    out.push(flat[at], flat[at + 1]);
  }
  return out;
};

const ringFallback = (rect, target) => {
  const points = [];
  for (let i = 0; i < target; i += 1) {
    const angle = (i / target) * TAU;
    points.push(
      rect.cx + Math.cos(angle) * rect.w * 0.42,
      rect.cy + Math.sin(angle) * rect.h * 0.42,
    );
  }
  return points;
};

/* ── Engine ───────────────────────────────────────────────────────────────── */

export class GlyphField {
  constructor(canvas, scenes) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.scenes = scenes;
    this.chapter = 0;
    this.release = 0;
    this.reduced = false;
    this.onCount = null;
    this.w = 0;
    this.h = 0;
    this.dpr = 1;
    this.time = 0;
    this.last = 0;
    this.running = false;
    this.booted = false;
    this.raf = 0;
    this.particles = [];
    this.built = [];
    this.pulses = [];
    this.pointer = {
      x: -9999,
      y: -9999,
      px: -9999,
      py: -9999,
      inside: false,
      speed: 0,
      windX: 0,
      windY: 0,
    };
    this.sprites = this._buildSprites();
    this.glyphs = this._buildGlyphs();
  }

  _targetCount() {
    const area = this.w * this.h;
    const raw = Math.round(area / 360);
    return this.reduced
      ? Math.min(2400, Math.max(1200, raw))
      : Math.min(4000, Math.max(1600, raw));
  }

  _makeParticle(i) {
    return {
      i,
      x: this.w * 0.5 + (hash01(i * 3.1) - 0.5) * this.w * 0.5,
      y: this.h * 0.5 + (hash01(i * 5.7) - 0.5) * this.h * 0.5,
      vx: 0,
      vy: 0,
      seed: hash01(i * 12.9898),
      size: 0.65 + hash01(i * 78.233) * 1.25,
      color: i % 3,
      glyph: i % 6 === 0,
      glyphCol: i % 9,
      glyphRow: i % 3,
      alpha: 0,
    };
  }

  _ensureParticles(count) {
    while (this.particles.length < count) {
      this.particles.push(this._makeParticle(this.particles.length));
    }
    if (this.particles.length > count) this.particles.length = count;
  }

  _buildSprites() {
    const make = (core, glow) => {
      const size = 32;
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      if (!ctx) return c;
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, core);
      g.addColorStop(0.26, glow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      return c;
    };
    return [
      make("rgba(236,253,255,1)", "rgba(80,215,255,0.95)"),
      make("rgba(180,246,255,1)", "rgba(50,190,255,0.9)"),
      make("rgba(120,232,255,1)", "rgba(30,170,255,0.85)"),
    ];
  }

  _buildGlyphs() {
    const chars = ["0", "1", "{", "}", "·", "×", "<", ">", "/"];
    const cell = 40;
    const colors = [
      "rgba(226,250,255,1)",
      "rgba(120,230,255,1)",
      "rgba(255,255,255,1)",
    ];
    const c = document.createElement("canvas");
    c.width = cell * chars.length;
    c.height = cell * colors.length;
    const ctx = c.getContext("2d");
    if (!ctx) return {canvas: c, cell, cols: chars.length, rows: colors.length};
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${Math.round(cell * 0.6)}px ui-monospace, Menlo, Consolas, monospace`;
    colors.forEach((color, row) => {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
      chars.forEach((ch, col) => {
        ctx.fillText(ch, col * cell + cell / 2, row * cell + cell / 2);
      });
    });
    return {canvas: c, cell, cols: chars.length, rows: colors.length};
  }

  _buildScenes() {
    const mobile = this.w < 900;
    const target = this.particles.length || 1600;
    this.built = this.scenes.map((scene) => {
      const source = typeof scene.source === "function" ? scene.source(mobile) : scene.source;
      const rect = scene.rect(this.w, this.h, mobile);
      const {points, fitted} = sampleMask(source, scene.threshold, rect);
      return {
        points: points.length ? evenSample(points, target) : ringFallback(rect, target),
        fitted,
        graph: scene.graph || null,
        accents: scene.accents || null,
      };
    });
  }

  resize(width, height) {
    this.w = Math.max(1, width);
    this.h = Math.max(1, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);

    const count = this._targetCount();
    this._ensureParticles(count);
    this._buildScenes();

    const first = !this.booted;
    this.booted = true;
    const cx = this.w * 0.5;
    const cy = this.h * 0.5;

    for (const p of this.particles) {
      if (this.reduced || !first) {
        // Reduced-motion and post-resize frames keep the current story shape.
        if (this.reduced) {
          const point = this._scenePoint(0, p.i);
          p.x = point.x;
          p.y = point.y;
          p.alpha = 1;
        }
        continue;
      }

      // Seed the assembly off-stage: particles stream in from every direction
      // and glide into the robot instead of appearing in a pre-formed cloud.
      const angle = hash01(p.i * 2.31) * TAU;
      const distance = Math.max(this.w, this.h) * (0.22 + hash01(p.i * 7.13) * 0.33);
      p.x = cx + Math.cos(angle) * distance;
      p.y = cy + Math.sin(angle) * distance;
      p.vx = -Math.cos(angle) * (1.4 + hash01(p.i * 4.4) * 2);
      p.vy = -Math.sin(angle) * (1.4 + hash01(p.i * 8.8) * 2);
      p.alpha = 0;
    }

    if (this.reduced) this.draw();
    if (this.onCount) this.onCount(this.particles.length);
  }

  _scenePoint(sceneIndex, i) {
    const scene = this.built[sceneIndex];
    if (!scene) return {x: this.w / 2, y: this.h / 2};
    const pts = scene.points;
    const pairs = pts.length / 2;
    const at = ((i % pairs) * 2) | 0;
    return {x: pts[at], y: pts[at + 1]};
  }

  _target(i) {
    const c = this.chapter;
    const max = Math.max(0, this.built.length - 1);
    const a = Math.min(max, Math.floor(c));
    const b = Math.min(max, a + 1);
    const mix = b > a ? clamp01(c - a) : 0;

    const pa = this._scenePoint(a, i);
    const pb = this._scenePoint(b, i);

    // Stagger the morph so the cloud dissolves as a wave rather than a jump.
    const delay = hash01(i * 3.17) * 0.35;
    const local = clamp01(mix === 0 ? 0 : (mix - delay) / (1 - delay));
    const eased = local * local * (3 - 2 * local);

    let x = pa.x + (pb.x - pa.x) * eased;
    let y = pa.y + (pb.y - pa.y) * eased;

    x += (hash01(i * 9.1) - 0.5) * 0.7;
    y += (hash01(i * 9.7) - 0.5) * 0.7;

    if (this.release > 0) {
      const angle = hash01(i * 4.7) * TAU;
      const distance =
        this.release * (0.3 + hash01(i * 8.3) * 0.9) * Math.min(this.w, this.h) * 0.55;
      x += Math.cos(angle) * distance;
      y += Math.sin(angle) * distance - this.release * 46;
    }

    return {x, y, alpha: 1 - this.release * 0.94};
  }

  setStory(chapter, release = 0) {
    const max = Math.max(0, this.built.length - 1);
    this.chapter = Math.max(0, Math.min(max, chapter));
    this.release = clamp01(release);
    if (this.reduced) this.draw();
  }

  addPulse(x, y) {
    if (this.reduced) return;
    this.pulses.push({x, y, r: 0, life: 1});
    if (this.pulses.length > 6) this.pulses.shift();
  }

  pointerMove(x, y) {
    const p = this.pointer;
    p.px = p.x;
    p.py = p.y;
    p.x = x;
    p.y = y;
    p.inside = true;
    if (p.px > -9000) {
      const dx = x - p.px;
      const dy = y - p.py;
      p.speed = Math.min(60, Math.hypot(dx, dy));
      p.windX = dx;
      p.windY = dy;
    }
  }

  pointerLeave() {
    this.pointer.inside = false;
    this.pointer.speed = 0;
    this.pointer.windX = 0;
    this.pointer.windY = 0;
    this.pointer.x = -9999;
    this.pointer.y = -9999;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(2.2, (now - this.last) / 16.667 || 1);
      this.last = now;
      this.time += dt * 0.016;
      this._update(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  _update(dt) {
    const {pointer, reduced} = this;
    // Normalise the spring to a 60fps step, and cap slow frames so a stalled
    // tab cannot fling the cloud when it wakes up.
    const step = Math.min(1.4, dt);
    const damp = Math.pow(0.7, step);

    // Wind and speed decay smoothly instead of lingering.
    pointer.speed *= Math.pow(0.78, step);
    pointer.windX *= Math.pow(0.55, step);
    pointer.windY *= Math.pow(0.55, step);

    for (let k = this.pulses.length - 1; k >= 0; k -= 1) {
      const pulse = this.pulses[k];
      pulse.r += 11 * step;
      pulse.life -= 0.012 * step;
      if (pulse.life <= 0) this.pulses.splice(k, 1);
    }

    for (const p of this.particles) {
      const target = this._target(p.i);

      if (reduced) {
        p.x = target.x;
        p.y = target.y;
        p.alpha = target.alpha;
        continue;
      }

      // Near-critical damping: particles ease into the next shape instead of
      // overshooting it and swinging back like a rubber band.
      p.vx = (p.vx + (target.x - p.x) * 0.046 * step) * damp;
      p.vy = (p.vy + (target.y - p.y) * 0.046 * step) * damp;

      if (pointer.inside) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        const radius = 130;
        if (d2 < radius * radius) {
          const d = Math.sqrt(d2) || 1;
          const force = (1 - d / radius) * (0.45 + pointer.speed * 0.012);
          p.vx += (dx / d) * force * step;
          p.vy += (dy / d) * force * step;
        }
        // A faint global wind, heavily damped, so the cursor nudges the cloud
        // without shoving every particle off its shape.
        p.vx += pointer.windX * 0.002 * step;
        p.vy += pointer.windY * 0.002 * step;
      }

      for (const pulse of this.pulses) {
        const dx = p.x - pulse.x;
        const dy = p.y - pulse.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (Math.abs(d - pulse.r) < 34) {
          const push = pulse.life * 0.35;
          p.vx += (dx / d) * push * step;
          p.vy += (dy / d) * push * step;
        }
      }

      p.vx += Math.cos(this.time * 0.7 + p.seed * TAU) * 0.0035 * step;
      p.vy += Math.sin(this.time * 0.6 + p.seed * TAU) * 0.0035 * step;

      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 12) {
        p.vx = (p.vx / speed) * 12;
        p.vy = (p.vy / speed) * 12;
      }

      p.x += p.vx * step;
      p.y += p.vy * step;
      p.alpha += (target.alpha - p.alpha) * Math.min(1, 0.09 * step);
    }
  }

  _drawLinks(ctx) {
    for (let s = 0; s < this.built.length; s += 1) {
      const built = this.built[s];
      if (!built || !built.graph) continue;

      // The web is only meaningful while its own scene is on screen.
      const weight = clamp01(1 - Math.abs(this.chapter - s));
      if (weight < 0.02) continue;

      const {fitted, graph} = built;
      const {nodes, edges} = graph;
      if (!edges.length) continue;

      const toStage = ([x, y]) => [
        fitted.cx + (x - 0.5) * fitted.w,
        fitted.cy + (y - 0.5) * fitted.h,
      ];

      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(101, 229, 255, ${0.14 * weight})`;
      for (const [a, b] of edges) {
        const [ax, ay] = toStage([nodes[a].x, nodes[a].y]);
        const [bx, by] = toStage([nodes[b].x, nodes[b].y]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      // Signals travelling along the paths.
      ctx.fillStyle = `rgba(190, 246, 255, ${0.7 * weight})`;
      for (let k = 0; k < 12; k += 1) {
        const edge = edges[(k * 7) % edges.length];
        const [ax, ay] = toStage([nodes[edge[0]].x, nodes[edge[0]].y]);
        const [bx, by] = toStage([nodes[edge[1]].x, nodes[edge[1]].y]);
        const t = (this.time * 0.35 + k * 0.11) % 1;
        ctx.beginPath();
        ctx.arc(ax + (bx - ax) * t, ay + (by - ay) * t, 1.7, 0, TAU);
        ctx.fill();
      }
    }
  }

  _drawRobotAccents(ctx) {
    const built = this.built[0];
    if (!built || !built.accents) return;

    const weight = clamp01(1 - this.chapter);
    if (weight < 0.02) return;

    const {fitted, accents} = built;
    const sx = fitted.w / accents.width;
    const stageX = (x) => fitted.cx + (x / accents.width - 0.5) * fitted.w;
    const stageY = (y) => fitted.cy + (y / accents.height - 0.5) * fitted.h;
    const pulse = 0.82 + Math.sin(this.time * 2.4) * 0.18;

    const glow = (x, y, r, alpha) => {
      const px = stageX(x);
      const py = stageY(y);
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(180, 248, 255, ${alpha})`);
      g.addColorStop(0.35, `rgba(70, 205, 255, ${alpha * 0.5})`);
      g.addColorStop(1, "rgba(0, 110, 200, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, TAU);
      ctx.fill();
    };

    // Two eyes and the reactor core pulse gently while the robot holds.
    for (const [ex, ey] of accents.eyes) {
      glow(ex, ey, Math.max(9, 58 * sx) * pulse, 0.6 * weight);
    }
    const [cx, cy] = accents.core;
    glow(cx, cy, Math.max(18, 140 * sx) * pulse, 0.7 * weight);

    // A slow energy wave through the chest.
    const coreX = stageX(cx);
    const coreY = stageY(cy);
    const wave = (this.time * 0.5) % 1;
    const ringR = Math.max(14, accents.coreR * sx) + wave * Math.max(50, 260 * sx);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = `rgba(130, 235, 255, ${(1 - wave) * 0.32 * weight})`;
    ctx.beginPath();
    ctx.arc(coreX, coreY, ringR, 0, TAU);
    ctx.stroke();
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.w, this.h);

    ctx.globalCompositeOperation = "lighter";
    this._drawLinks(ctx);
    this._drawRobotAccents(ctx);

    for (const p of this.particles) {
      const shimmer = 0.9 + Math.sin(this.time * 1.6 + p.seed * TAU) * 0.1;
      const alpha = clamp01(p.alpha) * shimmer;
      if (alpha <= 0.01) continue;

      if (p.glyph) {
        const g = this.glyphs;
        const size = p.size * 3.2;
        ctx.globalAlpha = alpha * 0.92;
        ctx.drawImage(
          g.canvas,
          p.glyphCol * g.cell,
          p.glyphRow * g.cell,
          g.cell,
          g.cell,
          p.x - size / 2,
          p.y - size / 2,
          size,
          size,
        );
      } else {
        const size = p.size * 5.2;
        ctx.globalAlpha = alpha;
        ctx.drawImage(this.sprites[p.color], p.x - size / 2, p.y - size / 2, size, size);
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  destroy() {
    this.stop();
    this.particles = [];
    this.built = [];
    this.pulses = [];
    this.scenes = [];
  }
}
