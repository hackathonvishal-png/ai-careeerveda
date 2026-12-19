import css from "./toolTunnel.css?inline";
// Map a 320 × 400 poster to four projected corners, in clockwise order.
function project(el, [[x, y], [a, b], [c, d], [e, f]]) {
  const u = x - a + c - e,
    v = y - b + d - f,
    det = (a - c) * (f - d) - (e - c) * (b - d);
  if (Math.abs(det) < 0.001) return;
  const g = (u * (f - d) - v * (e - c)) / det,
    h = ((a - c) * v - (b - d) * u) / det;
  const m = [
    (a - x + g * a) / 320,
    (b - y + g * b) / 320,
    0,
    g / 320,
    (e - x + h * e) / 400,
    (f - y + h * f) / 400,
    0,
    h / 400,
    0,
    0,
    1,
    0,
    x,
    y,
    0,
    1,
  ];
  el.style.transform = "matrix3d(" + m.join(",") + ")";
}
const pad = (n) => String(n).padStart(2, "0");
const colors = [
  ["#1548fd", "#6ee7ff"],
  ["#fa5024", "#ffcd67"],
  ["#5026d2", "#ff84d3"],
  ["#026c81", "#3ffdc9"],
  ["#a31c57", "#ff9472"],
  ["#25368e", "#a1baff"],
];
class ToolTunnel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  set tools(items) {
    this.items = items;
    if (this.isConnected) {
      this.stop?.();
      this.connectedCallback();
    }
  }
  disconnectedCallback() {
    this.stop?.();
  }
  connectedCallback() {
    const data = this.items || [],
      n = data.length,
      r = this.shadowRoot;
    if (!n) {
      r.textContent = "No tools available.";
      return;
    }
    r.innerHTML = `<style>${css}</style><section><main>
 <canvas aria-hidden="true"></canvas><div class="entrance" aria-hidden="true"></div><div class="world"></div>
 <header><div><button class="pill back">← Courses</button><select aria-label="Jump to program"></select><button class="pill programs">Programs ↓</button></div><button class="pill index">All tools · ${n}</button></header>

 <footer><button class="label"><small class="count"></small><span class="name"></span><small class="category"></small></button>
 <div class="row"><button class="pill prev" aria-label="Previous tool">↑</button><button class="pill next" aria-label="Next tool">↓</button><button class="pill dark open">Explore tool</button></div></footer>
 </main></section><dialog aria-label="Tool directory"><button aria-label="Close" class="close pill">×</button><div class="content"></div></dialog>`;
    const $ = (s) => r.querySelector(s),
      main = $("main"),
      track = $("section"),
      world = $(".world"),
      canvas = $("canvas"),
      ctx = canvas.getContext("2d"),
      dlg = $("dialog"),
      content = $(".content");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let opener, position;
    let w,
      h,
      step,
      current = -1,
      frame = 0,
      anim = 0,
      overflow,
      selected,
      from,
      indexMode = false;
    function badge(el, t) {
      const img = document.createElement("img");
      img.alt = "";
      img.src = t.icon || "";
      img.onerror = () => {
        const b = document.createElement("b");
        b.textContent = t.name[0];
        img.replaceWith(b);
      };
      el.append(img);
    }
    function poster(i) {
      const el = document.createElement("button"),
        t = data[i],
        pair = colors[i % 6];
      el.className = "art";
      el.setAttribute("aria-label", t.name);
      el.style.cssText =
        "--tone:" +
        pair[0] +
        ";--light:" +
        pair[1] +
        ";--angle:" +
        i * 37 +
        "deg";
      el.innerHTML = "<i>CV　/　" + pad(i + 1) + "</i><span></span>";
      el.querySelector("span").textContent = t.name;
      if (t.name.length > 16) el.querySelector("span").style.fontSize = "29px";
      badge(el, t);
      return el;
    }
    const cards = new Map();
    let manual = 0;
    const picker = $("select");
    for (const category of new Set(data.map((t) => t.category))) {
      picker.add(
        new Option(
          category,
          data.findIndex((t) => t.category === category),
        ),
      );
    }
    picker.hidden = picker.options.length < 2;
    picker.onchange = () => jump(Number(picker.value));
    $(".back").onclick = () => this.dispatchEvent(new Event("close-tunnel", {bubbles:true}));
    $(".programs").onclick = () => {
      const programs = document.getElementById("directory-programs");
      programs.focus({ preventScroll: true });
      programs.scrollIntoView({ behavior: "instant" });
    };
    function jump(i) {
      i = Math.min(n - 1, Math.max(i, 0));
      if (reduce) {
        manual = i;
        draw();
      }
      window.scrollTo({
        top:
          scrollY +
          track.getBoundingClientRect().top -
          (parseFloat(getComputedStyle(main).top) || 0) +
          step * (reduce ? 0 : i),
        behavior: reduce || Math.abs(current - i) > 3 ? "instant" : "smooth",
      });
    }
    function size() {
      w = main.clientWidth;
      h = main.clientHeight;
      if (!w || !h) return;
      step = reduce ? 0 : Math.max(280, h * 0.58);
      track.style.height = h + step * (n - 1) + "px";
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
      if (selected) {
        cancelAnimationFrame(anim);
        project(selected, target());
      }
    }
    function draw() {
      frame = 0;
      if (!w || !h) return;
      const p = reduce
        ? manual
        : Math.min(
            n - 1,
            Math.max(
              0,
              ((parseFloat(getComputedStyle(main).top) || 0) -
                track.getBoundingClientRect().top) /
                step,
            ),
          );
      const active = Math.round(p),
        mobile = w < 700;
      if (current !== active) {
        current = active;
        const t = data[current];
        $(".name").textContent = t.name;
        $(".count").textContent =
          pad(current + 1) +
          " / " +
          pad(n) +
          "　·　" +
          (reduce ? "Browse tools" : "Scroll to travel");
        $(".category").textContent = t.category;
        picker.selectedIndex = Array.from(picker.options).findIndex(
          (opt) => opt.text === t.category,
        );
      }
      // Project cross sections of a gently bending rectangular corridor.
      function point(x, y, z) {
        const depth = 1 / z,
          turn = (Math.sin(p * 0.52 + z * 0.44) - Math.sin(p * 0.52)) * 0.081;
        return [
          w * (0.5 + turn + x * 0.38 * depth),
          h *
            ((mobile ? 0.44 : 0.48) +
              0.05 * (Math.cos(p * 0.5 + z * 0.5) - Math.cos(p * 0.5)) +
              y * (mobile ? 0.31 : 0.51) * depth),
        ];
      }
      const walls = [
        (s, z) => point(1, s, z),
        (s, z) => point(s, -1, z),
        (s, z) => point(-1, s, z),
        (s, z) => point(s, 1, z),
      ];
      // Use fractional camera depth so lighting follows even small scrolls.
      const progress = p / Math.max(1, n - 1);
      const light = 1 - (1 - progress) ** 2;
      const mix = (a, b) => Math.round(a + (b - a) * light);
      const glow = `${mix(26, 247)}, ${mix(129, 254)}, ${mix(179, 255)}`;
      // Fade over the first few tools, then let ParticleRays pause offscreen.
      const fade = Math.min(1, p / 6);
      main.style.setProperty("--rays", (1 - fade) ** 2);
      main.classList.toggle("past-entrance", fade === 1);
      main.style.setProperty("--night", 1 - light);
      main.classList.toggle("daylight", light >= 0.62);
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      const start = 0.36 - ((p * 4) % 1) * 0.25;
      for (let k = 0; k < 4; k++) {
        const wall = walls[k];
        for (let j = 0; j < 10; j++) {
          for (let a = 0; a < 51; a++) {
            const z = start + a * 0.25,
              pt = wall(j / 5 - 1, z);
            if (a) ctx.lineTo(...pt);
            else ctx.moveTo(...pt);
          }
        }
        for (let a = 0; a < 51; a++) {
          const z = start + a * 0.25;
          ctx.moveTo(...wall(-1, z));
          ctx.lineTo(...wall(1, z));
        }
      }
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = `rgba(${mix(159, 41)}, ${mix(201, 71)}, ${mix(255, 117)}, .24)`;
      ctx.stroke();
      const fog = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        0,
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.32,
      );
      fog.addColorStop(0, `rgb(${glow})`);
      fog.addColorStop(0.42, `rgba(${glow}, 0.38)`);
      fog.addColorStop(1, `rgba(${glow}, 0)`);
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, w, h);
      for (const [i, card] of cards) {
        if (i < active - 2 || i > active + 10) {
          card.el.remove();
          cards.delete(i);
        }
      }
      for (
        let i = Math.max(0, active - 2);
        i <= Math.min(n - 1, active + 10);
        i++
      ) {
        if (!cards.has(i)) {
          const button = poster(i);
          button.onclick = () => open(i);
          button.tabIndex = -1;
          world.append(button);
          cards.set(i, { el: button });
        }
        const card = cards.get(i);
        const near = 0.88 + i - p,
          far = near + 0.98,
          side = i % 4,
          el = card.el;
        el.hidden = far < 0.74 || near > 10;
        if (el.hidden) continue;
        const wall = walls[side],
          a = Math.max(0.24, near),
          s = mobile ? 0.32 : 0.42;
        const quad =
          side === 0
            ? [wall(-s, far), wall(-s, a), wall(s, a), wall(s, far)]
            : side === 2
              ? [wall(-s, a), wall(-s, far), wall(s, far), wall(s, a)]
              : side === 1
                ? [wall(-s, a), wall(s, a), wall(s, far), wall(-s, far)]
                : [wall(-s, far), wall(s, far), wall(s, a), wall(-s, a)];
        card.quad = quad;
        el.style.zIndex = n - i;
        el.style.opacity = Math.min(1, (far - 0.74) * 3, (10 - near) * 0.38);
        project(el, quad);
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function target() {
      const mobile = innerWidth <= 700 && innerHeight > 500,
        H = Math.min(
          innerHeight * (mobile ? 0.32 : 0.67),
          innerWidth * (mobile ? 0.9 : 0.5),
        ),
        W = H * 0.8,
        X = innerWidth * (mobile ? 0.5 : 0.29),
        Y = innerHeight * (mobile ? 0.219 : 0.5);
      return [
        [X - W / 2, Y - H / 2],
        [X + W / 2, Y - H / 2],
        [X + W / 2, Y + H / 2],
        [X - W / 2, Y + H / 2],
      ];
    }
    function show() {
      if (!dlg.open) {
        opener = r.activeElement;
        position = scrollY;
        overflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        dlg.showModal();
      }
      dlg.scrollTop = 0;
    }
    function open(i) {
      const t = data[i],
        box = main.getBoundingClientRect();
      from =
        indexMode || cards.get(i).el.hidden
          ? null
          : cards.get(i).quad?.map(([x, y]) => [x + box.left, y + box.top]);
      indexMode = false;
      show();
      content.innerHTML =
        '<article class="info"><small></small><h2></h2><p></p><hr><small>Try this</small><p class="example"></p><a >View in program tools</a></article>';
      selected = poster(i);
      selected.tabIndex = -1;
      selected.onclick = close;
      content.prepend(selected);
      $(".info small").textContent = t.category;
      $("h2").textContent = t.name;
      $(".info p").textContent = t.summary;
      $(".example").textContent = t.example;
      if (/^(https?:\/\/|\/[^/])/.test(t.url)) $("a").href = t.url;
      else $("a").hidden = true;
      const end = target(),
        start = performance.now();
      if (from && !reduce) {
        cards.get(i).el.style.visibility = "hidden";
        function fly(now) {
          const u = 1 - Math.pow(1 - Math.min(1, (now - start) / 620), 4);
          project(
            selected,
            end.map((pt, j) => pt.map((v, k) => from[j][k] * (1 - u) + v * u)),
          );
          if (u < 1) anim = requestAnimationFrame(fly);
        }
        fly(start);
      } else project(selected, end);
      if (!reduce)
        $(".info").animate(
          [
            { opacity: 0, translate: "0 20px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 380, delay: 150, fill: "both" },
        );
      $(".close").focus({ preventScroll: true });
    }
    function close() {
      cancelAnimationFrame(anim);
      selected = null;
      indexMode = false;
      cards.forEach((c) => (c.el.style.visibility = ""));
      if (dlg.open) {
        dlg.close();
        document.documentElement.style.overflow = overflow;
        opener?.focus({ preventScroll: true });
        window.scrollTo({ top: position, behavior: "instant" });
      }
      content.replaceChildren();
    }
    function list() {
      indexMode = true;
      show();
      content.innerHTML =
        '<div class="list"><h2>Tool directory</h2><input type="search" aria-label="Search tools" placeholder="Search by tool or program"><div class="results"></div></div>';
      const input = $("input"),
        results = $(".results");
      function filter() {
        results.replaceChildren();
        for (const group of new Set(data.map((t) => t.category))) {
          const matches = data
            .map((t, i) => ({ t, i }))
            .filter(
              ({ t }) =>
                t.category === group &&
                (t.name + " " + group)
                  .toLowerCase()
                  .includes(input.value.trim().toLowerCase()),
            );
          if (!matches.length) continue;
          const title = document.createElement("h3"),
            grid = document.createElement("div");
          title.textContent = group;
          grid.className = "grid";
          results.append(title, grid);
          for (const { t, i } of matches) {
            const btn = document.createElement("button");
            badge(btn, t);
            btn.append(t.name);
            btn.onclick = () => open(i);
            grid.append(btn);
          }
        }
        if (!results.children.length)
          results.textContent = "No matching tools.";
      }
      input.oninput = filter;
      filter();
      input.focus();
    }
    $(".close").onclick = close;
    dlg.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    dlg.onclick = (e) => {
      if (e.target === dlg || e.target === content) close();
    };
    $(".index").onclick = list;
    $(".label").onclick = $(".open").onclick = () => open(current);
    function move(d) {
      const i = (current + d + n) % n;
      if (reduce) {
        manual = i;
        draw();
      } else jump(i);
    }
    $(".prev").onclick = () => move(-1);
    $(".next").onclick = () => move(1);
    const ro = new ResizeObserver(size);
    ro.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    size();
    this.stop = () => {
      close();
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }
}
if (!customElements.get("cv-tool-tunnel"))
  customElements.define("cv-tool-tunnel", ToolTunnel);
