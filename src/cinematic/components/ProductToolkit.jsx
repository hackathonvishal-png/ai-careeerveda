import {useLayoutEffect, useRef, useState} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowLeft, ArrowRight, X} from "lucide-react";
import ToolGlobe, {toolIcon, toolkits} from "./globe/ToolGlobe";
import {directoryFor} from "../../data/toolDirectory";
import {PM_AI_TOOL_GROUPS} from "../../data/pmAiTools";
import "./productToolkit.css";

function Logo({item: [name, domain]}) {
  return <img src={toolIcon(domain)} alt={`${name} logo`} width="44" height="44" decoding="async" fetchPriority="low" />;
}

export function ProductToolkit({programId}) {
  const kit = toolkits[programId];
  return kit ? <ProgramToolkit key={programId} programId={programId} kit={kit} /> : null;
}

const catalogue = directoryFor("product-management");
const sections = [
  ["Core toolkit", catalogue.slice(0, PM_AI_TOOL_GROUPS.length)],
  ["Additional recommendations", catalogue.slice(PM_AI_TOOL_GROUPS.length)],
];

function ProductToolList() {
  return (
    <section className="pm-catalogue" aria-labelledby="pm-catalogue-title">
      <h2 id="pm-catalogue-title">{catalogue.flatMap(group => group.tools).length} AI and product management tools at CareerVeda</h2>
      <p>Draft a product brief with ChatGPT, prototype a new feature in Figma AI or Lovable, and plan a sprint in Jira. Explore each category for more examples.</p>
      {sections.map(([heading, groups]) => (
        <div key={heading}>
          <h3>{heading} · {groups.flatMap(group => group.tools).length} tools</h3>
          <div className="pm-categories">
            {groups.map(({label, tools}) => (
              <details key={label}>
                <summary>
                  <strong>{label}</strong>
                  <span>{tools.map(tool => tool.name).join(", ")}</span>
                </summary>
                <ul>
                  {tools.map(({id, name, use}) => (
                    <li key={id}>
                      <a href={`/tools/product-management#${id}`}>{name}</a>
                      <p>{use}</p>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function ProgramToolkit({kit, programId}) {
  const [selection, select] = useState(null);
  const dialog = useRef(null);
  const root = useRef(null);
  const group = selection?.group;
  const item = group?.items[selection.index];

  useLayoutEffect(() => {
    // GenerativeAIPage already synchronizes Lenis with ScrollTrigger.
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.current.querySelector(".tg-copy"), {
        y: 18, opacity: 0, duration: 0.5, ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {trigger: root.current, start: "top 90%", once: true},
      });
    });
    const observer = new ResizeObserver(() => ScrollTrigger.refresh());
    observer.observe(root.current);
    return () => {
      observer.disconnect();
      media.revert();
    };
  }, []);

  function open(event, group, index) {
    const rect = event.currentTarget.getBoundingClientRect();
    select({group, index});
    const panel = dialog.current;
    panel.showModal();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const x = rect.left + rect.width / 2 - innerWidth / 2;
      const y = rect.top + rect.height / 2 - innerHeight / 2;
      panel.animate([
        {transform: `translate(${x}px, ${y}px) scale(${rect.width / innerWidth}, ${rect.height / innerHeight})`, opacity: 0.45},
        {transform: "none", opacity: 1},
      ], {duration: 360, easing: "cubic-bezier(.2,.8,.2,1)"});
    }
  }

  function move(delta) {
    const count = group.items.length;
    select({group, index: (selection.index + delta + count) % count});
  }

  return (
    <div className="pm-kit" data-program={programId} ref={root}>
      <ToolGlobe kit={kit} onDetails={open} modalOpen={!!selection} />
      {programId === "product-management" && <ProductToolList />}
      <a href={`/tools/${programId}`} style={{display: "block", textAlign: "center", color: "var(--accent)", padding: "16px"}}>
        Browse all {kit.tools.length} tools and their uses
      </a>
      <dialog ref={dialog} data-lenis-prevent="" aria-labelledby="pm-name" onClose={() => select(null)}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}>
        <button className="pm-close" aria-label="Close toolkit details" onClick={() => dialog.current.close()}><X /></button>
        {item && <div className="pm-details">
          <div aria-live="polite">
            <Logo item={item} />
            <strong>{group.label}</strong>
            <h3 id="pm-name">{item[0]}</h3>
            <p>{item[2]}</p>
          </div>
          <div className="pm-controls">
            <button aria-label="Previous tool" onClick={() => move(-1)}><ArrowLeft /></button>
            {selection.index + 1} / {group.items.length}
            <button aria-label="Next tool" onClick={() => move(1)}><ArrowRight /></button>
          </div>
        </div>}
      </dialog>
    </div>
  );
}
