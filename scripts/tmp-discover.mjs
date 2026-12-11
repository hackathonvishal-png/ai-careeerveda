import {chromium} from "@playwright/test";

const browser = await chromium.launch({headless: true});
const context = await browser.newContext({viewport: {width: 390, height: 844}, reducedMotion: "reduce"});
const page = await context.newPage();
await page.route("**/api/**", (r) =>
  r.fulfill({status: 200, contentType: "application/json", body: JSON.stringify({success: true, data: []})}),
);

await page.goto("http://localhost:5179/blog", {waitUntil: "load", timeout: 90000});
await page.waitForTimeout(1500);
const blogLinks = await page.$$eval('a[href^="/blog/"]', (as) =>
  [...new Set(as.map((a) => a.getAttribute("href")))].slice(0, 2),
);
console.log("BLOG=" + JSON.stringify(blogLinks));

await page.goto("http://localhost:5179/case-studies", {waitUntil: "load", timeout: 90000});
await page.waitForTimeout(1500);
const caseLinks = await page.$$eval('a[href^="/case-studies/"]', (as) =>
  [...new Set(as.map((a) => a.getAttribute("href")))].filter((h) => h.split("/").filter(Boolean).length >= 2).slice(0, 4),
);
console.log("CASE=" + JSON.stringify(caseLinks));

await context.close();
await browser.close();
