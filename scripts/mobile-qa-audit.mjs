import {chromium} from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:5179";
const OUT = process.env.OUT_DIR || "test-results/mobile-qa/before";

const viewports = [
  {name: "Small mobile", width: 320, height: 568},
  {name: "iPhone SE", width: 375, height: 667},
  {name: "Standard mobile", width: 360, height: 800},
  {name: "iPhone 13/14", width: 390, height: 844},
  {name: "iPhone Pro Max", width: 430, height: 932},
  {name: "Large Android", width: 412, height: 915},
  {name: "Small tablet", width: 600, height: 960},
];

const routes = [
  "/",
  "/programs",
  "/programs/gen-ai-agentic-ai",
  "/programs/product-management",
  "/programs/data-analyst",
  "/blog",
  "/blog/product-management-genai",
  "/case-studies",
  "/case-studies/product-management",
  "/case-studies/generative-ai-agentic-ai/startup-feature-prioritization",
  "/about",
  "/faculty",
  "/alumni",
  "/contact",
  "/enroll",
  "/jobs",
  "/privacy-policy",
  "/terms",
];

function safe(name) {
  return name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
}

const browser = await chromium.launch({headless: true});
const report = [];

for (const vp of viewports) {
  for (const route of routes) {
    const context = await browser.newContext({
      viewport: {width: vp.width, height: vp.height},
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(String(err.message || err).slice(0, 200)));
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") {
        const t = msg.text();
        if (/favicon|third-party|Failed to load resource.*(google|gtag|hotjar|clarity)/i.test(t)) return;
        consoleErrors.push(`[${msg.type()}] ${t}`.slice(0, 220));
      }
    });
    await page.route("**/api/**", (r) =>
      r.fulfill({status: 200, contentType: "application/json", body: JSON.stringify({success: true, data: []})}),
    );

    let status = "ok";
    let navError = null;
    try {
      await page.goto(BASE + route, {waitUntil: "domcontentloaded", timeout: 60000});
      await page.waitForTimeout(route === "/" ? 1800 : 1200);
      // nudge lazy/scroll content
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(250);
      await page.mouse.wheel(0, -600);
      await page.waitForTimeout(150);
    } catch (e) {
      status = "nav-error";
      navError = String(e.message || e).slice(0, 200);
    }

    const shotName = `${safe(vp.name)}-${vp.width}x${vp.height}__${safe(route || "home")}.png`;
    const shotPath = path.join(OUT, shotName);
    try {
      await page.screenshot({path: shotPath, fullPage: true});
    } catch {
      // Keep collecting layout metrics if the optional screenshot fails.
    }

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scrollW = Math.max(doc.scrollWidth, body?.scrollWidth || 0);
      const hOverflow = scrollW - vw;
      const offenders = [];
      const textIssues = [];
      const tinyTap = [];
      const els = [...document.querySelectorAll("body *")];
      for (const el of els) {
        if (!(el instanceof HTMLElement)) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") continue;
        if (r.width > vw + 2 && r.right > vw + 2 && r.left < vw - 2) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.className && String(el.className).slice(0, 80)) || "",
            left: +r.left.toFixed(1), right: +r.right.toFixed(1), width: +r.width.toFixed(1),
          });
        }
        // text clipping / overflow
        if (["P","H1","H2","H3","H4","H5","H6","A","BUTTON","SPAN","LI","LABEL","DT","DD","SMALL"].includes(el.tagName)) {
          const fs = parseFloat(style.fontSize);
          const txt = (el.innerText || "").trim();
          if (txt && fs < 10 && el.tagName !== "SMALL") {
            textIssues.push({type: "tiny-font", tag: el.tagName.toLowerCase(), fs, text: txt.slice(0, 60), cls: (el.className && String(el.className).slice(0, 60)) || ""});
          }
          if (txt && el.scrollWidth - el.clientWidth > 4 && style.overflowX !== "hidden" && style.overflow !== "hidden" && style.textOverflow !== "ellipsis" && style.whiteSpace !== "nowrap") {
            // allow some flex shrink false positives by checking rect
            if (r.right > vw + 2 || r.left < -2) {
              textIssues.push({type: "text-overflow", tag: el.tagName.toLowerCase(), text: txt.slice(0, 60), cls: (el.className && String(el.className).slice(0, 60)) || "", right: +r.right.toFixed(1)});
            }
          }
          if (txt && r.height > 0 && el.scrollHeight - el.clientHeight > 6 && !["auto","scroll"].includes(style.overflowY) && !el.closest(".ga-scroll, .ga-terminal-body, pre, code, .code-block")) {
            // clipped vertically
            const clip = (el.className && String(el.className).slice(0, 60)) || "";
            if (r.bottom > 0 && r.top < vh) {
              textIssues.push({type: "v-clip", tag: el.tagName.toLowerCase(), text: txt.slice(0, 50), cls: clip, over: +(el.scrollHeight - el.clientHeight).toFixed(1)});
            }
          }
        }
        if (["A","BUTTON","INPUT","SELECT","TEXTAREA"].includes(el.tagName) || el.getAttribute("role") === "button") {
          if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw) {
            if ((r.width < 40 || r.height < 36) && (el.innerText||el.getAttribute("aria-label")||el.value||"").trim()) {
              tinyTap.push({tag: el.tagName.toLowerCase(), w: +r.width.toFixed(1), h: +r.height.toFixed(1), text: (el.innerText || el.getAttribute("aria-label") || el.value || "").trim().slice(0, 40), cls: (el.className && String(el.className).slice(0, 60)) || ""});
            }
          }
        }
      }
      // dedupe offenders
      const seen = new Set();
      const uniqOff = offenders.filter(o => { const k=o.tag+'|'+o.cls+'|'+Math.round(o.right); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0,12);
      const uniqText = textIssues.filter((o,i)=> i<20);
      const uniqTap = tinyTap.filter((o,i)=> i<12);
      return {vw, vh, scrollW, hOverflow: +hOverflow.toFixed(1), offenders: uniqOff, textIssues: uniqText, tinyTap: uniqTap, title: document.title};
    }).catch((e) => ({error: String(e.message || e).slice(0, 200)}));

    report.push({
      viewport: vp.name, width: vp.width, height: vp.height, route, status, navError,
      screenshot: shotName, ...metrics,
      consoleErrors: consoleErrors.slice(0, 8),
      pageErrors: pageErrors.slice(0, 5),
    });
    await context.close();
    console.log(`DONE ${vp.width}x${vp.height} ${route} overflow=${metrics.hOverflow ?? "?"}`);
  }
}

const outJson = path.join(OUT, "report.json");
fs.mkdirSync(OUT, {recursive: true});
fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
console.log("REPORT=" + outJson);
await browser.close();
