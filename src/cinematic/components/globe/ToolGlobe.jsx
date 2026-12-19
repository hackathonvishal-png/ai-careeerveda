"use client";
import React, { useState, useRef, useEffect, useMemo } from "react";
import {Maximize2} from "lucide-react";
import catalog from "./tools.json";
import "./ToolGlobe.css";

import {PM_AI_TOOL_GROUPS, PM_AI_TOOL_RECOMMENDATIONS} from "../../../data/pmAiTools";

import {business, data, generative, agentic} from "../../../data/analystTools";

const icons = new Map(catalog.map(tool => [tool.name, tool]));

function toolkit(label, title, audience, categories, filters, featured) {
  const tools = categories.flatMap(category => category.items.map(([name, domain, use], index) => {
    const icon = agentic.includes(category) ? null : icons.get(name);
    return {name, domain, use, category, index, logo: icon?.logo, x: icon?.x, y: icon?.y};
  })).map((tool, id) => ({...tool, id}));
  const sets = [tools, ...filters.map(([, matches]) => tools.filter(matches))];
  return {label, title, audience, tools, sets, featured, labels: ["All", ...filters.map(([name]) => name)]};
}

function analystToolkit(audience, categories, core) {
  return toolkit("Analytics toolkit", "Tools for", audience, categories, [
    ["Must-know", tool => core.includes(tool.name)],
    ["Explore more", tool => !core.includes(tool.name)],
  ], 0);
}

export const toolkits = {
  "product-management": toolkit("Product management toolkit", "AI tools for", "product managers",
    [...PM_AI_TOOL_GROUPS, ...PM_AI_TOOL_RECOMMENDATIONS], [
      ["Toolkit", tool => PM_AI_TOOL_GROUPS.includes(tool.category)],
      ["Explore more", tool => PM_AI_TOOL_RECOMMENDATIONS.includes(tool.category)],
    ], 25),
  "business-analytics": analystToolkit("business analysts", business,
    ["Excel", "SQL", "Power BI", "Jira", "Confluence", "Visio", "Figma", "ChatGPT"]),
  "data-analytics": analystToolkit("data analysts", data,
    ["Excel", "SQL", "Python", "Power BI", "Tableau", "Pandas", "Jupyter", "ChatGPT"]),
  "gen-ai-agentic-ai": toolkit("AI toolkit", "Generative AI &", "Agentic AI tools",
    [...generative, ...agentic], [
      ["Generative AI", tool => generative.includes(tool.category)],
      ["Agentic AI", tool => agentic.includes(tool.category)],
    ], 0),
};

// Match the tile width (% of globe diameter) to the spacing in each row.
const compactLayouts = {
  51: {rows: [1, 7, 11, 13, 11, 7, 1], width: 21},
  36: {rows: [1, 6, 11, 11, 6, 1], width: 25},
  30: {rows: [1, 5, 9, 9, 5, 1], width: 28},
  28: {rows: [1, 5, 8, 8, 5, 1], width: 28},
  21: {rows: [1, 6, 7, 6, 1], width: 33},
  8: {rows: [4, 4], width: 36, latitudes: [-35, 35], offset: 0.5, faceCamera: true},
};
const rings = {
  120: [1, 6, 12, 16, 16, 18, 16, 16, 12, 6, 1],
  72: [1, 6, 10, 12, 14, 12, 10, 6, 1],
  48: [1, 6, 10, 14, 10, 6, 1],
};

const tau = 2 * Math.PI;
function layout(list) {
  const compact = compactLayouts[list.length];
  const rows = compact?.rows || rings[list.length],
    slots = [];
  // Equal-area spiral for arbitrary course and filter sizes.
  if (!rows) {
    const middle = Math.floor(list.length / 2);
    return list.map((_, i) => ({
      tool: list[(i + list.length - middle) % list.length],
      lat: Math.asin((2 * i + 1) / list.length - 1),
      lon: (i - middle) * Math.PI * (3 - Math.sqrt(5)),
    }));
  }
  rows.forEach((n, j) => {
    for (let i = 0; i < n; i++)
      slots.push({
        lat: compact?.latitudes
          ? compact.latitudes[j] * Math.PI / 180
          : Math.PI * (j / (rows.length - 1) - 0.5),
        lon: (tau * (i + (compact?.offset ?? 0))) / n,
      });
  });
  // Distribute categories around the sphere. Place familiar tools on the front.
  const order = slots.map((_, i) => list[(i * 37) % list.length]);
  const front = compact ? list.slice(0, 6).map(tool => tool.id) : [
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

export function toolIcon(domain) {
  return `/pm-tools/${domain.endsWith(".svg") ? domain : domain + ".png"}`;
}
function Logo({ tool: t }) {
  if (t.logo) return <img alt={`${t.name || "Tool"} logo`} draggable={false} src={t.logo} />;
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
  return <img alt={`${t.name || "Tool"} logo`} draggable={false} src={toolIcon(t.domain)} />;
}
function Sphere({ list, tools, active, select, paused, toggle }) {
  const surface = useRef(null),
    running = useRef(!paused);
  useEffect(() => {
    running.current = !paused;
  }, [paused]);
  // Spiral neighbours sit diagonally, so leave room for the corners of each tile.
  const compact = compactLayouts[list.length];
  const spiral = !compact && !rings[list.length];
  const tile = compact?.width ?? Math.min(30, (spiral ? 110 : 144) / Math.sqrt(list.length));
  const points = useMemo(() => layout(list), [list]);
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
          const visibility = spiral ? (z - 0.18) * 2.7 : (z - 0.05) * 2.1;
          style.opacity = Math.max(0, Math.min(1, visibility));
          style.pointerEvents = visibility > 0.4 ? "auto" : "none";
          style.zIndex = Math.round(1000 + z * 1000);
          // Keep the sparse eight-tool view legible as tiles approach the rim.
          if (compact?.faceCamera) {
            const x = Math.cos(lat) * Math.sin(a);
            const y = Math.sin(lat) * Math.cos(pitch) - Math.cos(lat) * Math.cos(a) * Math.sin(pitch);
            style.transform = `translate(-50%, -50%) translate(${x * r * 0.68}px, ${y * r * 0.68}px) scale(${0.72 + z * 0.38})`;
            return;
          }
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
  }, [points, select, tools, spiral, compact]);
  return (
    <div className="tg-stage">
      <div className="tg-orbit" />
      <div className="tg-ball" />
      <div
        className="tg-sphere"
        style={{"--tile": tile + "%", "--logo": compact ? "72%" : "65%"}}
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
export default function ToolGlobe({kit, onDetails, modalOpen}) {
  const {tools, sets, labels, featured} = kit;
  const [filter, setFilter] = useState(0),
    [active, select] = useState(tools[featured]),
    [grid, setGrid] = useState(false),
    [paused, pause] = useState(false),
    [query, search] = useState("");
  useEffect(() => {
    pause(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const list = sets[filter];
  const results = list.filter((t) =>
    (t.name + " " + t.use + " " + t.category.label)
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
        <strong>{kit.label}</strong>
        <h2>
          {kit.title}
          <br />
          <span>{kit.audience}</span>
        </h2>
        <p>
          {grid
            ? "Select a tool to see how to use it."
            : "Drag to rotate. Select a tool to explore how it works."}
        </p>
        <div className="tg-switch">
          {labels.map((s, i) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === i}
              onClick={() => {
                setFilter(i);
                search("");
                select(sets[i].includes(tools[featured]) ? tools[featured] : sets[i][0]);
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
          list={list}
          tools={tools}
          active={active}
          select={select}
          paused={paused || modalOpen}
          toggle={() => pause(!paused)}
        />
      )}
    </section>
  );
}
