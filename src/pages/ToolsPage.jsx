import {Link} from "react-router-dom";
import ParticleRays from "../components/ParticleRays";
import {toolPrograms} from "../config/pageMeta";
import {absoluteUrl} from "../config/siteMeta";
import {directoryFor} from "../data/toolDirectory";
import {useJsonLd} from "../lib/structuredData";
import "./tools.css";

export default function ToolsPage({program}) {
  const title = program ? toolPrograms[program] + " tools" : "Tool directory";
  const groups = program ? directoryFor(program) : Object.entries(toolPrograms).map(([id, name]) => ({
    label: name, tools: directoryFor(id).flatMap(group => group.tools.map(tool => ({...tool, program: id}))),
  }));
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
          <h1>{title}</h1>
          <p>Choose a program or select a tool to see how you can use it.</p>
        </div>
      )}
      {groups.map(({label, tools}) => (
        <section key={label}>
          <h2>{program ? label : <Link to={"/tools/" + tools[0].program}>{label} →</Link>}</h2>
          <ul>{tools.map(tool => (
            <li key={tool.id} id={program ? tool.id : undefined}>
              <a href={href(tool)}>
                <img src={tool.logo} alt="" width="28" height="28" loading="lazy" />
                {tool.name}
              </a>
              {program && <p>{tool.use}</p>}
            </li>
          ))}</ul>
        </section>
      ))}
    </article>
  );
}
