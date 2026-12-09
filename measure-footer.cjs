const {chromium} = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({viewport: {width: 1440, height: 900}});
  await page.goto("http://localhost:4321/", {waitUntil: "networkidle"});

  const info = await page.evaluate(() => {
    const footer = document.querySelector(".site-footer");
    const veda = footer.querySelector(".cv-veda");
    const career = footer.querySelector(".cv-career");
    const tagline = footer.querySelector(".brand-tagline");
    const cs = (el) => {
      const s = getComputedStyle(el);
      return {color: s.color, bg: s.backgroundColor, bgImage: s.backgroundImage, fs: s.fontSize};
    };
    return {
      footer: cs(footer),
      career: cs(career),
      veda: cs(veda),
      tagline: cs(tagline),
      vedaText: veda.textContent,
    };
  });
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();
