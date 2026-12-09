import {useEffect} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import caseStudies from "../data/caseStudies";
import {caseStudyMeta, composeTitle} from "../config/pageMeta";
import {absoluteUrl, OG_IMAGE} from "../config/siteMeta";
import {applySeo} from "../lib/seoTags";
import {breadcrumbSchema, caseStudySchema, useJsonLd} from "../lib/structuredData";
import "../components/blog-article.css";
import "../components/case-studies.css";

const slugify = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";

const CaseStudyDetailPage = () => {
  const {slug} = useParams();
  const caseStudy = caseStudies.find((item) => item.id === slug) || null;
  const meta = caseStudyMeta(caseStudy);
  const sections = caseStudy?.sections || [];

  useEffect(() => {
    if (!caseStudy || !meta) return;
    applySeo({
      title: composeTitle(meta.title),
      description: meta.description,
      url: absoluteUrl(`/case-studies/${caseStudy.id}`),
      image: caseStudy.image || OG_IMAGE,
      type: "article",
    });
  }, [caseStudy, meta]);

  useJsonLd("ld-case-study", caseStudy && caseStudySchema(caseStudy));
  useJsonLd(
    "ld-case-study-breadcrumb",
    caseStudy && breadcrumbSchema([
      {name: "Home", path: "/"},
      {name: "Case Studies", path: "/case-studies"},
      {name: caseStudy.title, path: `/case-studies/${caseStudy.id}`},
    ]),
  );

  if (!caseStudy) return <Navigate to="/case-studies" replace />;

  const related = caseStudies.filter((item) => item.id !== caseStudy.id && item.category === caseStudy.category).slice(0, 3);
  const practiceLabel = caseStudy.category === "Product Management" ? "PM Practice Case Study" : `${caseStudy.category} Practice Case Study`;
  return (
    <main className="spline-page page-shell blog-article case-study-article">
      <article className="ba-shell">
        <nav className="ba-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">›</span>
          <Link to="/case-studies">Case Studies</Link>
          <span aria-hidden="true">›</span>
          <span className="ba-crumb-current">{caseStudy.company || caseStudy.title.split(" — ")[0]}</span>
        </nav>

        <div className="ba-layout">
          <div className="ba-col">
            <header className="ba-head">
              <span className="ba-tag">{practiceLabel} · {caseStudy.caseType}</span>
              <h1>{caseStudy.title}</h1>
              <div className="ba-meta">
                <span className="ba-author">{caseStudy.author}</span>
                <span className="ba-meta-sep" aria-hidden="true">·</span>
                <span>{caseStudy.readTime}</span>
              </div>
            </header>

            <p className="ba-lead">{caseStudy.lead}</p>

            <section className="case-study-prompt" aria-labelledby="case-study-prompt-title">
              <span>Interview-style practice scenario</span>
              <h2 id="case-study-prompt-title">Case study prompt</h2>
              <p>{caseStudy.scenario}</p>
              {caseStudy.question && <p><strong>{caseStudy.question}</strong></p>}
              <div className="case-study-primary-metric">
                <span>Primary metric</span>
                <strong>{caseStudy.primaryMetric}</strong>
              </div>
            </section>

            <details className="ba-toc-mobile">
              <summary>On this page</summary>
              <nav>
                {sections.map((section) => (
                  <a key={section.heading} href={`#${slugify(section.heading)}`}>{section.heading}</a>
                ))}
                <a href="#case-study-takeaways">Key takeaways</a>
              </nav>
            </details>

            <div className="ba-prose">
              {sections.map((section) => (
                <section key={section.heading} id={slugify(section.heading)}>
                  <h2>{section.heading}</h2>
                  {section.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                  {section.code && <pre className="case-study-code"><code>{section.code}</code></pre>}
                </section>
              ))}
              <aside className="ba-highlights" id="case-study-takeaways">
                <h2>Key takeaways</h2>
                <ul>
                  {caseStudy.highlights.map((item) => (
                    <li key={item}><span className="ba-check" aria-hidden="true">✓</span><span>{item}</span></li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>

          <aside className="ba-toc-rail">
            <div className="ba-sticky">
              <nav className="ba-toc" aria-label="On this page">
                <strong>On this page</strong>
                {sections.map((section) => (
                  <a key={section.heading} href={`#${slugify(section.heading)}`}>{section.heading}</a>
                ))}
                <a href="#case-study-takeaways">Key takeaways</a>
              </nav>
            </div>
          </aside>
        </div>

        <section className="ba-related" aria-labelledby="case-study-related-title">
          <div className="ba-related-head">
            <p className="ba-eyebrow">Keep practising</p>
            <h2 id="case-study-related-title">More {caseStudy.category === "Product Management" ? "PM" : caseStudy.category} case studies</h2>
          </div>
          <div className="ba-related-grid">
            {related.map((item) => (
              <Link className="ba-related-card" key={item.id} to={`/case-studies/${item.id}`}>
                <div className="ba-related-body">
                  <div className="ba-related-meta"><span>{item.caseType}</span><span>{item.readTime}</span></div>
                  <h3>{item.title}</h3>
                  <span>Read case study →</span>
                </div>
              </Link>
            ))}
          </div>
          <Link className="case-study-back" to="/case-studies">Browse all case studies</Link>
        </section>
      </article>
    </main>
  );
};

export default CaseStudyDetailPage;
