import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const base = (process.env.BASE_URL ?? "http://localhost:4173").replace(/\/$/, "") + "/";
const aiBase = process.env.IMMERSION_AI_BASE?.replace(/\/$/, "") + "/";
const evidence = process.env.SCREENSHOT_DIR ?? "test-results/immersion";
mkdirSync(evidence, { recursive: true });

async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "horizontal overflow");
}

async function select(page, first, last = first, text) {
  await page.locator('[data-immersion-block="' + first + '"]').scrollIntoViewIfNeeded();
  await page.evaluate(({ first, last, text }) => {
    const start = document.querySelector('[data-immersion-block="' + first + '"]');
    const end = document.querySelector('[data-immersion-block="' + last + '"]');
    const range = document.createRange();
    if (text) {
      const walker = document.createTreeWalker(start, window.NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node && !node.textContent.includes(text)) node = walker.nextNode();
      if (!node) throw new Error("Missing selection text: " + text);
      const offset = node.textContent.indexOf(text);
      range.setStart(node, offset);
      range.setEnd(node, offset + text.length);
    } else {
      range.setStart(start, 0);
      range.setEnd(end, end.childNodes.length);
    }
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }, { first, last, text });
  await page.getByRole("group", { name: "Reading assistance" }).waitFor();
}

async function clickMode(page, mode) {
  await page.getByRole("group", { name: "Reading assistance" }).getByRole("button", { name: mode, exact: true }).click();
  return page.getByRole("region", { name: mode + " reading result" });
}

async function checkNativeCopy(page) {
  const points = await page.locator('[data-immersion-block="conditions"]').evaluate(paragraph => {
    const node = paragraph.firstChild;
    function point(offset) {
      const range = document.createRange();
      range.setStart(node, offset);
      range.setEnd(node, offset);
      const box = range.getBoundingClientRect();
      return { x: box.x, y: box.top + box.height / 2 };
    }
    return { start: point(0), end: point(17) };
  });
  await page.mouse.move(points.start.x + 1, points.start.y);
  await page.mouse.down();
  await page.mouse.move(points.end.x, points.end.y, { steps: 15 });
  await page.mouse.up();
  const selected = await page.evaluate(() => window.getSelection().toString());
  assert.match(selected, /^When observations/);
  await page.getByRole("group", { name: "Reading assistance" }).waitFor();
  await page.keyboard.press("ControlOrMeta+c");
  assert.equal(await page.evaluate(() => window.navigator.clipboard.readText()), selected);
  await page.evaluate(() => window.getSelection()?.removeAllRanges());
  await page.getByRole("group", { name: "Reading assistance" }).waitFor({ state: "hidden" });
}

async function checkEnglishMastery(page, topic, title, answers) {
  await page.goto(base + "#/topics/" + topic);
  await page.getByRole("heading", { name: title, exact: true }).waitFor();
  const exercises = page.locator("#reading-practice");
  assert.ok(await exercises.getByRole("button", { name: "Check transfer", exact: true }).isDisabled());
  for (const [i, level] of ["Concept", "Application", "Challenge", "Transfer"].entries()) {
    await exercises.getByRole("textbox", { name: level + " answer", exact: true }).fill(answers[i]);
    await exercises.getByRole("button", { name: "Check " + level.toLowerCase(), exact: true }).click();
  }
  const record = await page.evaluate(id => JSON.parse(localStorage.getItem("nico-knowledge-progress")).records[id], topic);
  assert.equal(record.verification.lastCorrect, true);
  assert.ok(record.practice.every(attempt => attempt.passed));
}

const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1440, 390, 360]) {
    const context = await browser.newContext({ viewport: { width, height: width > 800 ? 960 : 844 }, hasTouch: width < 800, isMobile: width < 800 });
    const page = await context.newPage();
    const errors = [];
    const aiCalls = [];
    const shards = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      if (request.method() === "POST") aiCalls.push(request.url());
      if (/\/immersion\/[a-z-]+\.v[1234]\.json$/.test(request.url())) shards.push(request.url());
    });
    if (width === 360) await page.addInitScript(() => localStorage.setItem("nico-preferences", JSON.stringify({ schemaVersion: 1, theme: "light", showAiLinks: false })));
    await page.goto(base);
    await page.getByRole("link", { name: "Skip to content" }).waitFor({ state: "attached" });
    assert.equal(shards.length, 0, "home must not request the dictionary");
    await page.evaluate(() => window.navigator.serviceWorker.ready);
    await page.waitForFunction(() => Boolean(window.navigator.serviceWorker.controller));

    await page.goto(base + "#/vocabulary");
    await page.getByRole("heading", { name: "Technical Vocabulary", exact: true }).waitFor();
    const search = page.getByRole("searchbox");
    await search.fill("kernel");
    const list = page.getByRole("region", { name: "Vocabulary results" });
    await list.getByRole("button", { name: "Kernel 内核 Computer Systems", exact: true }).click();
    const detail = page.getByRole("region", { name: "Sense details" });
    await detail.getByRole("heading", { name: "Kernel", exact: true }).waitFor();
    await detail.getByRole("button", { name: "Save", exact: true }).click();
    await detail.getByRole("button", { name: "Saved", exact: true }).waitFor();
    await noOverflow(page);
    await page.screenshot({ path: evidence + "/vocabulary-" + width + ".png" });
    if (width < 800) await detail.getByRole("button", { name: "Back to results" }).click();
    assert.equal(await search.inputValue(), "kernel");
    assert.equal(new Set(shards).size, 11, "each offline dictionary shard is loaded");
    await search.fill("简单随机抽样");
    await list.getByRole("button", { name: /Simple random sampling/i }).waitFor();
    await search.fill("特征值");
    await list.locator('[data-sense="eigenvalue"]').waitFor();
    await search.fill("eigenvaleu");
    await list.locator('[data-sense="eigenvalue"]').waitFor();
    await page.reload();
    await page.getByRole("button", { name: "Saved only" }).click();
    await page.getByRole("button", { name: "Kernel 内核 Computer Systems", exact: true }).waitFor();

    if (width === 1440) {
      await page.waitForFunction(async () => {
        const origin = window.location.origin;
        const assets = window.performance.getEntriesByType("resource").map(entry => entry.name)
          .filter(name => name.startsWith(origin) && /\/assets\/[^/?]+\.(?:js|css)$/.test(name));
        const shell = new URL("index.html", document.baseURI).href;
        const mark = new URL("art/nico-academy-mark-final.svg", document.baseURI).href;
        const matches = await Promise.all([...new Set([shell, mark, ...assets])].map(url => window.caches.match(url)));
        return assets.length > 0 && matches.every(Boolean);
      });
      await context.setOffline(true);
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByRole("searchbox").fill("PCA");
      await page.locator('[data-sense="pca"]').waitFor();
      await page.locator(".nico-logo").first().evaluate(image => image.decode());
      await context.setOffline(false);
    }

    await page.goto(base + "#/topics/is-clt");
    await page.getByRole("heading", { name: "Central limit theorem · English reading" }).waitFor();
    await noOverflow(page);
    await page.screenshot({ path: evidence + "/reading-" + width + ".png" });
    if (width === 1440) {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await checkNativeCopy(page);
    }
    await select(page, "conditions");
    const toolbar = page.getByRole("group", { name: "Reading assistance" });
    const breakdown = toolbar.getByRole("button", { name: "Break down", exact: true });
    if (width === 1440) {
      await breakdown.focus();
      await page.keyboard.press("Enter");
    } else {
      await breakdown.tap();
    }
    const parsed = page.getByRole("region", { name: "Break down reading result" });
    await parsed.getByText("Condition", { exact: true }).waitFor();
    await parsed.getByText("Reviewed lesson edition", { exact: true }).waitFor();
    await noOverflow(page);
    await page.screenshot({ path: evidence + "/break-down-" + width + ".png" });
    await page.keyboard.press("Escape");
    await parsed.waitFor({ state: "hidden" });
    assert.equal(await page.evaluate(() => document.activeElement.dataset.immersionBlock), "conditions");
    assert.equal(aiCalls.length, 0);

    await select(page, "conditions", "scale");
    const translated = await clickMode(page, "Translate");
    await translated.getByText("Reviewed lesson edition", { exact: true }).waitFor();
    await translated.locator(".immersion-result-text .teaching-math-inline").first().waitFor();
    assert.equal(await translated.locator(".immersion-result-text .teaching-math-inline").count(), 6);
    await noOverflow(page);
    if (width < 800) {
      const actionsOnScreen = await translated.evaluate(panel => {
        const boundary = panel.getBoundingClientRect();
        const navigation = document.querySelector(".bottomnav").getBoundingClientRect();
        const buttons = [...panel.querySelectorAll("footer button")];
        return buttons.length === 5 && buttons.every(button => {
          const rect = button.getBoundingClientRect();
          return rect.top >= boundary.top && rect.bottom <= Math.min(boundary.bottom, navigation.top)
            && rect.left >= boundary.left && rect.right <= boundary.right;
        });
      });
      assert.ok(actionsOnScreen, "mobile translation actions remain visible for long results");
    }
    await page.screenshot({ path: evidence + "/translation-" + width + ".png" });
    await translated.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByText("Practice explaining in English", { exact: true }).click();
    await page.getByRole("textbox", { name: "Your explanation" }).fill("The distribution of the standardized mean approaches the normal distribution.");
    assert.equal(await page.getByRole("button", { name: "Request feedback" }).isDisabled(), true);
    await page.getByRole("textbox", { name: "Your explanation" }).press("Control+A");
    assert.equal(await toolbar.isVisible(), false);
    await select(page, "conditions", "conditions", "positive variance");
    const unavailable = await clickMode(page, "Explain");
    await unavailable.getByText(/no reviewed offline result/i).waitFor();
    await unavailable.getByRole("button", { name: "Save", exact: true }).click();
    await page.getByText("Saved as a personal term awaiting review.").waitFor();
    assert.equal(aiCalls.length, 0);
    await page.goto(base + "#/lesson/a01-binary");
    await page.getByRole("heading", { name: "Binary: how computers represent numbers" }).waitFor();
    await noOverflow(page);
    await page.locator(".nico-logo").first().evaluate(image => image.decode());
    await page.locator(".lesson-art").evaluate(image => image.decode());
    await page.screenshot({ path: evidence + "/legacy-binary-" + width + ".png" });
    await select(page, "opening");
    const legacy = await clickMode(page, "Translate");
    await legacy.getByText("Reviewed lesson edition").waitFor();
    await legacy.getByText(/你手机里的一张照片/).waitFor();
    await legacy.getByRole("button", { name: "Close", exact: true }).click();
    await page.goto(base + "#/topics/fs-variance");
    await page.getByRole("heading", { name: "Variance · English reading" }).waitFor();
    await page.locator('[data-immersion-block="theory"] .katex').first().waitFor();
    await noOverflow(page);
    await page.screenshot({ path: evidence + "/variance-" + width + ".png" });
    await select(page, "theory");
    const variance = await clickMode(page, "Translate");
    await variance.getByText("Reviewed lesson edition", { exact: true }).waitFor();
    const formulas = async locator => locator.evaluateAll(nodes => nodes.map(node => node.dataset.immersionFormula));
    const originalFormulas = await formulas(page.locator('[data-immersion-block="theory"] [data-immersion-formula]'));
    assert.equal(originalFormulas.length, 5);
    const translatedFormulas = await formulas(variance.locator(".immersion-result-text [data-immersion-formula]"));
    assert.deepEqual(translatedFormulas, originalFormulas);
    if (width === 360) {
      await checkEnglishMastery(page, "fm-numbers", "Number systems", ["yes", "3", "8", "11"]);
      await checkEnglishMastery(page, "fs-charts", "Choosing statistical charts", ["scatter plot", "3", "line graph", "15"]);
    }
    await page.goto(base + "#/topics/im-matrix");
    await page.getByRole("heading", { name: "Linear Algebra · Matrix Operations", exact: true }).waitFor();
    const matrix = page.locator("#reading-theory [data-immersion-block]").filter({ hasText: /The product of matrices/ });
    await matrix.waitFor();
    await matrix.locator(".katex").first().waitFor();
    await noOverflow(page);
    await page.screenshot({ path: evidence + "/matrix-edition-" + width + ".png" });
    await select(page, await matrix.getAttribute("data-immersion-block"));
    const aligned = await clickMode(page, "Translate");
    await aligned.getByText("Reviewed lesson edition", { exact: true }).waitFor();
    assert.match(await aligned.locator(".immersion-result-text").innerText(), /^矩阵/);
    assert.deepEqual(
      await aligned.locator(".immersion-result-text [data-immersion-formula]").evaluateAll(items => items.map(item => item.dataset.immersionFormula)),
      await matrix.locator("[data-immersion-formula]").evaluateAll(items => items.map(item => item.dataset.immersionFormula)),
    );
    await aligned.getByRole("button", { name: "Close", exact: true }).click();
    await page.goto(base + "#/settings");
    await page.getByRole("heading", { name: "Settings", exact: true }).waitFor();
    const theme = page.getByRole("group", { name: "Theme", exact: true });
    await theme.getByRole("button", { name: "Dark", exact: true }).click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await noOverflow(page);
    if (width === 390) await page.screenshot({ path: evidence + "/settings-390.png" });
    if (width === 390) {
      await page.goto(base + "#/study?view=search");
      await page.getByRole("searchbox").fill("The product of matrices");
      await page.locator(".study-search").getByRole("link", { name: "Linear Algebra · Matrix Operations", exact: true }).first().waitFor();
      await noOverflow(page);
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log("Immersion", width, "dictionary, layout, reading, keyboard/touch, and AI-off passed");
  }

  if (process.env.IMMERSION_AI_BASE) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await context.newPage();
    const posted = [];
    let networkError = false;
    await page.route("**/test-reading-proxy", async route => {
      const req = route.request().postDataJSON();
      posted.push(req);
      if (networkError) return await route.abort();
      const data = req.kind === "reading"
        ? req.mode === "Simplify"
          ? { mode: "Simplify", text: "The variance is finite and greater than zero." }
          : { mode: req.mode, text: "<img src=x onerror=alert(1)> 有限且为正的方差" }
        : { technical: "Correct under the i.i.d. and finite-variance assumptions.", expression: "Use ‘converges in distribution’ to name the precise type of convergence." };
      await route.fulfill({ json: { ok: true, model: "browser-test-only", kind: req.kind, text: JSON.stringify(data) } });
    });
    await page.goto(aiBase + "#/topics/is-clt");
    await page.getByRole("heading", { name: "Central limit theorem · English reading" }).waitFor();
    await select(page, "conditions", "conditions", "positive variance");
    const result = await clickMode(page, "Explain");
    await result.getByText("AI-assisted", { exact: true }).waitFor();
    assert.equal(await result.locator("img").count(), 0);
    assert.equal(posted.length, 1);
    assert.deepEqual(Object.keys(posted[0]).sort(), ["blocks", "domain", "glossary", "kind", "mode", "selected", "topic"]);
    assert.equal(posted[0].selected, "positive variance");
    await result.getByRole("button", { name: "Retry explain", exact: true }).click();
    await result.getByText("AI-assisted · cached result").waitFor();
    assert.equal(posted.length, 1);
    await result.getByRole("button", { name: "Clear reading cache" }).click();
    networkError = true;
    await result.getByRole("button", { name: "Retry explain", exact: true }).click();
    await result.getByText(/could not be reached/).waitFor();
    networkError = false;
    await result.getByRole("button", { name: "Close" }).click();
    await select(page, "conditions", "conditions", "finite, positive variance");
    const simplified = await clickMode(page, "Simplify");
    await simplified.getByText("The variance is finite and greater than zero.", { exact: true }).waitFor();
    assert.equal(posted.at(-1).mode, "Simplify");
    assert.equal(posted.at(-1).selected, "finite, positive variance");
    await simplified.getByRole("button", { name: "Close" }).click();
    await page.getByText("Practice explaining in English", { exact: true }).click();
    await page.getByRole("textbox", { name: "Your explanation" }).fill("The standardized mean converges to a normal distribution.");
    const prior = await page.evaluate(() => localStorage.getItem("nico-knowledge-progress"));
    await page.getByRole("button", { name: "Request feedback" }).click();
    await page.getByRole("heading", { name: "Technical Correctness" }).waitFor();
    await page.getByRole("heading", { name: "English Expression" }).waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem("nico-knowledge-progress")), prior);
    await page.getByRole("heading", { name: "Technical Correctness" }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: evidence + "/english-feedback-mocked-1440.png" });
    await page.goto(aiBase + "#/topics/fs-mean");
    await page.getByRole("heading", { name: "The arithmetic mean", exact: true }).waitFor();
    await select(page, "core-question-1");
    const questionTranslation = await clickMode(page, "Translate");
    await questionTranslation.getByText("AI-assisted", { exact: true }).waitFor();
    const questionRequest = posted.at(-1);
    assert.equal(questionRequest.topic, "fs-mean");
    assert.deepEqual(questionRequest.blocks, ["core-question-1"]);
    assert.equal(questionRequest.selected, "Find the arithmetic mean of 2, 3, and 7.");
    assert.deepEqual(Object.keys(questionRequest).sort(), ["blocks", "domain", "glossary", "kind", "mode", "selected", "topic"]);
    assert.doesNotMatch(JSON.stringify(questionRequest), /Their sum is 12|Divide by three|Correct answer/);
    await context.close();
    console.log("Immersion mocked AI: explain, simplify, translation, literal output, cache, network failure, and separate feedback passed");
  }
} finally {
  await browser.close();
}
