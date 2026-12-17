"use client";
import React, { useState, useRef, useEffect } from "react";
import {Maximize2} from "lucide-react";
import catalog from "./tools.json";
import "./ToolGlobe.css";

import {PM_AI_TOOL_GROUPS, PM_AI_TOOL_RECOMMENDATIONS} from "../../../data/pmAiTools";

const categories = [...PM_AI_TOOL_GROUPS, ...PM_AI_TOOL_RECOMMENDATIONS];
const tools = catalog.map(tool => {
  const category = categories[tool.group];
  const index = category.items.findIndex(([name]) => name === tool.name);
  const [, domain, use] = category.items[index];
  return {...tool, category, index, use, domain};
});

const groups = categories.map(category => category.label);
const rings = {
  120: [1, 6, 12, 16, 16, 18, 16, 16, 12, 6, 1],
  72: [1, 6, 10, 12, 14, 12, 10, 6, 1],
  48: [1, 6, 10, 14, 10, 6, 1],
};
const sets = [tools, tools.slice(0, 72), tools.slice(72)];
const tau = 2 * Math.PI;
function layout(list) {
  const rows = rings[list.length],
    slots = [];
  rows.forEach((n, j) => {
    for (let i = 0; i < n; i++)
      slots.push({
        lat: Math.PI * (j / (rows.length - 1) - 0.5),
        lon: (tau * i) / n,
      });
  });
  // Distribute categories around the sphere. Place familiar tools on the front.
  const order = slots.map((_, i) => list[(i * 37) % list.length]);
  const front = [
    25, 1, 2, 60, 4, 3, 0, 65, 66, 62, 13, 12, 14, 15, 34, 35, 17, 16, 29,
  ];
  [...slots.keys()]
    .sort(
      (a, b) =>
        Math.cos(slots[b].lat) * Math.cos(slots[b].lon) -
        Math.cos(slots[a].lat) * Math.cos(slots[a].lon),
    )
    .slice(0, front.length)
    .forEach((idx, k) => {
      const pos = order.findIndex((t) => t.id === front[k]);
      if (pos >= 0) [order[idx], order[pos]] = [order[pos], order[idx]];
    });
  return slots.map((s, i) => ({ ...s, tool: order[i] }));
}
const arrangements = sets.map(layout);
function Logo({ tool: t }) {
  if (t.logo) return <img alt="" draggable={false} src={t.logo} />;
  if (t.x)
    return (
      <span
        className="tg-sprite"
        style={{
          backgroundPosition:
            ((t.x - 16) / 1882) * 100 + "% " + ((t.y - 16) / 386) * 100 + "%",
        }}
      />
    );
  return <img alt="" draggable={false} src={`/pm-tools/${t.domain}.png`} />;
}
function Sphere({ filter, active, select, paused, toggle }) {
  const surface = useRef(null),
    running = useRef(!paused);
  useEffect(() => {
    running.current = !paused;
  }, [paused]);
  const points = arrangements[filter];
  useEffect(() => {
    const el = surface.current,
      nodes = Array.from(el.children);
    let yaw = 0,
      phase = 0,
      pitch = 0,
      drag = null,
      frame,
      last = performance.now(),
      hold = last + 1600,
      dirty = true;
    function render(now) {
      let dt = Math.min(50, now - last);
      last = now;
      if (!drag && running.current && now > hold) {
        yaw += dt * 0.00019;
        phase += dt * 0.00009;
        pitch = 1.22 * Math.sin(phase);
        dirty = true;
      }
      if (dirty) {
        const r = el.clientWidth * 0.492;
        points.forEach(({ lat, lon }, i) => {
          const a = lon + yaw;
          const z =
            Math.cos(lat) * Math.cos(a) * Math.cos(pitch) +
            Math.sin(lat) * Math.sin(pitch);
          const style = nodes[i].style;
          style.opacity = Math.max(0, Math.min(1, (z - 0.05) * 2.1));
          style.pointerEvents = z > 0.25 ? "auto" : "none";
          style.zIndex = Math.round(1000 + z * 1000);
          style.transform =
            "translate(-50%,-50%) perspective(" +
            r * 5 +
            "px) rotateX(" +
            pitch +
            "rad) rotateY(" +
            a +
            "rad) rotateX(" +
            -lat +
            "rad) translateZ(" +
            r +
            "px)";
        });
        dirty = false;
      }
      frame = requestAnimationFrame(render);
    }
    const resize = new ResizeObserver(() => {
      dirty = true;
    });
    resize.observe(el);
    el.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        yaw,
        pitch,
        target: e.target.closest("button"),
        moved: false,
      };
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      if (!drag.moved) return;
      yaw =
        drag.yaw +
        ((dx * 3) / el.clientWidth) * Math.sign(Math.cos(drag.pitch) || 1);
      pitch = Math.max(
        -1.22,
        Math.min(1.22, drag.pitch - (dy * 3) / el.clientWidth),
      );
      phase = Math.asin(pitch / 1.22);
      dirty = true;
    };
    el.onpointerup = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && drag.target)
        select(tools[Number(drag.target.dataset.id)]);
      drag = null;
      hold = performance.now() + 2000;
    };
    el.onlostpointercapture = el.onpointercancel = () => {
      drag = null;
    };
    el.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      yaw += (e.key === "ArrowRight") * 0.28 - (e.key === "ArrowLeft") * 0.28;
      pitch += (e.key === "ArrowUp") * 0.28 - (e.key === "ArrowDown") * 0.28;
      pitch = Math.max(-1.22, Math.min(1.22, pitch));
      phase = Math.asin(pitch / 1.22);
      dirty = true;
      hold = performance.now() + 2500;
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) render(performance.now());
    });
    visibility.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      el.onpointerdown =
        el.onpointermove =
        el.onpointerup =
        el.onlostpointercapture =
        el.onpointercancel =
        el.onkeydown =
          null;
    };
  }, [points, select]);
  return (
    <div className="tg-stage">
      <div className="tg-orbit" />
      <div className="tg-ball" />
      <div
        className="tg-sphere"
        ref={surface}
        tabIndex={0}
        aria-label="Use arrow keys to rotate. Choose Grid for keyboard selection."
      >
        {points.map(({ tool: t }) => (
          <button
            type="button"
            tabIndex={-1}
            key={t.id}
            data-id={t.id}
            title={t.name}
            aria-label={t.name}
            aria-pressed={active.id === t.id}
            onClick={(e) => {
              if (!e.detail) select(t);
            }}
          >
            <Logo tool={t} />
          </button>
        ))}
      </div>
      <button
        type="button"
        className="tg-pause"
        aria-label={paused ? "Play rotation" : "Pause rotation"}
        onClick={toggle}
      >
        {paused ? "▶" : "Ⅱ"}
      </button>
    </div>
  );
}
export default function ToolGlobe({onDetails, modalOpen}) {
  const [filter, setFilter] = useState(0),
    [active, select] = useState(tools[25]),
    [grid, setGrid] = useState(false),
    [paused, pause] = useState(false),
    [query, search] = useState("");
  useEffect(() => {
    pause(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const list = sets[filter];
  const results = list.filter((t) =>
    (t.name + " " + t.use + " " + groups[t.group])
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="tg">
      <div className="tg-switch tg-mode">
        {["Globe", "Grid"].map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={grid === !!i}
            onClick={() => setGrid(!!i)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="tg-copy">
        <strong>Product management toolkit</strong>
        <h2>
          AI tools for
          <br />
          <span>product managers</span>
        </h2>
        <p>
          {grid
            ? "Select a tool to see its use in product work."
            : "Drag to rotate. Select a tool to explore how it works."}
        </p>
        <div className="tg-switch">
          {["All", "Toolkit", "Explore more"].map((s, i) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === i}
              onClick={() => {
                setFilter(i);
                search("");
                select(i === 2 ? tools[72] : tools[25]);
              }}
            >
              {s} &nbsp;{sets[i].length}
            </button>
          ))}
        </div>
        <div className="tg-info" aria-live="polite">
          <div>
            <Logo tool={active} />
          </div>
          <div>
            <button className="tg-expand" aria-haspopup="dialog"
              aria-label={`View details for ${active.name}`}
              onClick={event => onDetails(event, active.category, active.index)}>
              <b>{active.name}</b> <Maximize2 size={15} aria-hidden="true" />
            </button>
            <small>{active.use}</small>
          </div>
          <button
            type="button"
            aria-label="Next tool"
            onClick={() =>
              select(list[(list.indexOf(active) + 1) % list.length])
            }
          >
            →
          </button>
        </div>
      </div>
      {grid ? (
        <div className="tg-list" data-lenis-prevent="">
          <input
            type="search"
            aria-label="Search tools"
            placeholder="Search tools or tasks"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div key={filter + query}>
            {results.map((t) => (
              <button
                type="button"
                key={t.id}
                aria-pressed={active.id === t.id}
                onClick={() => select(t)}
              >
                <Logo tool={t} />
                {t.name}
              </button>
            ))}
            {!results.length && <p>No tools found.</p>}
          </div>
        </div>
      ) : (
        <Sphere
          filter={filter}
          active={active}
          select={select}
          paused={paused || modalOpen}
          toggle={() => pause(!paused)}
        />
      )}
    </section>
  );
}
