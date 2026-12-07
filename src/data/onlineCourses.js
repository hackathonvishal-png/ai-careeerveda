// Certificate-bearing courses featured on the home page.
//
// This is deliberately a small editorial selection, not the catalogue. Each
// `id` must stay in step with src/data/programCatalog.js because it is the
// route the card links to and the URL the ItemList schema names. The copy is
// the same promise the program page makes; the certificate line is the one
// fact this section exists to state plainly, both for readers and for search.
export const onlineCourses = [
  {
    id: "gen-ai-agentic-ai",
    title: "PG Program in Gen AI and Agentic AI",
    subtitle: "Become a Gen AI & Agentic AI Engineer",
    duration: "6 Months",
    format: "Live Online",
    certificate: "Program certificate on completion",
    description:
      "Build LLM, RAG and autonomous-agent systems in live, mentor-led classes, and graduate with a production portfolio employers can inspect.",
  },
  {
    id: "product-management",
    title: "PG Program in Product Management",
    subtitle: "Become a High-Impact Product Manager",
    duration: "6 Months",
    format: "Live Online",
    certificate: "Program certificate on completion",
    description:
      "Learn product strategy, customer discovery, analytics and go-to-market execution through real case studies, live sessions and a capstone project.",
  },
  {
    id: "data-analytics",
    title: "PG Program in Data Analytics with Generative AI",
    subtitle: "Become a Data Analyst with AI Workflows",
    duration: "6 Months",
    format: "Live Online",
    certificate: "Program certificate on completion",
    description:
      "Turn raw data into decisions with Excel, SQL, Python, Power BI and Generative AI workflows, taught live online with hands-on industry projects.",
  },
  {
    id: "data-science-ai",
    title: "PG Program in Data Science with Generative AI",
    subtitle: "Build AI, ML and Agentic AI Skills",
    duration: "12 Months",
    format: "Live Online",
    certificate: "Program certificate on completion",
    description:
      "Go deeper into machine learning, deep learning and Generative AI through a 12-month, project-led curriculum and a portfolio capstone.",
  },
];
