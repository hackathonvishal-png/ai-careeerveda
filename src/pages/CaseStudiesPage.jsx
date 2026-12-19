import {useMemo, useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {ArrowUpRight, BrainCircuit, BriefcaseBusiness, ChartColumn, ClipboardList, Search} from "lucide-react";
import {PageHero} from "../components/PageShell";
import {StaggerGroup, StaggerItem} from "../components/motionPrimitives";
import Folder from "../components/Folder";
import caseStudies from "../data/caseStudies";
import "../components/case-studies.css";

const COMPANY_CARD_LOGOS = {
  Amazon: {src: "/images/companies/amazon.png", square: false},
  Instagram: {src: "/images/companies/instagram.svg", square: true},
  "Google Maps": {src: "/images/companies/google-maps.svg", square: true},
  Zomato: {src: "/images/companies/zomato.png", square: false},
  Netflix: {src: "/images/companies/netflix.svg", square: true, withName: true},
  YouTube: {src: "/images/companies/youtube.svg", square: true, withName: true},
  Spotify: {src: "/images/companies/spotify.png", square: true, withName: true},
  LinkedIn: {src: "/images/companies/linkedin.svg", square: true, withName: true},
  Swiggy: {src: "/images/companies/swiggy.png", square: false, withName: true},
  WhatsApp: {src: "/images/companies/whatsapp.svg", square: true, withName: true},
};

const CompanyLabel = ({company}) => {
  const logo = COMPANY_CARD_LOGOS[company];
  if (!logo) return company;
  return (
    <>
      <img
        className={`case-library-company-logo${logo.square ? " is-square" : ""}`}
        src={logo.src}
        alt={`${company} logo - product management case study`}
      />
      {logo.withName && <span>{company}</span>}
    </>
  );
};

const PM_PATH = "/case-studies/product-management";
const AI_PATH = "/case-studies/generative-ai-agentic-ai";
const AI_CASE_TYPE = "Generative AI Product Strategy";
const analystTracks = [
  {
    path: "/case-studies/business-analyst",
    name: "Business Analyst",
    Icon: ClipboardList,
    topics: ["Requirements", "Process mapping", "UAT"],
    description: "Practise business analyst interview case studies with worked solutions for requirements gathering, process mapping, AI workflows and user acceptance testing.",
  },
  {
    path: "/case-studies/data-analyst",
    name: "Data Analyst",
    Icon: ChartColumn,
    topics: ["SQL", "Revenue analysis", "Churn dashboards"],
    description: "Practise data analyst interview case studies with worked SQL, revenue analysis, customer churn and AI-assisted validation examples.",
  },
];

const CaseCard = ({item, number, featured = false}) => (
  <article className={`case-library-card${featured ? " is-featured" : ""}`}>
    <Link to={`/case-studies/${item.id}`} aria-label={`Read case study: ${item.title}`}>
      <div className="case-library-card-meta">
        <span>{item.caseType}</span>
        {!featured && <span>Case {String(number).padStart(2, "0")}</span>}
      </div>
      <p className="case-library-company"><CompanyLabel company={item.company} /></p>
      <h3>{item.title.replace(`${item.company} — `, "")}</h3>
      <p className="case-library-excerpt">{item.excerpt}</p>
      {!featured && (
        <div className="case-library-metric">
          <span>Primary metric</span>
          <strong>{item.primaryMetric}</strong>
        </div>
      )}
      <span className="case-library-read">Read case study <span aria-hidden="true">→</span></span>
    </Link>
  </article>
);

const LibraryCard = ({title, description, href, count, label, number, Icon, topics, folderColor = "#4f6df5"}) => {
  const pages = [
    {title: topics[0] || "Case studies", description: "Interview-style practice prompts."},
    {title: topics[1] || "Worked answers", description: "Step-by-step reasoning."},
    {title: topics[2] || "Key takeaways", description: `Explore ${count} case studies.`},
  ];

  return (
    <article className="case-library-card case-library-track-card">
      <div className="case-library-track-visual">
        <Folder
          mode="book"
          variant="glass"
          layout="spread"
          theme="light"
          color={folderColor}
          label={number ? `Track ${number}` : "Cases"}
          items={pages}
          size={0.9}
          peek
          intro
          openOn="hover"
          draggable={false}
          zoomOnClick={false}
          closeOnOutsideClick={false}
        />
      </div>
      <Link to={href} aria-label={`${title}: explore ${count} case studies`} className="case-library-track-link">
        <div className="case-library-track-topline">
          <span className="case-library-track-icon"><Icon size={24} strokeWidth={1.8} aria-hidden="true" /></span>
          {number && <span className="case-library-track-number">{number}</span>}
        </div>
        <span className="case-library-eyebrow">{label}</span>
        <h2>{title}</h2>
        <p className="case-library-excerpt">{description}</p>
        <ul className="case-library-track-topics" aria-label={`${label} topics`}>
          {topics.map((topic) => <li key={topic}>{topic}</li>)}
        </ul>
        <span className="case-library-track-action">
          <span>Explore {count} case studies</span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
};

const FILTERS = [
  {label: "All", value: "All cases"},
  {label: "RCA", value: "Root Cause Analysis"},
  {label: "Metrics", value: "Product Metrics"},
  {label: "Guesstimates", value: "Guesstimates", comingSoon: true},
  {label: "Product Improvement", value: "Product Improvement"},
  {label: "Product Design", value: "Product Design"},
  {label: "Product Strategy", value: "Product Strategy"},
];

const CaseStudiesPage = () => {
  const {pathname} = useLocation();
  const [activeCategory, setActiveCategory] = useState("All cases");
  const [query, setQuery] = useState("");
  const path = pathname.replace(/\/$/, "");
  const analystTrack = analystTracks.find((item) => item.path === path);
  const track = analystTrack?.path || (path === AI_PATH ? "ai" : path === PM_PATH ? "pm" : "hub");
  const isAiTrack = track === "ai";
  const isPmTrack = track === "pm";
  const trackName = analystTrack?.name || (isAiTrack ? "Generative AI & Agentic AI" : "Product Management");
  const trackCases = useMemo(
    () => caseStudies.filter((item) => analystTrack
      ? item.category === analystTrack.name
      : item.category === "Product Management" && (item.caseType === AI_CASE_TYPE) === isAiTrack),
    [analystTrack, isAiTrack],
  );
  const featuredCases = trackCases.slice(0, isPmTrack ? 6 : 3);
  const visibleCases = useMemo(() => {
    const term = query.trim().toLowerCase();
    return trackCases.filter((item) => {
      const matchesCategory = !isPmTrack || activeCategory === "All cases" || item.caseType === activeCategory;
      const searchable = [item.company, item.title, item.excerpt, item.primaryMetric, item.caseType, ...(item.tags || [])]
        .join(" ")
        .toLowerCase();
      return matchesCategory && (!term || searchable.includes(term));
    });
  }, [activeCategory, isPmTrack, query, trackCases]);

  if (track === "hub") {
    return (
      <main className="spline-page page-shell case-library">
        <div className="case-library-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span><span>Case Studies</span>
        </div>
        <PageHero
          eyebrow="CareerVeda Case Study Library"
          title={<>Interview case studies for <span className="accent">product, AI and analyst roles</span></>}
          lead="Practise product management, Generative AI, Agentic AI, business analyst and data analyst interview questions with original scenarios and worked solutions."
        />
        <section className="case-library-section page-section" aria-labelledby="case-library-tracks-title">
          <div className="ps-inner">
            <div className="case-library-section-heading">
              <div>
                <span className="case-library-eyebrow">Choose your practice track</span>
                <h2 id="case-library-tracks-title">Where would you like to start?</h2>
                <p>Select a library to browse relevant interview practice cases.</p>
              </div>
            </div>
            <div className="case-library-grid case-library-track-grid">
              <LibraryCard
                label="PM Interview Practice"
                title="Product Management Interview Cases"
                description="Work through product manager interview questions covering problem diagnosis, prioritisation, user needs, and product strategy."
                href={PM_PATH}
                count={trackCases.length}
                number="01"
                Icon={BriefcaseBusiness}
                folderColor="#3b6fd6"
                topics={["Root cause analysis", "Product metrics", "Design & strategy"]}
              />
              <LibraryCard
                label="Generative AI & Agentic AI"
                title="Generative AI & Agentic AI Product Cases"
                description="Practice product interview scenarios about RAG, AI assistants, agent workflows, evaluation, and responsible automation."
                href={AI_PATH}
                count={caseStudies.filter((item) => item.caseType === AI_CASE_TYPE).length}
                number="02"
                Icon={BrainCircuit}
                folderColor="#6d5dfc"
                topics={["RAG & knowledge assistants", "AI agents", "Trust & evaluation"]}
              />
              {analystTracks.map(({path, name, description, Icon, topics}, index) => (
                <LibraryCard
                  key={path}
                  title={`${name} Case Studies`}
                  label="AI-Assisted Interview Practice"
                  description={description}
                  href={path}
                  count={caseStudies.filter((item) => item.category === name).length}
                  number={String(index + 3).padStart(2, "0")}
                  Icon={Icon}
                  folderColor={index === 0 ? "#2f8f83" : "#d97745"}
                  topics={topics}
                />
              ))}
            </div>
            <p className="case-library-disclaimer">The library contains original interview-practice exercises with hypothetical scenarios.</p>
          </div>
        </section>
      </main>
    );
  }

  const title = `${trackName} Case Studies`;
  const description = analystTrack?.description || (isAiTrack
    ? "Practice product interview questions about Generative AI and Agentic AI, including RAG, AI assistants, research agents, coding agents, and workflow automation. This case-study library is separate from CareerVeda’s courses."
    : "Practice product management interview questions with case studies covering root cause analysis, product metrics, product design, product improvement, and product strategy.");

  return (
    <main className="spline-page page-shell case-library">
      <div className="case-library-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span>
        <Link to="/case-studies">Case Studies</Link><span aria-hidden="true">/</span>
        <span>{trackName}</span>
      </div>
      <PageHero
        eyebrow={isPmTrack ? "PM Interview Practice Library" : "Interview Practice Library"}
        title={<>{trackName} <span className="accent">Case Studies</span></>}
        lead={description}
      >
        <a className="page-btn page-btn--primary" href="#all-case-studies">Explore case studies</a>
      </PageHero>

      <section className="case-library-intro page-section" aria-labelledby="case-library-intro-title">
        <div className="ps-inner case-library-intro-inner">
          <div>
            <span className="case-library-eyebrow">Practice, not predictions</span>
            <h2 id="case-library-intro-title">{title}</h2>
            <p>{analystTrack ? "Each case includes an interview question, a step-by-step answer and key takeaways." : isAiTrack
              ? "Work through AI product strategy questions: what problem needs AI, how much autonomy is appropriate, how to evaluate quality, and how to protect users."
              : "Build interview confidence with structured practice across root cause analysis, product metrics, product improvement, product design, and product strategy. Guesstimate cases are coming soon."}</p>
            <p className="case-library-disclaimer">These are original educational practice scenarios, not actual deployments or verified interview questions from the named companies.</p>
          </div>
          {isPmTrack && (
            <div className="case-library-topic-list" aria-label="Case study categories">
              {FILTERS.filter((filter) => filter.value !== "All cases").map((filter) => (
                <span className={filter.comingSoon ? "is-coming-soon" : ""} key={filter.value}>
                  {filter.label}{filter.comingSoon ? " · Soon" : ""}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {!analystTrack && <section className="case-library-section page-section" id="featured-case-studies">
        <div className="ps-inner">
          <div className="case-library-section-heading">
            <div><span className="case-library-eyebrow">Start with these</span><h2>Featured {isAiTrack ? "AI Product" : "Product Management"} Case Studies</h2></div>
            <a href="#all-case-studies">View all cases <span aria-hidden="true">↓</span></a>
          </div>
          <div className="case-library-grid case-library-featured-grid">
            {featuredCases.map((item) => <CaseCard featured item={item} key={item.id} />)}
          </div>
        </div>
      </section>}

      <section className="case-library-section page-section" id="all-case-studies">
        <div className="ps-inner">
          <div className="case-library-section-heading case-library-all-heading">
            <div><h2>All {trackName} Case Studies</h2></div>
            <label className="case-library-search">
              <Search size={18} aria-hidden="true" />
              <span className="visually-hidden">Search case studies</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search case studies" />
            </label>
          </div>

          {isPmTrack && (
            <div className="case-library-filters" aria-label="Filter case studies by skill">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={`case-library-filter${activeCategory === filter.value ? " is-active" : ""}${filter.comingSoon ? " is-coming-soon" : ""}`}
                  aria-pressed={activeCategory === filter.value}
                  disabled={filter.comingSoon}
                  title={filter.comingSoon ? "Guesstimate case studies are coming soon" : undefined}
                  onClick={() => !filter.comingSoon && setActiveCategory(filter.value)}
                >
                  {filter.label}{filter.comingSoon && <small> Soon</small>}
                </button>
              ))}
            </div>
          )}

          {visibleCases.length ? (
            <StaggerGroup key={`${track}-${activeCategory}-${query}`} className="case-library-grid" amount="some" stagger={0.05}>
              {visibleCases.map((item) => <StaggerItem as="div" interactive key={item.id}><CaseCard item={item} number={trackCases.indexOf(item) + 1} /></StaggerItem>)}
            </StaggerGroup>
          ) : (
            <p className="case-library-empty" role="status">No case studies match that search. Try another keyword or category.</p>
          )}
        </div>
      </section>
      <div className="ps-inner case-library-switcher">
        {analystTrack
          ? <Link to="/case-studies">Browse all case study libraries →</Link>
          : <Link to={isAiTrack ? PM_PATH : AI_PATH}>Explore {isAiTrack ? "Product Management" : "Generative AI & Agentic AI"} case studies →</Link>}
      </div>
    </main>
  );
};

export default CaseStudiesPage;
