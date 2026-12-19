import {useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import ParticleRays from "../components/ParticleRays";
import TechText from "../components/TechText";
import ToolTunnel from "../components/ToolTunnel";
import {toolPrograms} from "../config/pageMeta";
import {absoluteUrl} from "../config/siteMeta";
import {directoryFor} from "../data/toolDirectory";
import {useJsonLd} from "../lib/structuredData";
import "./tools.css";

const exercises = {
  "product-management": "Apply this task to a shopping app with high cart abandonment. Show how your result informs one product decision.",
  "business-analytics": "Use a delayed order as your case. Show how your result helps the operations team decide what to change.",
  "data-analytics": "Use a sample of monthly orders. Compare your result with a manual check on five orders.",
  "gen-ai-agentic-ai": "Use a fictional support request. Review the output and flag one step that needs human approval.",
};
const directory = Object.entries(toolPrograms).map(([program, label]) => ({
  label, program,
  tools: directoryFor(program).flatMap(group => group.tools.map(tool => ({
    ...tool, program, category: label, icon: tool.logo,
    summary: tool.use,
    example: exercises[program],
    url: `/tools/${program}#${tool.id}`,
  }))),
}));
const courses = [
  {name: "Product Management", ids: ["product-management"], logos: ["ChatGPT", "Figma AI", "Notion AI"], tone: "#2157d9", description: "Research users, prototype ideas and track product performance."},
  {name: "Analytics", ids: ["business-analytics", "data-analytics"], logos: ["Excel", "Power BI", "Python"], tone: "#007b79", description: "Explore Business Analytics and Data Analytics, from spreadsheets to dashboards."},
  {name: "Generative AI and Agentic AI", ids: ["gen-ai-agentic-ai"], logos: ["Claude", "Gemini", "n8n"], tone: "#693cbe", description: "Work with language models, automate workflows and build AI agents."},
].map(course => ({
  ...course,
  tools: directory.filter(group => course.ids.includes(group.program)).flatMap(group => group.tools),
}));

export default function ToolsPage({program}) {
  const [active, setActive] = useState(null);
  const picker = useRef(null);
  function chooseCourse() {
    picker.current.showModal();
    picker.current.scrollTop = 0;
  }
  useEffect(() => {
    if (program) return;
    const dialog = picker.current;
    dialog.showModal();
    return () => dialog.close();
  }, [program]);
  const title = program ? toolPrograms[program] + " tools" : "Tool directory";
  const groups = program ? directoryFor(program) : directory;
  const href = tool => "/tools/" + (program || tool.program) + "#" + tool.id;
  useJsonLd("ld-tools", {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    itemListElement: groups.flatMap(group => group.tools).map((tool, index) => ({
      "@type": "ListItem", position: index + 1, name: tool.name, url: absoluteUrl(href(tool)),
    })),
  });
  return (
    <article className={program ? "cv-directory" : "cv-directory cv-directory-index"}>
      {!program && (
        <ParticleRays lightMode color="#1677ff" particleColor="#2563eb" originX={0.78} spread={1.6} />
      )}
      {program ? (
        <>
          <Link to="/tools">← All tools</Link>
          <h1>{title}</h1>
          <Link to={"/programs/" + program}>Explore the {toolPrograms[program]} program →</Link>
        </>
      ) : (
        <div className="cv-directory-hero">
          <h1>
            <span className="cv-directory-title">{title}</span>
            <span aria-hidden="true" className="cv-directory-effect">
              <TechText text={title} fontSize={58} fontWeight={700} accentColor="#2563eb" strokeWidth={1} />
            </span>
          </h1>
          <p>Choose a course to explore its tools in the interactive tunnel.</p>
        </div>
      )}
      {!program && <>
        <button className="cv-choose-course" type="button" aria-haspopup="dialog" onClick={chooseCourse}>
          {active ? "Change course" : "Choose a course"}
        </button>
        <dialog className="cv-course-picker" ref={picker} aria-labelledby="cv-picker-title"
          onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="cv-picker-body">
        <button type="button" className="cv-picker-close" aria-label="Close course picker" onClick={() => picker.current.close()}>×</button>
        <h2 id="cv-picker-title">Choose your course</h2>
        <div className="cv-course-cards">
          {courses.map(course => (
            <button key={course.name} type="button" style={{"--tone": course.tone}}
              aria-current={active === course || undefined}
              onClick={() => {
                picker.current.close();
                if (active) {
                  document.querySelector(".cv-tunnel")?.scrollIntoView({block: "start", behavior: "instant"});
                }
                setActive(course);
              }}>
              <span className="cv-course-art" aria-hidden="true">
                {course.logos.map(name => <img key={name} src={course.tools.find(tool => tool.name === name).logo} alt="" />)}
              </span>
              <strong>{course.name}</strong>
              <span>{course.description}</span>
              <b>Explore {course.tools.length} tools <span aria-hidden="true">→</span></b>
            </button>
          ))}
        </div>
        </div>
        </dialog>
        {active && <ToolTunnel key={active.name} tools={active.tools} onClose={chooseCourse} />}
      </>}
      {program ? (
        <ToolGroups groups={groups} program={program} />
      ) : (
        <details className="cv-tool-list">
          <summary>Browse tools by program</summary>
          <ToolGroups groups={groups} />
        </details>
      )}
      {!program && (
        <nav id="directory-programs" aria-label="Explore programs" tabIndex={-1}>
          <h2>Explore programs</h2>
          <ul>{directory.map(group => (
            <li key={group.program}><Link to={"/programs/" + group.program}>{group.label} →</Link></li>
          ))}</ul>
        </nav>
      )}
    </article>
  );
}

function ToolGroups({groups, program}) {
  return groups.map(({label, tools, program: slug}) => (
    <section key={label}>
      <h2>{program ? label : <Link to={"/tools/" + slug}>{label} →</Link>}</h2>
      <ul>{tools.map(tool => (
        <li key={tool.id} id={program ? tool.id : undefined}>
          <a href={program ? `/tools/${program}#${tool.id}` : tool.url}>
            <img src={tool.logo} alt="" width="28" height="28" loading="lazy" />
            {tool.name}
          </a>
          {program && <p>{tool.use}</p>}
        </li>
      ))}</ul>
    </section>
  ));
}
