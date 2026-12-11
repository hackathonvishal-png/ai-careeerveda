import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

import {loadCinematicProgramPage, loadGenAiProgramPage, loaderForPath} from "../src/lib/routeChunks.js";
import {collectPrerenderRoutes} from "./routes.mjs";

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

console.log(`verify-frontend-build: ${pages.length} pages reference the current Vite build`);
