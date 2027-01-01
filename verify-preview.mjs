import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { access, readFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.EDUCATION_PLAYWRIGHT || "playwright");
const browser = await chromium.launch({ executablePath: process.env.EDUCATION_CHROME });
const asset = (path) => new URL("./docs/" + path, import.meta.url);
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const [name, width, height] of [["share",1200,630],["logo",242,60],["mark",60,60]]) {
    await page.setViewportSize({width, height});
    await page.goto(asset("assets/" + name + ".svg").href);
    await page.screenshot({path:fileURLToPath(asset("assets/" + name + ".png")), omitBackground: true});
  }

  for (const width of [360, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto(asset("index.html").href);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const layout = await page.evaluate(() => {
      const style = (selector) => getComputedStyle(document.querySelector(selector));
      return {
        stylesheet: document.querySelector('link[rel="stylesheet"]').getAttribute("href"),
        heroColumns: style(".hero-inner").gridTemplateColumns.split(" ").length,
        programs: style(".program-grid").display,
        blog: style(".post-grid").display,
        form: style(".field-grid").display,
        menu: style(".menu-toggle").display,
        logoFits: (() => {
          const img = document.querySelector(".brand img");
          const logo = img.getBoundingClientRect();
          const next = document.querySelector(innerWidth <= 780 ? ".menu-toggle" : "#navigation").getBoundingClientRect();
          return img.naturalWidth === 1920 && img.naturalHeight === 420 &&
            Math.abs(logo.height - logo.width * 420 / 1920) < 1 && logo.right <= next.left;
        })(),
      };
    });
    assert.match(layout.stylesheet, /^site-[0-9a-f]{12}\.css$/);
    assert.equal(layout.heroColumns, width <= 780 ? 1 : 2);
    assert.equal(layout.programs, "grid");
    assert.equal(layout.blog, "grid");
    assert.equal(layout.form, "grid");
    assert.equal(layout.menu, width <= 780 ? "block" : "none");
    assert(layout.logoFits, `Logo overlaps menu at ${width}px`);
    assert(await page.locator(".submit").isDisabled());
  }
  for (const path of ["index","cases","privacy","program-kids","program-gaat","program-career","program-university","program-teachers","program-senior"]) {
    await page.goto(asset(path + ".html").href);
    assert.equal(await page.locator("h1").count(), 1, path);
    assert.equal(await page.locator('img[alt="모두의 AI 교육노트"][src="assets/brand/02_Logo.svg"]').count(), 2);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    assert.equal(og, "https://sunlooking0519.github.io/education-landing/assets/brand/06_Share.png");
    const ogBytes = await readFile(asset("assets/brand/06_Share.png"));
    for (const [dimension, offset] of [["width",16],["height",20]]) {
      assert.equal(+(await page.locator(`meta[property="og:image:${dimension}"]`).getAttribute("content")), ogBytes.readUInt32BE(offset));
    }
    const icon = await page.locator('link[rel="icon"]').getAttribute("href");
    assert.equal(icon, "assets/brand/03_Mo.png");
    await access(asset(icon));
    const internal = await page.locator('a[href]').evaluateAll((links) => [...new Set(links.map((a) => new URL(a.href)).filter((url) => url.protocol === "file:").map((url) => url.pathname))]);
    for (const pathname of internal) await access(new URL(`file://${pathname}`));
    assert.deepEqual(await page.locator("img").evaluateAll(async (images) => {
      return (await Promise.all(images.map(async (image) => {
        image.loading = "eager";
        try { await image.decode(); return null; } catch { return image.getAttribute("src"); }
      }))).filter(Boolean);
    }), [], path);
    assert.deepEqual(await page.locator("a[href]").evaluateAll(async (anchors) => {
      const failures = [];
      for (const anchor of anchors) {
        const url = new URL(anchor.href);
        if (url.protocol === "file:" && url.pathname === location.pathname && url.hash &&
            !document.getElementById(decodeURIComponent(url.hash.slice(1)))) failures.push(anchor.href);
      }
      return failures;
    }), [], path);
  }
  for (const id of ["gaat", "career", "university"]) {
    await page.goto(asset("cases.html#" + id).href);
    assert.equal(await page.locator("#" + id).count(), 1);
  }
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(asset("index.html?inquiry=gaat#inquiry").href);
  assert(await page.locator('[name=program][value=gaat]').isChecked());
  const toggle = page.locator(".menu-toggle");
  await toggle.click();
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  await page.keyboard.press("Escape");
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  await page.goto(asset("index.html").href);
  await page.screenshot({path:process.env.EDUCATION_MOBILE_SCREENSHOT || "preview-mobile.png"});
  await page.setViewportSize({width:1440,height:1000});
  await page.screenshot({path:process.env.EDUCATION_DESKTOP_SCREENSHOT || "preview-desktop.png"});
  await page.addInitScript(() => {
    Object.defineProperty(window, "educationInquiry", {
      set: () => {},
      get: () => {
        document.getElementById("inquiry-form").dataset.consentVersion = "test-v1";
        return { enabled: true, consentVersion: "test-v1", endpoint: "https://edge.example", publishableKey: "test" };
      },
    });
    window.inquiryAttempts = [];
    window.fetch = async (_url, options) => {
      window.inquiryAttempts.push(JSON.parse(options.body));
      return window.inquiryAttempts.length === 1 ? new Response(null, { status: 503 }) : Response.json({ receipt_id: "TEST" });
    };
  });
  for (const id of ["kids", "gaat", "career", "university", "teachers", "senior"]) {
    await page.goto(asset(`program-${id}.html`).href);
    await page.locator(`main a[href="index.html?program=${id}#inquiry"]`).first().click();
    assert(await page.locator(`[name=program][value=${id}]`).isChecked());
  }
  await page.goto(asset("index.html?program=gaat&utM_source=ignored#inquiry").href);
  await page.locator('[name=kind]').selectOption("organization");
  assert(await page.locator('[name=organization]').evaluate((field) => field.required));
  await page.locator('[name=kind]').selectOption("individual");
  assert(!(await page.locator('[name=organization]').evaluate((field) => field.required)));
  await page.locator('[name=name]').fill("테스트");
  await page.locator('[name=phone]').fill("123-invalid");
  await page.locator('[name=audience]').selectOption("중·고등");
  assert(!(await page.locator('[name=consent]').isChecked()));
  await page.locator(".submit").click();
  assert.equal(await page.evaluate(() => window.inquiryAttempts.length), 0);
  await page.locator('[name=consent]').check();
  await page.locator(".submit").click();
  assert.equal(await page.evaluate(() => window.inquiryAttempts.length), 0);
  await page.locator('[name=phone]').fill("010-0000-0000");
  await page.locator('[name=program][value=career]').check();
  assert(await page.locator('[name=program][value=gaat]').isChecked());
  await page.locator('[name=program][value=undecided]').check();
  assert.equal(await page.locator('[name=program]:checked').count(), 1);
  await page.locator('[name=program][value=gaat]').check();
  assert(!(await page.locator('[name=program][value=undecided]').isChecked()));
  await page.locator(".submit").click();
  await page.locator("#form-status").filter({hasText:"접수 여부"}).waitFor();
  assert.match(await page.locator("#form-status").innerText(), /접수 여부/);
  assert.equal(await page.locator('[name=name]').inputValue(), "테스트");
  await page.locator(".submit").click();
  await page.locator("#form-status").filter({hasText:"접수되었습니다"}).waitFor();
  assert.match(await page.locator("#form-status").innerText(), /접수되었습니다/);
  assert.match(await page.locator("#form-status").innerText(), /접수번호 TEST/);
  const [first, second] = await page.evaluate(() => window.inquiryAttempts);
  assert.deepEqual(first, second);
  assert.deepEqual(first.programs, ["gaat"]);
  assert.equal(await page.locator('[name=name]').inputValue(), "");
  assert.deepEqual(errors, []);
  console.log("9 pages, 8 viewport widths, images, menu, case anchors, inquiry retry and confirmation passed");
} finally {
  await browser.close();
}
