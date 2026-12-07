import {useEffect, useRef} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowUpRight} from "lucide-react";

import {addTrigger, reducedMotionNow} from "../fx/registry";
import {
  GlyphField,
  chapterOf,
  releaseOf,
  makeArtwork,
  neuralGraph,
  wordmark,
} from "../fx/glyphField";
import {useCinematic} from "../content";
import "../signal-hero.css";

/* The three scenes the hero cycles through, in order. The artwork is generated
   once and cached: a humanoid robot, a neural network and the finale type. Each
   mask is sampled into particles by GlyphField. */
let artCache = null;
const getArtwork = () => {
  if (!artCache) {
    artCache = {
      robot: makeArtwork("robot"),
      neural: makeArtwork("neural"),
    };
  }
  return artCache;
};

const buildScenes = () => {
  const art = getArtwork();
  const graph = neuralGraph();
  return [
    {
      source: art.robot,
      threshold: 0.12,
      accents: {
        width: 900,
        height: 1100,
        eyes: [[395, 235], [505, 235]],
        core: [450, 610],
        coreR: 56,
      },
      rect: (w, h, mobile) => {
        const height = mobile
          ? Math.min(h * 0.62, (w * 0.96) / (900 / 1100))
          : h * 0.78;
        return {
          cx: mobile ? w * 0.5 : w * 0.69,
          cy: mobile ? h * 0.54 : h * 0.51,
          w: height * (900 / 1100),
          h: height,
        };
      },
    },
    {
      source: art.neural,
      threshold: 0.12,
      graph,
      rect: (w, h, mobile) => ({
        cx: w * 0.5,
        cy: h * 0.5,
        w: w * (mobile ? 0.94 : 0.78),
        h: h * 0.68,
      }),
    },
    {
      source: (mobile) =>
        wordmark(mobile ? ["GEN AI", "AGENTIC", "AI"] : ["GEN AI", "AGENTIC AI"]),
      threshold: 0.28,
      rect: (w, h, mobile) => ({
        cx: w * 0.5,
        cy: h * 0.48,
        w: w * (mobile ? 0.96 : 0.88),
        h: h * (mobile ? 0.65 : 0.62),
      }),
    },
  ];
};

const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({
    behavior: reducedMotionNow() ? "auto" : "smooth",
    block: "start",
  });
};

export const SignalHero = () => {
  const {hero} = useCinematic();
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return undefined;

    const reduced = reducedMotionNow();
    let field = null;
    let timeline = null;
    let trigger = null;
    let observer = null;
    let resizeObserver = null;
    let resizeRaf = 0;
    let started = false;
    let disposed = false;

    const resize = () => {
      if (field) field.resize(stage.clientWidth, stage.clientHeight);
    };

    const scheduleResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };

    const onPointerMove = (event) => {
      if (!field) return;
      const box = canvas.getBoundingClientRect();
      field.pointerMove(event.clientX - box.left, event.clientY - box.top);
    };
    const onPointerLeave = () => field && field.pointerLeave();
    const onPointerDown = (event) => {
      if (!field) return;
      const box = canvas.getBoundingClientRect();
      field.addPulse(event.clientX - box.left, event.clientY - box.top);
    };

    const onVisibility = () => {
      if (!field || reduced) return;
      if (document.visibilityState === "visible") field.start();
      else field.stop();
    };

    const init = () => {
      if (started || disposed) return;
      started = true;

      field = new GlyphField(canvas, buildScenes());
      field.reduced = reduced;
      field.resize(stage.clientWidth, stage.clientHeight);

      stage.addEventListener("pointermove", onPointerMove, {passive: true});
      stage.addEventListener("pointerleave", onPointerLeave, {passive: true});
      stage.addEventListener("pointerdown", onPointerDown, {passive: true});
      document.addEventListener("visibilitychange", onVisibility);

      if (reduced) {
        field.setStory(0, 0);
        field.draw();
        return;
      }

      field.setStory(chapterOf(0), releaseOf(0));
      field.start();

      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          ([entry]) => {
            if (!field) return;
            if (entry.isIntersecting && document.visibilityState === "visible") field.start();
            else field.stop();
          },
          {threshold: 0.01},
        );
        observer.observe(stage);
      }

      const mobile = window.matchMedia("(max-width: 899px)").matches;

      timeline = gsap.timeline({
        defaults: {ease: "none"},
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: mobile ? "+=190%" : "+=260%",
          pin: stage,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (field) field.setStory(chapterOf(self.progress), releaseOf(self.progress));
          },
        },
      });

      trigger = timeline.scrollTrigger;
      if (trigger) addTrigger(trigger);

      // A master tween fixes the timeline's total length at 1, so the positions
      // below read as fractions of the hero's scroll range. The copy stays up
      // for the whole robot hold, then clears as the robot becomes a network.
      timeline
        .to({value: 0}, {value: 1, duration: 1}, 0)
        .to(
          ".sg-head, .sg-sub, .sg-badges, .sg-lead",
          {opacity: 0, y: -22, duration: 0.1, stagger: 0.01},
          0.3,
        )
        .to(".sg-ch--1", {opacity: 0, duration: 0.02}, 0.3)
        .fromTo(".sg-ch--2", {opacity: 0, y: 10}, {opacity: 1, y: 0, duration: 0.03}, 0.46)
        .to(".sg-ch--2", {opacity: 0, duration: 0.02}, 0.64)
        .fromTo(".sg-ch--3", {opacity: 0, y: 10}, {opacity: 1, y: 0, duration: 0.03}, 0.8)
        .to(".sg-ch--3", {opacity: 0, duration: 0.04}, 0.9)
        .fromTo(
          ".sg-final",
          {opacity: 0, y: 26},
          {opacity: 1, y: 0, duration: 0.08},
          0.82,
        );

      const refresh = () => ScrollTrigger.refresh();
      requestAnimationFrame(refresh);
    };

    // Georgia is a system serif, but waiting for the document fonts keeps the
    // canvas wordmark in the same face as the DOM headline when a display serif
    // is ever added to the page.
    const fontsReady =
      typeof document !== "undefined" && document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();
    fontsReady.then(init).catch(init);

    window.addEventListener("resize", scheduleResize);
    if (typeof ResizeObserver !== "undefined") {
      // Nothing else watches the pinned stage as sections above it settle, so a
      // ResizeObserver keeps the canvas backing store matched to its box.
      resizeObserver = new ResizeObserver(scheduleResize);
      resizeObserver.observe(stage);
    }

    return () => {
      disposed = true;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleResize);
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stage.removeEventListener("pointerdown", onPointerDown);
      if (timeline) {
        timeline.scrollTrigger?.kill();
        timeline.kill();
      }
      trigger?.kill();
      if (field) {
        field.destroy();
        field = null;
      }
      gsap.set([wrap, stage], {clearProps: "all"});
    };
  }, []);

  const batch = hero.metaRight || "Next batch · December 5, 2026";

  return (
    <section className="sg-hero" id="ga-top" ref={wrapRef} aria-labelledby="sg-title">
      <div className="sg-stage" ref={stageRef}>
        <div className="sg-bg" aria-hidden="true" />
        <canvas ref={canvasRef} className="sg-glyphs" aria-hidden="true" />
        <div className="sg-shade" aria-hidden="true" />
        <div className="sg-grain" aria-hidden="true" />

        <div className="sg-top">
          <span className="sg-top__brand">
            CAREERVEDA <i aria-hidden="true">·</i> PROFESSIONAL PROGRAM
          </span>
          <span className="sg-batch">
            <span className="sg-batch__dot" aria-hidden="true" />
            {batch}
          </span>
        </div>

        <div className="sg-copy">
          <p className="sg-lead">PG Program in</p>
          <h1 className="sg-head" id="sg-title" aria-label={hero.ariaLabel || "PG Program in Gen AI and Agentic AI"}>
            <span className="sg-head__a">Gen AI</span>
            <span className="sg-head__b">and Agentic AI</span>
          </h1>
          <p className="sg-sub">{hero.sub}</p>
          <ul className="sg-badges" aria-label="Program highlights">
            {hero.badges.map((badge) => (
              <li key={badge}>{badge}</li>
            ))}
          </ul>
        </div>

        <div className="sg-chapters" aria-hidden="true">
          <p className="sg-ch sg-ch--1">
            <span>I</span> Intelligence, Assembled
          </p>
          <p className="sg-ch sg-ch--2">
            <span>II</span> Networks of Agents
          </p>
          <p className="sg-ch sg-ch--3">
            <span>III</span> From Python to Production
          </p>
        </div>

        <div className="sg-final" aria-hidden="true">
          <p className="sg-final__kicker">FROM PYTHON TO PRODUCTION</p>
          <p className="sg-final__body">
            Build intelligent systems, orchestrate autonomous agents, and take your AI
            engineering skills from Python to production.
          </p>
        </div>

        <div className="sg-dock">
          <dl className="sg-stats" aria-label="Program facts">
            {hero.stats.map(([value, label]) => (
              <div className="sg-stat" key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className="sg-cta"
            data-cursor="cta"
            onClick={() => scrollToId("ga-architecture")}
          >
            <span>Explore Program</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default SignalHero;
