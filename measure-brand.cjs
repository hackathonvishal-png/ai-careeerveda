const {chromium} = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({viewport: {width: 1440, height: 900}});
  await page.goto("http://localhost:4321/", {waitUntil: "networkidle"});
  await page.waitForSelector(".brand-lockup--stacked");

  const measure = async (label) =>
    page.evaluate((lbl) => {
      const sel = ".brand-lockup--stacked";
      const root = document.querySelector(sel);
      const career = root.querySelector(".cv-career");
      const veda = root.querySelector(".cv-veda");
      const tagline = root.querySelector(".brand-tagline");
      const box = (el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {w: +r.width.toFixed(2), h: +r.height.toFixed(2), fs: cs.fontSize};
      };
      return {label: lbl, career: box(career), veda: box(veda), tagline: box(tagline)};
    }, label);

  console.log(JSON.stringify(await measure("desktop"), null, 2));

  await page.setViewportSize({width: 390, height: 844});
  await page.waitForTimeout(300);
  console.log(JSON.stringify(await measure("mobile"), null, 2));

  await browser.close();
})();
