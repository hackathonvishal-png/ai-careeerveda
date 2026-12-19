import {pmFaqs, pmGuides} from "../../data/pmCourse";
import {faqSchema, useJsonLd} from "../../lib/structuredData";

export function PmProjectsIntro() {
  return (
    <section className="pm-course-info" aria-labelledby="pm-projects-title">
      <h2 id="pm-projects-title">Product Management Projects and Case Studies</h2>
      <p>Start with a customer problem. Write a product requirements document, test a prototype and build a dashboard to measure adoption. In the AI project, define a feature, write prompts and decide when a person should review the output.</p>
      <a href="/case-studies/product-management">Practice with product management case studies →</a>
    </section>
  );
}

export function PmCourseDetails() {
  useJsonLd("ld-pm-faq", faqSchema(pmFaqs));
  return (
    <div className="pm-course-info">
      <h2>Product Management Placement Assistance</h2>
      <p>Turn your capstone into a portfolio story. In mock interviews, practice explaining the problem, which features you left out and how you would measure success. Get help presenting that work on your résumé and LinkedIn profile.</p>
      <h2 id="pm-faq">Frequently Asked Questions</h2>
      {pmFaqs.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
      <h2>Product management career guides</h2>
      <ul>{pmGuides.map(([slug, title]) => (
        <li key={slug}><a href={`/blog/${slug}`}>{title}</a></li>
      ))}</ul>
    </div>
  );
}
