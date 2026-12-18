import {stats} from "../data/stats.js";
export const SITE_NAME = "CareerVeda";
const stat = (label) => stats.find(([, l]) => l === label)?.[0];
const LEARNERS = stat("Successful Learners");
const PARTNERS = stat("Recruitment Partners");
export const DEFAULT_DESCRIPTION =
  "CareerVeda offers mentor-led online PG programs in data science, data analytics, generative AI, product management and investment banking, with live classes, industry projects and 100% placement.";

export const toolPrograms = {
  "product-management": "Product Management",
  "business-analytics": "Business Analytics",
  "data-analytics": "Data Analytics",
  "gen-ai-agentic-ai": "Generative AI and Agentic AI",
};

export const pageMeta = {
  "/tools": {
    title: "Tools for Product Management, Analytics and AI",
    description: "Explore CareerVeda’s tool directory by program and discover practical tasks for product managers, analysts and AI developers.",
  },
  ...Object.fromEntries(Object.entries(toolPrograms).map(([id, name]) => [
    "/tools/" + id, {
      title: name + " Tools and Use Cases",
      description: "Browse " + name + " tools by category and see a practical example of how to use each tool in your work.",
    },
  ])),
  "/": {
    title: "India's No. 1 PG Program with 100% Placement & Industry-Recognized Certification | CareerVeda",
    description:
      LEARNERS && PARTNERS
        ? `Mentor-led online courses with certificates for ${LEARNERS} learners in data science, generative AI, analytics and product management, plus ${PARTNERS} hiring partners.`
        : "Mentor-led online courses with certificates in data science, generative AI, analytics and product management, with live projects and 100% placement support.",
  },
  "/programs": {
    title: "PG Programs & Certification Courses Online",
    description:
      "Compare online PG programs in data science with AI, analytics, business analytics, product management, investment banking, cybersecurity and data engineering.",
  },
  "/jobs": {
    title: "Latest Job Openings in Tech, Data & Finance",
    description:
      "Curated openings for data analysts, data scientists, product managers, business analysts, cybersecurity and investment banking roles — updated for India.",
  },
  "/faculty": {
    title: "Faculty & Industry Mentors",
    description:
      "Meet the industry practitioners who teach and mentor every CareerVeda program — professionals from product, analytics, AI, finance and cybersecurity teams.",
  },
  "/blog": {
    title: "Career Guide: Data Science, AI & Upskilling",
    description:
      "Career guides, skill trends, interview preparation and learning roadmaps for data science, generative AI, analytics, product management and investment banking.",
  },
  "/case-studies": {
    title: "Interview Case Studies for Product, AI & Analyst Roles",
    description:
      "Explore worked interview case studies for product managers, business analysts and data analysts, including SQL, requirements, generative AI and agentic AI.",
  },
  "/case-studies/product-management": {
    title: "Product Management Case Studies & Interview Questions",
    description:
      "Practice product management interview questions with cases on root cause analysis, product metrics, product design, product improvement, and strategy.",
  },
  "/case-studies/generative-ai-agentic-ai": {
    title: "Generative AI & Agentic AI Product Interview Case Studies",
    description:
      "Practice product interview questions on Generative AI and Agentic AI, including RAG, AI assistants, research agents, coding agents and workflow automation.",
  },
  "/case-studies/business-analyst": {
    title: "Business Analyst Case Studies with Solutions",
    description:
      "Practise business analyst interview case studies with worked solutions for requirements gathering, process mapping, AI workflows and user acceptance testing.",
  },
  "/case-studies/data-analyst": {
    title: "Data Analyst Case Studies with SQL and Solutions",
    description:
      "Practise data analyst interview case studies with step-by-step solutions for SQL, revenue analysis, customer churn and AI-assisted data validation.",
  },
  "/about": {
    title: "About Us — AI-Powered EdTech Platform",
    description:
      "CareerVeda is an Indian ed-tech platform whose mentor-led career programs connect learners to industry practitioners, live projects and 100% placement.",
  },
  "/contact": {
    title: "Contact Us — Admissions & Course Enquiry",
    description:
      "Talk to the CareerVeda admissions team about course fees, eligibility, batch dates, EMI options and 100% placement for any online PG program.",
  },
  "/alumni": {
    title: "Alumni Stories & Career Transitions",
    description:
      "Read how CareerVeda alumni moved into data, AI, product and finance roles — the programs they took, the projects they built and the transitions they made.",
  },
  "/generative-ai": {
    title: "PG Program in Gen AI and Agentic AI",
    description:
      "A mentor-led PG program in Gen AI and Agentic AI — LLMs, RAG, fine-tuning, autonomous agents, MCP tooling and multi-agent orchestration, capstone-driven.",
  },
  "/programs/gen-ai-agentic-ai": {
    title: "PG Program in Gen AI and Agentic AI",
    description:
      "A mentor-led PG program in Gen AI and Agentic AI — LLMs, RAG, fine-tuning, autonomous agents, MCP tooling and multi-agent orchestration, capstone-driven.",
  },
  "/enroll": {
    title: "Enroll Online — Admissions Open",
    description:
      "Apply to a CareerVeda online PG program. Check eligibility, batch start dates, fees and EMI options, and speak to an admissions counsellor before you enroll.",
  },
  "/hire-from-us": {
    title: "Hire From Us — Recruit CareerVeda Talent",
    description:
      "Tell CareerVeda who you want to hire and which program to recruit from. Share your organization details, positions and your preferred interview mode.",
  },
  /* The four policy descriptions were 42–61 characters — a fragment each, well
     under the ~70 below which Google stops using the tag and writes its own
     snippet from the body instead. Each page carries 1,200–1,500 words across a
     dozen numbered sections, so the rewrite just names the sections that are
     actually there rather than padding the sentence out to length. */
  "/privacy-policy": {
    title: "Privacy Policy",
    description:
      "How CareerVeda collects, uses, shares and secures your personal data — what we hold, your rights and choices, cookies, retention and how to contact us.",
  },
  "/refund-policy": {
    title: "Refund Policy",
    description:
      "CareerVeda's refund policy for online PG programs — eligibility, how to request a refund, processing times, deductions, EMI plans and dispute resolution.",
  },
  "/terms": {
    title: "Terms of Use",
    description:
      "The terms governing your use of CareerVeda's website and programs — enrolment and payment, acceptable use, intellectual property, liability and governing law.",
  },
  "/escalation-policy": {
    title: "Escalation Policy",
    description:
      "How to raise a concern with CareerVeda — the escalation matrix, how to submit an issue, response and resolution timelines, and the external remedies available.",
  },
};
const TITLE_LIMIT = 60;

export function composeTitle(title) {
  if (!title) return SITE_NAME;

  const suffixed = `${title} | ${SITE_NAME}`;
  return suffixed.length <= TITLE_LIMIT ? suffixed : title;
}
export function resolvePageMeta(pathname) {
  return pageMeta[pathname] || null;
}
function clampDescription(value, limit = 160) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;

  const cut = text.slice(0, limit - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, "")}…`;
}
export function programMeta(program) {
  if (!program) return null;
  const skills = (program.skills || []).slice(0, 2).join(" and ");
  const format = [program.duration, program.format, "program"].filter(Boolean).join(" ");

  const description = [
    program.subtitle && `${program.subtitle}.`,
    skills ? `${format} covering ${skills}` : format,
    "— mentor-led classes, projects and 100% placement.",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    title: program.title,
    description: clampDescription(description),
  };
}

export function blogMeta(post) {
  if (!post) return null;
  return {
    title: post.seo?.title || post.title,
    description: clampDescription(
      post.seo?.description || post.excerpt || post.lead || DEFAULT_DESCRIPTION,
    ),
  };
}

export function caseStudyMeta(caseStudy) {
  if (!caseStudy) return null;
  return {
    title: caseStudy.seo?.title || caseStudy.title,
    description: clampDescription(
      caseStudy.seo?.description || caseStudy.excerpt || caseStudy.lead || DEFAULT_DESCRIPTION,
    ),
  };
}

// Per-program enroll landing pages. The generic /enroll page stays the canonical
// application page; these give each program its own indexable URL (the query-param
// form /enroll?program=... canonicalizes to /enroll and is not indexed separately).
export function enrollProgramMeta(program) {
  if (!program) return null;

  const name = program.fullTitle || program.title;
  const fee = program.fee?.amount ? `, ${program.fee.amount} fee` : "";
  const details = [program.duration, program.format].filter(Boolean).join(", ");
  const skills = (program.skills || []).slice(0, 2).join(" and ");

  const description = [
    `Enroll in CareerVeda's ${name}.`,
    details ? `${details}${fee}.` : null,
    skills ? `Covers ${skills}.` : null,
    "Mentor-led live classes, projects and 100% placement support.",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    title: `Enroll in ${name}`,
    description: clampDescription(description),
  };
}
