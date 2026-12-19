import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

import {loadCinematicProgramPage, loadGenAiProgramPage, loaderForPath} from "../src/lib/routeChunks.js";
import {collectPrerenderRoutes} from "./routes.mjs";
import {toolPrograms} from "../src/config/pageMeta.js";
import {directoryFor} from "../src/data/toolDirectory.js";
import {faqs} from "../src/data/faqs.js";
import {pmGuides} from "../src/data/pmCourse.js";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(dist, ".vite/manifest.json"), "utf8"));
const entry = manifest["index.html"];
if (!entry?.isEntry) throw new Error("Vite manifest is missing the site entry");

const bundles = new Set(Object.values(manifest).flatMap(({file, css = []}) => [file, ...css]));
for (const bundle of bundles) {
  if (!fs.statSync(path.join(dist, bundle)).size) {
    throw new Error(`Empty build asset: ${bundle}`);
  }
}

const pages = fs.readdirSync(dist, {recursive: true, withFileTypes: true})
  .filter((file) => file.isFile() && file.name === "index.html");
for (const {loc} of collectPrerenderRoutes([])) {
  const loader = loaderForPath(loc);
  if ((loader === loadCinematicProgramPage || loader === loadGenAiProgramPage) &&
      !fs.existsSync(path.join(dist, loc, "index.html"))) {
    throw new Error(`Missing prerendered program page: ${loc}`);
  }
}

for (const page of pages) {
  const file = path.join(page.parentPath, page.name);
  const relative = path.relative(dist, file);
  const html = fs.readFileSync(file, "utf8");
  const [head] = html.split("</head>", 1);
  const scripts = [...head.matchAll(/<script\b[^>]*\btype=["']module["'][^>]*>/gi)];
  if (scripts.length !== 1 || !scripts[0][0].includes(`src="/${entry.file}"`)) {
    throw new Error(`${relative} must load exactly one module entry from the current build`);
  }
  const references = head.matchAll(/<(?:link|script)\b[^>]*\s(?:href|src)=["']\/(assets\/[^"']+\.(?:js|css))["']/gi);
  const linked = new Set();
  for (const [, asset] of references) {
    if (!bundles.has(asset)) throw new Error(`${relative} references a stale bundle: ${asset}`);
    if (linked.has(asset)) throw new Error(`${relative} links a bundle twice: ${asset}`);
    linked.add(asset);
  }
  for (const css of entry.css ?? []) {
    if (!linked.has(css)) throw new Error(`${relative} is missing entry stylesheet: ${css}`);
  }
  const route = "/" + path.dirname(relative).split(path.sep).filter((part) => part !== ".").join("/");
  const loader = loaderForPath(route);
  if (loader === loadCinematicProgramPage || loader === loadGenAiProgramPage) {
    const stats = [...html.matchAll(/<span class="ga-stat-value">\s*([^<]*)</g)];
    if (stats.some(([, value]) => !(Number(value) > 0)) ||
        (route === "/programs/product-management" && stats.length !== 5)) {
      throw new Error(`${relative} has missing or invalid prerendered program statistics`);
    }
    const cinematic = Object.values(manifest).find((chunk) => chunk.isDynamicEntry && chunk.name === loader.name.slice(4));
    const legacy = manifest["src/pages/ProgramDetailPage.jsx"];
    if (!cinematic || !linked.has(cinematic.file) || (legacy && linked.has(legacy.file))) {
      throw new Error(`${relative} has incorrect program layout preloads`);
    }
    if (html.includes("Next batch · ")) {
      throw new Error(`${relative} embeds a batch date that must come from the live API`);
    }
    if (html.includes('id="ga-top"') && !html.includes('class="ga-mobile-program-highlights"')) {
      throw new Error(`${relative} is missing the mobile highlights in its prerendered hero`);
    }
  }
}

// A successful Vite build can still leave a JS-only shell if snapshotting fails.
const readOutput = file => fs.readFileSync(path.join(dist, file), "utf8");
const directory = readOutput("tools/index.html");
const reference = readOutput("llms-full.txt");
const summary = readOutput("llms.txt");
const homepage = readOutput("index.html");
const faqScript = homepage.match(/<script[^>]*data-seo-id="ld-faq"[^>]*>([\s\S]*?)<\/script>/);
const answers = faqScript ? JSON.parse(faqScript[1]).mainEntity : [];
if (answers.length !== faqs.length || faqs.some(([question, answer], index) =>
  answers[index].name !== question || answers[index].acceptedAnswer.text !== answer ||
  !summary.includes(answer.replace(/\s+/g, " ").trim()) ||
  !reference.includes(answer.replace(/\s+/g, " ").trim())
)) {
  throw new Error("Homepage FAQ structured data and AI references must match the published FAQ list");
}
const sitemap = readOutput("sitemap.xml");
const pmPage = readOutput("programs/product-management/index.html");
if (!pmPage.includes("AI Product Management Course") || !pmPage.includes('data-seo-id="ld-pm-faq"')) {
  throw new Error("Missing AI product management course content or FAQs");
}
for (const [slug] of pmGuides) {
  const article = readOutput(`blog/${slug}/index.html`);
  if (!pmPage.includes(`href="/blog/${slug}"`) || !article.includes('href="/programs/product-management"')) {
    throw new Error("Missing PM guide link for " + slug);
  }
}
for (const program of Object.keys(toolPrograms)) {
  const route = "/tools/" + program;
  const html = readOutput(route + "/index.html");
  if (!sitemap.includes(route + "</loc>") || !html.includes("ld-tools")) {
    throw new Error("Missing tool sitemap entry or structured data for " + program);
  }
  for (const {tools} of directoryFor(program)) {
    for (const {id, use} of tools) {
      const target = route + "#" + id;
      const description = use.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      if (program === "product-management" &&
          (!pmPage.includes(`href="${target}"`) || !pmPage.includes(description))) {
        throw new Error("Missing course page tool or example for " + target);
      }
      if (!directory.includes(`href="${target}"`) || !html.includes(`id="${id}"`) ||
          !html.includes(description) || !reference.includes(target + ")")) {
        throw new Error("Missing tool link or description for " + target);
      }
    }
  }
}

console.log(`verify-frontend-build: ${pages.length} pages reference the current Vite build`);
