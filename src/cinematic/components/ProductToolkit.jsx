import {useLayoutEffect, useRef, useState} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowLeft, ArrowRight, X} from "lucide-react";
import ToolGlobe from "./globe/ToolGlobe";
import "./productToolkit.css";

function Logo({item: [, domain]}) {
  return <img src={`/pm-tools/${domain}.png`} alt="" width="44" height="44" decoding="async" fetchPriority="low" />;
}

export function ProductToolkit() {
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
    <div className="pm-kit" ref={root}>
      <ToolGlobe onDetails={open} modalOpen={!!selection} />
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
