import {useEffect, useRef, useState} from "react";
import {useLocation} from "react-router-dom";
import {gsap} from "gsap";
import {addTween, reducedMotionNow} from "../fx/registry";
import {useMagneticHover} from "../fx/hooks";
import {ArrowDownRight, ArrowRight} from "lucide-react";
import {useCinematic} from "../content";
import {isHighlightedProgram, programSlugFromPath} from "../highlightedPrograms";
import "./mobile-program-hero.css";
const PREFIX = /^((?:PG|Post Graduate) Program in)\s+(.+)$/i;

const heroTitle = (hero) => {
  const match = (hero.ariaLabel || "").match(PREFIX);
  if (!match) return {lead: "", lines: hero.title};
  const name = match[2];
  let at = name.search(/ (with|&|and) /i);
  if (at < 0 && name.length > 10) at = name.lastIndexOf(" ");
  return {lead: match[1], lines: at > 0 ? [name.slice(0, at), name.slice(at + 1)] : [name]};
};

export const HeroSection = () => {
  const {hero} = useCinematic();
  const {pathname} = useLocation();
  const slug = programSlugFromPath(pathname);
  const isGenAiRoute = slug === "gen-ai-agentic-ai";
  const [isPhone, setIsPhone] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const isMobileProgramHero = Boolean(slug) && isPhone;
  const activeHeroVideo = isMobileProgramHero
    ? hero.mobileVideo || hero.video
    : isPhone ? hero.mobileVideo : hero.video;
  const [failedVideoSource, setFailedVideoSource] = useState(null);
  const [failedImageSource, setFailedImageSource] = useState(null);
  // The batch text is hero.metaRight, rebuilt from the admin record's
  // `nextBatch` on every load, so the pill always shows the published date.
  const isHighlightedRoute = isHighlightedProgram(slug);
  const showSideImage = !isMobileProgramHero && !isGenAiRoute && !hero.video;
  const title = heroTitle(hero);
  const rootRef = useRef(null);
  const bgRef = useRef(null);
  const videoRef = useRef(null);
  const streakRef = useRef(null);
  const linesRef = useRef([]);
  const subRef = useRef(null);
  const badgesRef = useRef(null);
  const ctaRef = useRef(null);
  const extraLeft = useRef(null);
  const extraRight = useRef(null);
  const statsRef = useRef(null);
  const magneticA = useMagneticHover(0.35);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsPhone(media.matches);
    update();
    if (media.addEventListener) media.addEventListener("change", update);
    else media.addListener?.(update);
    return () => {
      if (media.removeEventListener) media.removeEventListener("change", update);
      else media.removeListener?.(update);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const els = [
      ...linesRef.current,
      subRef.current,
      badgesRef.current,
      ctaRef.current,
      statsRef.current,
      extraLeft.current,
      extraRight.current,
    ].filter(Boolean);

    if (reducedMotionNow()) {
      gsap.set(els, {opacity: 1});
      return undefined;
    }

    const tween = gsap.fromTo(
      els,
      {opacity: 0, y: 14},
      {opacity: 1, y: 0, duration: 0.7, ease: "power1.out", stagger: 0.06},
    );
    addTween(tween);

    return () => tween.kill();
  }, []);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeHeroVideo || reducedMotionNow()) return undefined;
    video.muted = true;
    const playing = video.play();
    if (playing && typeof playing.catch === "function") playing.catch(() => {});
    return undefined;
  }, [activeHeroVideo]);

  const scrollTo = (id) => () => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({behavior: "smooth"});
  };

  return (
    <section className={`ga-hero${hero.video || hero.mobileVideo ? " ga-hero--video" : ""}${hero.mobileVideo ? " ga-hero--mobile-video" : ""}${hero.mobileVideo && !hero.video ? " ga-hero--mobile-video-only" : ""}${isMobileProgramHero ? " ga-hero--mobile-program" : ""}`} id="ga-top" ref={rootRef}>
      <div className="ga-hero-bg" ref={bgRef}>
        {!isMobileProgramHero && (hero.video || hero.mobileVideo) ? (
          <>
            {/* Use a separate portrait clip on phones when provided. Otherwise
                show the configured hero image there instead of cropping the
                desktop video into an unsuitable frame. */}
            {hero.image && <img className="ga-hero-mobile-poster" src={hero.image} alt="" aria-hidden="true" />}
            <video
              ref={videoRef}
              className="ga-hero-video"
              src={activeHeroVideo || undefined}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              tabIndex={-1}
            />
            <span className="ga-hero-scrim" aria-hidden="true" />
          </>
        ) : null}
        <span className="ga-hero-glow ga-hero-glow-a" />
        <span className="ga-hero-glow ga-hero-glow-b" />
        <span className="ga-hero-glow-arch" />
        <span className="ga-hero-columns" aria-hidden="true" />
        <span className="ga-hero-floor" aria-hidden="true" />
      </div>

      {isMobileProgramHero && (
        <figure className="ga-mobile-program-video" aria-label={`${hero.ariaLabel} program preview`}>
          {activeHeroVideo && failedVideoSource !== activeHeroVideo ? (
            <video
              ref={videoRef}
              className="ga-mobile-program-video-media"
              src={activeHeroVideo}
              poster={hero.image || undefined}
              autoPlay={!reducedMotionNow()}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              onError={() => setFailedVideoSource(activeHeroVideo)}
            />
          ) : (
            hero.image && failedImageSource !== hero.image && <img className="ga-mobile-program-video-fallback" src={hero.image} alt="" aria-hidden="true" onError={() => setFailedImageSource(hero.image)} />
          )}
        </figure>
      )}

      <div className="ga-hero-streak" ref={streakRef} aria-hidden="true" />

      {!isMobileProgramHero && (
        <>
          <div className="ga-hero-extra ga-hero-extra-l" ref={extraLeft}>
            <span className="ga-meta">{hero.metaLeft}</span>
            <span className="ga-hero-rule" />
          </div>
          <div className="ga-hero-extra ga-hero-extra-r" ref={extraRight}>
            <span className={`ga-meta${isHighlightedRoute ? " ga-hero-batch-highlight" : ""}`}>
              {hero.metaRight}
            </span>
          </div>
        </>
      )}

      <div className="ga-hero-content">
        <div className="ga-hero-eyebrow">
          <span className="ga-eyebrow-line" />
          <span>{hero.eyebrow}</span>
        </div>

        {isMobileProgramHero ? (
          <h1 className="ga-hero-title ga-mobile-program-title" aria-label={hero.ariaLabel}>
            {title.lead && <span className="ga-mobile-program-prefix">{title.lead}</span>}
            {title.lines.map((line, i) => (
              <span
                key={`line-${i}`}
                className={`ga-hero-line${i === 1 ? " ga-hero-line-italic" : ""}`}
                ref={(el) => {
                  if (el) linesRef.current[i] = el;
                }}
              >
                {line}
              </span>
            ))}
          </h1>
        ) : (
          <>
            {/* Visual only: the h1's aria-label already carries the full name. */}
            {title.lead && (
              <p className="ga-hero-lead" aria-hidden="true">
                {title.lead}
              </p>
            )}

            <h1 className="ga-hero-title" aria-label={hero.ariaLabel}>
              {title.lines.map((line, i) => (
                <span
                  key={`line-${i}`}
                  className={`ga-hero-line${i === 1 ? " ga-hero-line-italic" : ""}`}
                  ref={(el) => {
                    if (el) linesRef.current[i] = el;
                  }}
                >
                  {line}
                </span>
              ))}
            </h1>
          </>
        )}

        <p className="ga-hero-sub" ref={subRef}>
          {hero.sub}
        </p>

        {isMobileProgramHero && hero.metaRight && (
          <p className="ga-mobile-program-batch">{hero.metaRight}</p>
        )}

        {isMobileProgramHero ? (
          <>
            <section className="ga-mobile-program-highlights" aria-labelledby="ga-mobile-program-highlights-title">
              <h2 id="ga-mobile-program-highlights-title">Program Highlights</h2>
              <div className="ga-mobile-program-highlight-grid" ref={statsRef}>
                {(hero.stats || []).map(([value, label]) => (
                  <article className="ga-mobile-program-highlight" key={label}>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            <div className="ga-hero-badges" ref={badgesRef} aria-hidden="true">
              {hero.badges.map((b) => <span key={b}>{b}</span>)}
            </div>

            <div className="ga-hero-stats" ref={statsRef}>
              {hero.stats.map(([value, label]) => (
                <span className="ga-hero-stat" key={label}>
                  <strong>{value}</strong>
                  <em>{label}</em>
                </span>
              ))}
            </div>
          </>
        )}

        <div className="ga-hero-ctas" ref={ctaRef}>
          <button type="button" className="ga-btn ga-btn-solid" data-cursor="cta" ref={magneticA} onClick={scrollTo("ga-architecture")}>
            <span>Explore Program</span>
            {isMobileProgramHero
              ? <ArrowRight size={17} aria-hidden="true" />
              : <ArrowDownRight size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {showSideImage && (
        <img
          className="ga-hero-side-image"
          src={hero.image}
          alt=""
          width="1600"
          height="1200"
          decoding="async"
          aria-hidden="true"
        />
      )}
    </section>
  );
};
