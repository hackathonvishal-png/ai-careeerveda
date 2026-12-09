const fs = require("fs");
const path = require("path");
const {chromium} = require("playwright");

const fontUri = (file) =>
  `url(data:font/woff2;base64,${fs
    .readFileSync(path.join("public", "fonts", file))
    .toString("base64")}) format('woff2')`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: 'Manrope'; font-weight: 200 800; src: ${fontUri("manrope-var-latin.woff2")}; }
    @font-face { font-family: 'Inter'; font-weight: 100 900; src: ${fontUri("inter-var-latin.woff2")}; }
    .wordmark { font-family: 'Manrope'; font-weight: 800; font-size: 72px; line-height: 1; letter-spacing: -0.02em; white-space: nowrap; display: inline-block; }
    .tagline { font-family: 'Inter'; font-weight: 500; font-size: 16px; letter-spacing: 0.22em; white-space: nowrap; display: inline-block; }
  </style>
  <div class="wordmark">CareerVeda</div>
  <div class="tagline">Learn. Analyze. Lead.</div>`);
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => {
    const w = document.querySelector(".wordmark").getBoundingClientRect();
    const t = document.querySelector(".tagline").getBoundingClientRect();
    return {wordmark: +w.width.toFixed(2), tagline: +t.width.toFixed(2)};
  });
  console.log(m);
  await browser.close();
})();
