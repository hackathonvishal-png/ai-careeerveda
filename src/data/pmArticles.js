import {pmGuides} from "./pmCourse.js";
import {absoluteUrl} from "../config/siteMeta.js";

const section = (heading, ...body) => ({heading, body});

const toolGroup = (heading, start, tools) => ({
  heading,
  start,
  body: tools.map(([name, , example]) => name + " — " + example),
  links: tools.map(([name, id, , program = "product-management"]) => ({
    name, href: "/tools/" + program + "#" + id,
  })),
});

const articles = {
  "product-management-tools-2027": {
    cover: "m6-roadmap",
    excerpt: "Compare 20 product management tools for 2027, including ChatGPT, Figma AI, Jira and Mixpanel. Learn which tools to use for research, roadmaps and analytics.",
    lead: "Which product management tools should you learn first? Imagine shoppers are leaving your checkout after entering a delivery address. Follow one investigation from the first customer interview to the launch dashboard. These 20 picks are grouped by task, so you can choose one tool at a time.",
    sections: [
      toolGroup("Customer research and user interview tools", 1, [
        ["Otter.ai", "otter-ai", "With permission, transcribe a checkout test. Mark the moment a shopper says, “I can’t change the postcode.”"],
        ["Fireflies.ai", "fireflies-ai", "Summarise recorded interviews and check each complaint against the original conversation before sharing it."],
        ["Dovetail AI", "dovetail-ai", "Tag interview clips by problem. Separate shoppers who cannot edit an address from those surprised by delivery fees."],
        ["Miro AI", "miro-ai", "Cluster observations on a shared board. Keep a customer quote beside each theme so teammates can review the evidence."],
      ]),
      toolGroup("AI tools for product managers and product documentation", 5, [
        ["ChatGPT", "chatgpt", "Give it anonymised notes and ask for three possible reasons shoppers leave. Request a test for each explanation."],
        ["Claude", "claude", "Ask which interview excerpts contradict your leading theory. Check the excerpts before deciding what to build."],
        ["Notion AI", "notion-ai", "Draft a product requirements document (PRD) covering the address problem, proposed change and success metric."],
        ["Confluence", "confluence", "Record why the team chose inline address editing, who owns the decision and when to review it.", "business-analytics"],
      ]),
      toolGroup("Wireframing and rapid prototyping tools", 9, [
        ["Figma AI", "figma-ai", "Sketch an editable address card. Show the saved address, editing state and validation error side by side."],
        ["Uizard", "uizard", "Create two mobile wireframes with different edit button positions. Watch where testers tap first."],
        ["Lovable", "lovable", "Build a working checkout prototype with sample data. Ask testers to change their delivery address without giving them hints."],
        ["Bolt.new", "bolt-new", "Prototype a postcode change that updates delivery charges. Check whether testers notice the new total before paying."],
      ]),
      toolGroup("Product roadmap and sprint planning tools", 13, [
        ["Productboard AI", "productboard-ai", "Group related support requests and connect them to the address editing feature on your roadmap."],
        ["Jira Product Discovery", "jira-product-discovery", "Compare address editing with an earlier delivery fee estimate. Score each idea on reach, evidence and effort."],
        ["Jira", "jira", "Write a user story for the sprint. Add an acceptance test that changing the postcode preserves every item in the cart.", "business-analytics"],
        ["ClickUp Brain", "clickup-brain", "Turn the brief into tasks for design, engineering and testing. Confirm owners and dependencies with the team."],
      ]),
      toolGroup("Product analytics tools for conversion funnels", 17, [
        ["Mixpanel", "mixpanel", "Build a funnel from checkout started to address saved to order completed. Find the step with the largest drop."],
        ["Amplitude", "amplitude", "Compare completion rates for new and returning shoppers. A saved address may hide a problem that first-time buyers face."],
        ["PostHog", "posthog", "Review privacy-masked session replays from shoppers who left at the address step. Look for repeated taps or validation errors."],
        ["Tableau", "tableau", "Chart completed orders and support requests per 100 checkouts before and after launch. More address edits alone could mean the form got harder to use.", "data-analytics"],
      ]),
      section("Which product management tools should beginners learn first?",
        "Start with Figma for a prototype, Jira for a user story and Mixpanel for a funnel. For a portfolio project, show the original checkout, your proposed fix and the events you would track. Label any simulated results clearly."),
      section("Should I use Jira or Jira Product Discovery for roadmap planning?",
        "Use Jira Product Discovery when you’re still weighing ideas against customer evidence. Once the team commits to a change, use Jira to track the work, acceptance tests and release blockers."),
    ],
  },
  "how-to-become-a-product-manager-in-india": {
    cover: "m12-leadership",
    excerpt: "Build a first portfolio, choose an entry route and prepare for product interviews in India using evidence from work you already do.",
    lead: "Start with a decision you helped make. A campus organiser who changed event registration after watching people struggle has a product story. The useful part is how the organiser spotted the problem, chose a change and measured the result.",
    sections: [
      section("Choose a role that fits your experience",
        "Read ten current job descriptions for the locations or remote arrangements you can accept. Record the decisions each role owns, the experience required and the evidence requested. Look beyond the title. One associate product manager job may focus on discovery while another centres on delivery.",
        "Fresh graduates can look for internships and associate roles. Analysts can use a decision they influenced with data. Engineers can describe a release where they traded off scope against reliability. Support specialists can trace a recurring complaint to a change in the product."),
      section("Create a case study you can defend",
        "Pick one flow in an app you know, such as rescheduling a train journey. Watch three volunteers try the task using a mock booking. Ask what they expect before each step. Write down where they stop and what they say.",
        "Draw two possible changes. Test the cheaper one in a prototype and record how many volunteers complete the task unaided. Label this as a small usability exercise. Avoid claiming a revenue lift from a prototype."),
      section("Turn the work into an application",
        "Put the decision, evidence and result on the first page of your portfolio. Link the interview notes and prototype below it. Tailor the opening paragraph to the employer’s product and identify one question you would investigate in your first week.",
        "Practise explaining what you would do differently if the team had half the time. A specific answer about cutting scope is more useful than a list of frameworks."),
    ],
  },
  "product-manager-salary-india": {
    cover: "analytics",
    excerpt: "Compare product manager salaries in India by role scope, fixed pay, variable compensation and equity using a worked offer example.",
    lead: "Indeed India reported average annual base pay of about ₹14.4 lakh for product managers on 4 December 2026, based on 128 reported salaries. That sample spans different roles and experience levels. It doesn’t predict a fresher’s offer or a CareerVeda graduate’s salary.",
    source: {label: "Indeed India product manager salary data", href: "https://in.indeed.com/career/product-manager/salaries"},
    sections: [
      section("Compare the same job",
        "A PM who owns a single checkout step and a PM responsible for an entire marketplace may share a title. Compare decision authority, team size, product maturity and seniority. Then narrow your comparisons to a city or remote hiring market and a recent time period."),
      section("Separate base pay from the headline package",
        "Imagine two offers. A lists ₹15 lakh in annual fixed cash and a ₹2 lakh target bonus. B lists ₹16 lakh fixed and a ₹50,000 target bonus. At full target A pays ₹17 lakh and B pays ₹16.5 lakh. If neither bonus pays out, B pays ₹1 lakh more.",
        "Ask for a written breakdown of fixed cash, variable pay, employer contributions and one-time payments. For equity, ask when shares vest and whether there is a practical way to sell them. Keep uncertain proceeds separate from recurring pay."),
      section("Ask for the range before negotiating",
        "Try asking, “What is the fixed-pay range for this level, and what would place a candidate near the upper end?” Bring an example of a measurable outcome you owned and explain the part you personally delivered. A national average alone is a weak basis for choosing a number."),
    ],
  },
  "ai-vs-traditional-product-manager": {
    cover: "m10-ai",
    excerpt: "Compare a rules-based returns feature with an AI assistant and see how the product requirements, testing and launch decisions change.",
    lead: "Both product managers have the same goal. Help customers understand whether an order can be returned. The difference is how much of the answer the team can specify in advance and what happens when the system is uncertain.",
    sections: [
      section("Decide which part needs AI",
        "An order date, category and written return policy can determine eligibility through explicit rules. A customer’s message may be vague. An AI assistant could interpret “the size isn’t right” and guide the customer to the exchange flow.",
        "Keep eligibility in the rules service. Let the assistant explain the result. This gives the team a clear way to check the response and prevents the model from inventing a refund policy."),
      section("Write two kinds of acceptance tests",
        "For the rules service, test orders just inside and outside the return window. For the assistant, assemble examples with spelling mistakes, multiple items, mixed languages and missing order details. Specify the expected action and what the assistant must never promise.",
        "Have reviewers independently mark a sample of answers. Where they disagree, clarify the policy or the scoring guide before changing the model."),
      section("Choose a launch threshold",
        "Both teams should measure successful returns and repeat contacts. The AI PM also tracks incorrect promises, response time, cost per resolved request and escalation quality. Review failures by language and issue type so a strong overall average cannot hide problems for one group.",
        "A useful portfolio exercise is to write the fallback message for a missing order. Explain when the assistant should ask a question, show the policy or connect the customer to a person."),
    ],
  },
  "product-management-roadmap-beginners": {
    cover: "m1-foundation",
    excerpt: "Follow a four-week practice plan for beginners. Finish with a research brief, a roadmap, a tested prototype and a measurement plan.",
    lead: "Use one problem for four weeks. Imagine students booking a study room and then forgetting to release it when their plans change. Your goal is to make unused rooms available sooner. This is a self-study exercise you can run alongside work or college.",
    sections: [
      section("Week 1. Document the current behaviour",
        "Interview students who book rooms and students who struggle to find one. Ask each person to describe their last attempt. Draw the steps and mark where a booking becomes stale. Finish with one sentence identifying the user, the obstacle and the consequence."),
      section("Week 2. Compare solutions",
        "Compare a reminder, a one-tap cancellation link and automatic release after a missed check-in. Estimate reach, expected impact, confidence and effort for each option. Note which estimates come from interviews and which are guesses.",
        "Write a short product requirements document for one option. Include a non-goal, such as changing the booking quota, to keep your first release small."),
      section("Week 3. Test the interaction",
        "Make a clickable prototype. Ask someone to cancel tomorrow’s reservation while keeping today’s booking. Watch for mistakes and revise the confirmation screen. Save both versions and explain the change."),
      section("Week 4. Define success",
        "Track the share of cancelled slots another student books before the original start time. Monitor accidental cancellations as a safeguard. If you cannot run a live test, show a sample dashboard clearly labelled as simulated data.",
        "Publish a one-page case study. End with the weakest assumption and the next observation that would change your mind."),
    ],
  },
  "product-management-interview-questions": {
    cover: "m4-userresearch",
    excerpt: "Practise five product interview questions with worked examples covering diagnosis, prioritisation, metrics, AI quality and team decisions.",
    lead: "Give yourself two minutes to clarify the problem before proposing a feature. For each prompt, record your answer, then check whether a listener could identify the decision you made and the evidence behind it.",
    sections: [
      section("1. Why did checkout completion fall?",
        "Clarify the baseline first. A fall from 60% to 54% is six percentage points, or a 10% relative decline. Check tracking changes and compare the same weekdays. Segment by platform, payment method and app version before recommending a fix."),
      section("2. How would you improve a food delivery app?",
        "Choose a user and a moment. For someone ordering lunch between meetings, a reliable delivery window may matter more than extra choice. Test whether showing a narrower arrival estimate reduces cancellations without reducing completed orders."),
      section("3. Which feature should ship first?",
        "Compare the number of people affected, severity, effort and confidence. If a rare bug causes duplicate payments, explain why the harm may outweigh a popular cosmetic change. State what you would postpone."),
      section("4. How would you evaluate an AI support assistant?",
        "Sample real issue categories using anonymised examples. Score whether the reply is correct, follows policy and escalates when appropriate. A shorter conversation is a poor result if the user has to open another ticket tomorrow."),
      section("5. Tell me about a disagreement with engineering",
        "Use an example where the technical constraint changed your plan. Explain the original proposal, the engineer’s concern, the smaller experiment you agreed on and the outcome. Give credit for the parts your teammates owned."),
    ],
  },
  "product-management-course-fees-placement": {
    cover: "m13-capstone",
    excerpt: "Compare product management course fees, project feedback and placement assistance with a checklist for your admissions conversation.",
    lead: "The best product management course in India for a working analyst may be a poor fit for a fresh graduate. Compare the cost of completing each course, the work you’ll produce and the support you’ll receive when applying for a role.",
    sections: [
      section("Get a complete fee quote",
        "Ask for the fee for your chosen batch in writing. Check whether it includes GST, assessment charges, certification and any required software. Ask which tools have free alternatives and which require your own subscription.",
        "For an instalment plan, add the deposit, all remaining payments and any processing charges. For example, a ₹10,000 deposit followed by ten ₹9,000 payments and a ₹2,000 charge totals ₹1,02,000. This is an illustrative calculation. Request a current quote from CareerVeda before enrolling."),
      section("Compare the feedback you will receive",
        "Ask to see an anonymised project brief and an example of reviewer feedback. Who reads your product requirements document? Can you revise it after the review? A sample with comments tells you more about the teaching process than a count of assignments."),
      section("Define placement support before you enrol",
        "CareerVeda’s PM curriculum includes case interviews, mock interviews, portfolio work and résumé and LinkedIn preparation. Ask when each service starts, how to access it and how long it continues.",
        "If a provider quotes a placement rate, request the cohort dates, number of eligible learners, roles counted and reporting window. Ask for any eligibility conditions in writing. Keep interview preparation and an employment offer separate when comparing programs."),
    ],
  },
};

export default pmGuides.map(([id, title]) => {
  const {cover, ...article} = articles[id];
  return {
    id, title, ...article,
    image: absoluteUrl(`/images/pm/${cover}.jpg`),
    category: "Product Management",
    tag: "Career Guide",
    author: "CareerVeda Team",
    date: "December 2026",
    readTime: article.sections.some(group => group.links) ? "3 min read" : "2 min read",
    cta: {label: "Explore the AI Product Management Course", url: "/programs/product-management"},
  };
});
