// Run after deployment: node test/publications.cjs
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("https://jojo0217.github.io/");
      assert.equal(await page.locator('[data-list="academicService"]').innerText(), "Reviewer (Conferences): NeurIPS (2026), ICLR (2027)");
      assert.deepEqual(await page.locator(".news-item .date").allTextContents(), ["Dec 2026", "Sep 2026", "May 2026", "Mar 2026", "Jan 2026"]);
      assert.match(await page.locator(".news-item").first().innerText(), /Recursive Reasoning as Amortizing the Other Half of EM was accepted to ICLR 2027!/);
      assert.match(await page.locator(".news-item").nth(1).innerText(), /Two papers\u2014GRAM and BabyTheorist\u2014were accepted to NeurIPS 2026!/);
      assert.equal(await page.locator(".news-item strong").textContent(), "Two papers");
      assert.equal(await page.locator(".news-list").getByRole("link", { name: "GRAM", exact: true }).getAttribute("href"), "https://arxiv.org/abs/2605.19376");
      assert.equal(await page.locator(".news-list").getByRole("link", { name: "BabyTheorist", exact: true }).getAttribute("href"), "https://arxiv.org/abs/2611.08177");
      assert.equal(await page.locator(".news-list").getByRole("link", { name: "Loopholing Discrete Diffusion", exact: true }).getAttribute("href"), "https://arxiv.org/abs/2510.19304");
      assert.equal(await page.locator(".publication").count(), 3);
      assert.equal(await page.locator(".publication").filter({ hasText: "BabyTheorist" }).count(), 0);

      for (const path of ["", "publications.html"]) {
        if (path) await page.goto(`https://jojo0217.github.io/${path}`);
        assert.equal(await page.locator('[data-text="footer"]').innerText(), "Last update: Dec.2026");
        const first = page.locator(".publication").first();
        assert.equal(await first.locator("h2").textContent(), "Recursive Reasoning as Amortizing the Other Half of EM");
        assert.equal(await first.locator(".authors").textContent(), "Gyubin Lee*, Mingyu Jo*, Junyeob Baek, Sungjin Ahn");
        assert.equal(await first.locator(".authors .me").textContent(), "Mingyu Jo");
        assert.equal(await first.locator(".meta").textContent(), "* Equal contribution");
        assert.equal(await first.locator(".venue").textContent(), "International Conference on Learning Representations (ICLR), 2027");
        assert.equal(await first.locator(".pub-marker").textContent(), "2027");
        const grr = page.locator(".publication").filter({ hasText: "Generative Recursive Reasoning" });
        assert.equal(await grr.locator(".authors + .meta").textContent(), "* Equal contribution");
        assert.equal(await grr.locator(".meta + .venue").textContent(), "Advances in Neural Information Processing Systems (NeurIPS), 2026");
        assert.equal(await grr.locator(".authors .me").textContent(), "Mingyu Jo");
        assert.equal(await grr.getByRole("link", { name: "code", exact: true }).getAttribute("href"), "https://github.com/ahn-ml/gram-release");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        if (process.env.SCREENSHOT_DIR) {
          await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${path ? "publications" : "home"}-${width}.png`, fullPage: true });
        }
      }

      const titles = await page.locator(".publication h2").allTextContents();
      assert.equal(titles.length, 4);
      assert.equal(titles[1], "Generative Recursive Reasoning");
      assert.match(titles[2], /^BabyTheorist:/);
      assert.match(titles[3], /^Loopholing Discrete Diffusion:/);
      const baby = page.locator(".publication").filter({ hasText: "BabyTheorist" });
      assert.equal(await baby.getByRole("link", { name: "paper", exact: true }).getAttribute("href"), "https://arxiv.org/abs/2611.08177");
      assert.equal(await baby.getByRole("link", { name: "code", exact: true }).getAttribute("href"), "https://github.com/ahn-ml/babytheorist");
      assert.equal(await baby.locator(".authors .me").textContent(), "Mingyu Jo");
    }
    assert.deepEqual(errors, []);
    console.log("Desktop and mobile: news, publication order, author notes, links, and layout passed.");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
