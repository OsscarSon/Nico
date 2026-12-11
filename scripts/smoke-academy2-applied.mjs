import { smokeCopy, smokeTextContaining, smokeUi } from "./immersion-smoke-copy.mjs";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { chromium } from "playwright";
import topics from "../src/content/academy2/knowledge-ids.json" with { type: "json" };
import applied from "../src/content/academy2/applied/available.json" with { type: "json" };

const base = process.env.BASE_URL ?? "http://localhost:4173";
const screenshots =
  process.env.SCREENSHOT_DIR ?? "test-results/academy2-applied";
mkdirSync(screenshots, { recursive: true });
const browser = await chromium.launch();
const button = (page, name) => page.getByRole("button", { name, exact: true });
const heading = (page, name) =>
  page.getByRole("heading", { name, exact: true }).first();
async function go(page, route, title) {
  await page.goto(base + "/#" + route);
  if (title) await heading(page, smokeCopy(route, title)).waitFor();
  else await page.locator("main h1").first().waitFor();
}
async function fit(page) {
  const widths = await page.evaluate(() => ({
    body: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  assert.ok(
    widths.body <= widths.viewport + 1,
    JSON.stringify(widths) + " at " + page.url(),
  );
}
async function capture(page, name) {
  await page.screenshot({ path: join(screenshots, name + ".png") });
}
async function metric(page, label) {
  return (
    await page
      .getByText(label, { exact: true })
      .locator("..")
      .locator("dd")
      .textContent()
  )?.trim();
}
async function localPython(context) {
  if (!process.env.PYODIDE_ASSET_DIR) return;
  await context.route(
    "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/**",
    (route) => {
      const file = basename(new URL(route.request().url()).pathname);
      const path = join(process.env.PYODIDE_ASSET_DIR, file);
      if (!existsSync(path)) return route.abort();
      const contentType = file.endsWith(".wasm")
        ? "application/wasm"
        : /\.m?js$/.test(file)
          ? "text/javascript"
          : file.endsWith(".json")
            ? "application/json"
            : "application/octet-stream";
      return route.fulfill({
        path,
        contentType,
        headers: { "access-control-allow-origin": "*" },
      });
    },
  );
}

try {
  for (const width of [1440, 390, 360]) {
    const context = await browser.newContext({
      viewport: { width, height: width > 600 ? 1000 : 860 },
      hasTouch: width < 600,
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await go(page, "/courses?phase=all", "Course catalogue");
    assert.equal(await page.locator("[data-course]").count(), 30);
    assert.match(
      await page.locator("[data-course='foundation-applied']").textContent(),
      /14 topics available/,
    );
    assert.match(
      await page.locator("[data-course='intermediate-applied']").textContent(),
      /16 topics available/,
    );
    assert.match(
      await page.locator("[data-course='advanced-applied']").textContent(),
      /20 topics available/,
    );
    await fit(page);
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");

    const quantum = "k-74f74b2295b6";
    const quantumTitle = topics.find(([id]) => id === quantum)[3];
    await go(page, "/topics/" + quantum, quantumTitle);
    await page.locator(".katex").first().waitFor();
    await page.getByText(smokeUi(page, "打开课程实验"), { exact: true }).click();
    await button(page, "Run experiment").click();
    assert.equal(await metric(page, "Total probability"), "1");
    await page.getByRole("slider", { name: "Phase (degrees)" }).press("Home");
    await button(page, "Run experiment").click();
    assert.equal(await metric(page, "Probability of measuring 0"), "1");
    await fit(page);
    if (width !== 360) await capture(page, "quantum-" + width);

    await go(page, "/lab/ml?advanced=train-transformer", "Training a causal attention layer");
    await button(page, "Run experiment").click();
    const before = Number(await metric(page, "Baseline holdout loss")),
      after = Number(await metric(page, "Holdout loss after training"));
    assert.ok(after < before);
    await fit(page);
    if (width !== 360) await capture(page, "transformer-" + width);

    await go(page, "/settings", "Settings");
    await button(page, "Light").click();
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    const ai = page.getByRole("checkbox", { name: "Show AI shortcuts" });
    if (await ai.isChecked()) await ai.uncheck();
    await go(page, "/topics/" + quantum, quantumTitle);
    assert.equal(
      await page.getByText("AI study help", { exact: true }).count(),
      0,
    );
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    await fit(page);
    if (width === 390) await capture(page, "quantum-light-390");
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      "PASS " + width + "px · 30 门目录、量子课与实际训练、主题和关闭 AI",
    );
  }
  const context = await browser.newContext({
    viewport: { width: 390, height: 860 },
    acceptDownloads: true,
  });
  await localPython(context);
  const page = await context.newPage();
  const collision = "k-46fe981be8f5";
  const title = topics.find(([id]) => id === collision)[3];
  await go(page, "/topics/" + collision, title);
  await page.getByText(smokeUi(page, "打开课程实验"), { exact: true }).click();
  await button(page, "Run experiment").click();
  assert.equal(await metric(page, "Intersection area"), "2");
  await button(page, "Use this run as baseline").click();
  await page.getByLabel("Expected direction").selectOption("down");
  await page.getByRole("slider", { name: "Moving box x-coordinate" }).press("Home");
  await button(page, "Run experiment").click();
  await page
    .getByRole("status")
    .filter({ hasText: /Prediction matched/ })
    .waitFor();
  const draft = page.waitForEvent("download");
  await button(page, "Save and download report").click();
  assert.match(readFileSync(await (await draft).path(), "utf8"), /Intersection area/);

  const reasoning = page
    .locator("details")
    .filter({ has: page.getByText(smokeUi(page, "结构化推理与独立变式"), { exact: true }) });
  await reasoning.locator("summary").click();
  await button(reasoning, "Try another reasoning variant").click();
  for (const [name, value] of [
    ["Horizontal overlap", "2"],
    ["Vertical overlap", "3"],
    ["Intersection area", "6"],
  ]) {
    await reasoning.getByLabel(name, { exact: true }).fill(value);
    const step = button(reasoning, smokeUi(page, "核对本步"));
    if (await step.count()) await step.click();
  }
  await button(reasoning, smokeUi(page, "提交答案")).click();
  await reasoning.getByText(smokeTextContaining(page, "把第二个矩形的左边界")).waitFor();
  await page.getByText(smokeUi(page, "Python 判题与种子变式"), { exact: true }).click();
  await button(page, smokeUi(page, "换一组核验数据")).click();
  await page
    .locator(".study-program .cm-content")
    .fill(
      "def intersection_area(a, b):\n    return max(0,min(a[0]+a[2],b[0]+b[2])-max(a[0],b[0]))*max(0,min(a[1]+a[3],b[1]+b[3])-max(a[1],b[1]))",
    );
  await button(page, smokeUi(page, "运行并检查代码")).click();
  await page
    .getByText(smokeUi(page, "已通过 6 组运行核验。"), { exact: true })
    .waitFor({ timeout: 90_000 });

  await go(page, "/projects/advanced-applied", "Study localization, perception, and path planning");
  assert.ok(await button(page, "Save and download the report").isDisabled());
  await fit(page);
  await capture(page, "applied-project-390");
  await go(page, "/projects/advanced-security");
  await heading(page, "Complete the code deliverable locally").waitFor();
  await page
    .getByText("python projects/p4/verify.py --only paper", { exact: true })
    .waitFor();

  await go(
    page,
    "/lab/research?advanced=research-permutation",
    "Exact randomization test",
  );
  await button(page, "Run experiment").click();
  assert.equal(await metric(page, "Exact two-sided p-value"), "0.1");
  const standalone = page.waitForEvent("download");
  await button(page, "Save and download report").click();
  await standalone;

  await go(page, "/study?view=backup");
  const backup = page.waitForEvent("download");
  await button(page, "Export complete backup").click();
  const file = await (await backup).path();
  const contents = JSON.parse(readFileSync(file, "utf8"));
  assert.ok(
    Object.values(contents.library.reports).some(
      (report) =>
        report.topic === collision && report.markdown.includes("Intersection area"),
    ),
  );
  assert.ok(
    Object.values(contents.knowledge.questionBank[collision]).some(
      (value) => value.lastCorrect,
    ),
  );
  const fresh = await browser.newContext({
    viewport: { width: 390, height: 860 },
  });
  const restored = await fresh.newPage();
  await go(restored, "/study?view=backup");
  await restored.getByLabel("Complete backup JSON file").setInputFiles(file);
  await button(restored, "Confirm backup restore").click();
  await restored
    .getByRole("status")
    .filter({ hasText: "Learning backup merged successfully" })
    .waitFor();
  await go(restored, "/study?view=saved");
  const recoveredReport = restored
    .locator("summary")
    .filter({ hasText: /Do these rectangles overlap\? · Experiment/ });
  await recoveredReport.waitFor();
  await recoveredReport.click();
  await recoveredReport
    .locator("..")
    .getByRole("link", { name: /Open related material/ })
    .click();
  await heading(restored, smokeCopy(restored, title)).waitFor();
  await go(restored, "/study?view=saved");
  const recoveredLab = restored
    .locator("summary")
    .filter({ hasText: /Exact randomization test · Experiment/ });
  await recoveredLab.click();
  await recoveredLab
    .locator("..")
    .getByRole("link", { name: /Open related material/ })
    .click();
  await heading(restored, "Exact randomization test").waitFor();
  await fresh.close();
  console.log("PASS · 对照预测、报告、结构化评分、真实 Python、项目和备份恢复");

  const courses = [...new Set(topics.map(([, course]) => course))];
  for (const course of courses) {
    await go(page, "/courses/" + course);
    await fit(page);
    assert.equal(
      await page.getByText("Course not found", { exact: true }).count(),
      0,
    );
  }
  for (const [id, , , topicTitle] of topics) {
    await go(
      page,
      "/topics/" + id,
      applied.includes(id) ? topicTitle : undefined,
    );
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          window.requestAnimationFrame(() =>
            window.requestAnimationFrame(resolve),
          ),
        ),
    );
    await fit(page);
    assert.equal(
      await page.getByText("This topic is not yet available", { exact: true }).count(),
      0,
      id,
    );
  }
  console.log(
    "PASS 390px · " +
      courses.length +
      " 门课程和 " +
      topics.length +
      " 个知识点路径逐一打开",
  );
  await context.close();
} finally {
  await browser.close();
}
