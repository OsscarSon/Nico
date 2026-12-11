import { smokeAnswerLabel, smokeCopy, smokeUi } from "./immersion-smoke-copy.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { basename, join } from "node:path";
import { chromium } from "playwright";
import ids from "../src/content/academy2/knowledge-ids.json" with { type: "json" };

const base = process.env.BASE_URL ?? "http://localhost:4173";
const screenshots =
  process.env.SCREENSHOT_DIR ?? "test-results/academy2-algorithms";
const browser = await chromium.launch();
const button = (root, name) => root.getByRole("button", { name, exact: true });
const lesson = (title) =>
  "/topics/" +
  ids.find((item) => item[1].endsWith("-algorithms") && item[3] === title)[0];
const algorithms = ids.filter((item) => item[1].endsWith("-algorithms"));
const bound = async (page) => {
  const [w, s] = await page.evaluate(() => [
    document.documentElement.clientWidth,
    document.documentElement.scrollWidth,
  ]);
  assert.ok(s <= w + 1, page.url() + " . " + s + " > " + w);
};
async function go(page, path) {
  await page.goto(base + "/#" + path);
  await page.locator("main h1").waitFor();
  await bound(page);
}
const opening = (page, title) =>
  page.locator("summary").filter({ hasText: title }).first().click();
const capture = async (page, name, width) => {
  if (width === 360) return;
  mkdirSync(screenshots, { recursive: true });
  await page.screenshot({
    path: join(screenshots, name + "-" + width + ".png"),
  });
};
function pythonAssets(context) {
  const assets = process.env.PYODIDE_ASSET_DIR;
  if (!assets) return;
  const types = {
    "pyodide.mjs": "text/javascript",
    "pyodide.asm.mjs": "text/javascript",
    "pyodide.asm.wasm": "application/wasm",
    "pyodide-lock.json": "application/json",
    "python_stdlib.zip": "application/zip",
  };
  return context.route(
    "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/**",
    (route) => {
      const file = basename(new URL(route.request().url()).pathname);
      return Object.hasOwn(types, file)
        ? route.fulfill({
            body: readFileSync(join(assets, file)),
            contentType: types[file],
            headers: { "access-control-allow-origin": "*" },
          })
        : route.abort();
    },
  );
}

try {
  for (const width of [1440, 390, 360]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 1440 ? 1000 : 850 },
      hasTouch: width < 800,
      acceptDownloads: true,
    });
    const page = await context.newPage(),
      errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await go(page, "/courses?phase=all");
    await page.locator('[data-course="foundation-algorithms"]').waitFor();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.locator('[data-course="foundation-algorithms"]').click();
    await page.getByRole("link", { name: /Start learning/ }).click();
    await page.locator(".p2-teaching h1").waitFor();
    for (const [title, slug] of [
      ["基础排序", "foundation"],
      ["Dijkstra", "intermediate"],
      ["网络流", "advanced"],
    ]) {
      await go(page, lesson(title));
      await page.locator(".p2-teaching .katex").first().waitFor();
      assert.equal(
        await page.getByRole("heading", { level: 1 }).textContent(),
        smokeCopy(page, title),
      );
      await capture(page, slug + "-lesson", width);
      await opening(page, smokeUi(page, "课内实验"));
      const arena = page.locator(".p2-arena");
      await button(arena, "Run algorithm").click();
      await arena.locator(".p2-transport").waitFor();
      const cursor = arena.getByRole("slider", { name: "Execution step" });
      await cursor.focus();
      await cursor.press("End");
      assert.equal(
        await arena.getByRole("heading", { name: "Finish execution" }).count(),
        1,
      );
      if (title === "基础排序")
        await button(arena, "Compare sorting on the same input").click();
      await bound(page);
    }

    await go(page, "/lab/algorithms?model=dijkstra");
    const arena = page.locator(".p2-arena");
    await arena.getByLabel("Weighted directed edges such as A>B:2").fill("A>B:-2,B>D:1");
    await button(arena, "Run algorithm").click();
    await arena
      .getByRole("alert")
      .getByText(/requires nonnegative edge weights/)
      .waitFor();
    await arena
      .getByLabel("Weighted directed edges such as A>B:2")
      .fill("A>B:10,A>C:2,C>B:1,B>D:4");
    await button(arena, "Run algorithm").click();
    const range = arena.getByRole("slider", { name: "Execution step" });
    await button(arena, "Next step").click();
    assert.equal(await range.inputValue(), "1");
    await button(arena, "Previous step").click();
    assert.equal(await range.inputValue(), "0");
    await arena.getByRole("combobox", { name: "Speed" }).selectOption("4");
    await button(arena, "Play").press("Enter");
    await button(arena, "Pause").click();
    await range.focus();
    await range.press("End");
    await arena.getByText("Step trace: A → C → B → D", { exact: true }).waitFor();
    assert.match(await arena.textContent(), /Result7/);
    await arena
      .locator(".p2-trace-frame")
      .evaluate((node) => node.scrollIntoView({ block: "center" }));
    await capture(page, "arena", width);
    await bound(page);
    const download = page.waitForEvent("download");
    await button(arena, "Save experiment report").click();
    assert.match(
      readFileSync(await (await download).path(), "utf8"),
      /Result: 7/,
    );

    await go(page, lesson("基础排序"));
    assert.equal(await button(page, smokeUi(page, "核验掌握")).isDisabled(), true);
    for (const [i, [label, answer]] of [
      ["概念与计算", "10"],
      ["应用", "是"],
      ["分析", "线性"],
    ].entries()) {
      const card = page.locator(".p2-exercises > form").nth(i);
      await card.getByLabel(smokeAnswerLabel(page, label)).fill(answer);
      await button(card, smokeUi(page, "检查答案")).click();
      await card.locator(".feedback.ok").waitFor();
    }
    await page.getByText(smokeUi(page, "已完成"), { exact: true }).first().waitFor();
    await page.getByLabel(smokeAnswerLabel(page, "独立迁移核验")).fill("6");
    await button(page, smokeUi(page, "核验掌握")).click();
    await page.getByText(smokeUi(page, "已掌握"), { exact: true }).first().waitFor();
    await button(page, "Bookmark topic").click();
    await button(page, smokeUi(page, "生成练习变式")).click();
    const variant = page.locator(".p2-exercises section form").first();
    const solve = async (form) => {
      const text = await form.locator("p").first().textContent();
      const input = /待排序列表为「([^」]+)」/.exec(text)?.[1] ?? /Input: ([-,0-9]+)/.exec(text)?.[1];
      assert.ok(input, text);
      await form.getByRole("textbox").fill(
        input
          .split(",")
          .map(Number)
          .sort((a, b) => a - b)
          .join(","),
      );
      await button(form, smokeUi(page, "提交答案")).click();
      await form.locator(".feedback.ok").waitFor();
    };
    await solve(variant);
    await button(page, smokeUi(page, "开启独立参数核验")).click();
    const verification = page.locator(".p2-exercises section form").nth(1);
    assert.notEqual(
      await verification.locator("p").first().textContent(),
      await variant.locator("p").first().textContent(),
    );
    await solve(verification);
    await bound(page);

    for (const [stage, expected] of [
      ["foundation", "两组"],
      ["intermediate", "Negative-cycle regression check"],
      ["advanced", "Overlapping match verification"],
    ]) {
      await go(page, "/projects/" + stage + "-algorithms");
      const save = button(page, "Save and download the Markdown report");
      assert.equal(await save.isDisabled(), true);
      if (stage === "foundation") {
        const input = page.getByLabel("Second set of integers");
        await input.fill("1,2,3,4");
        await button(page, "Run and verify project").click();
        await page
          .getByRole("alert")
          .getByText(/duplicate keys/)
          .waitFor();
        await input.fill("4,3,3,0");
      }
      await button(page, "Run and verify project").click();
      await page.getByRole("heading", { name: "Independent verification results" }).waitFor();
      if (stage === "foundation") {
        const pending = page.waitForEvent("download");
        await button(page, "Export trace player 1").click();
        const file = await pending;
        const folder = mkdtempSync(join(tmpdir(), "nico-project-"));
        const asset = join(folder, file.suggestedFilename());
        const replay = await context.newPage();
        try {
          await file.saveAs(asset);
          await replay.goto(pathToFileURL(asset).href);
          await button(replay, "Next").click();
          assert.match(
            await replay.locator("#frame").textContent(),
            /2 \/ \d+/,
          );
        } finally {
          await replay.close();
          rmSync(folder, { recursive: true, force: true });
        }
      } else
        await page
          .getByRole("heading", { name: expected, exact: true })
          .waitFor();
      if (stage === "advanced") {
        assert.equal(await save.isDisabled(), true);
        await button(page, "Run both benchmarks").click();
        await page.getByLabel("Measured benchmark results").waitFor();
        if (width === 1440 || width === 390)
          await capture(page, "advanced-project", width);
      }
      await page
        .getByLabel("My analysis")
        .fill(
          "两组输入使用相同的索引约定。只有可比较的单位才能对照，实测受到浏览器预热影响。",
        );
      const pending = page.waitForEvent("download");
      await save.click();
      const report = readFileSync(await (await pending).path(), "utf8");
      assert.match(report, /## Learner analysis/);
      assert.match(report, /Manual review rubric/);
      await page.getByText("Verifiable project evidence submitted", { exact: true }).waitFor();
      await bound(page);
    }
    await go(page, "/study?view=saved");
    await page
      .getByRole("link", { name: smokeCopy(lesson("基础排序"), "基础排序"), exact: true })
      .first()
      .waitFor();
    await page
      .locator("summary")
      .filter({ hasText: "Dijkstra shortest paths with nonnegative weights · Execution report" })
      .waitFor();
    await go(page, "/study");
    await page.getByRole("searchbox").fill("Dijkstra");
    await page
      .locator('a[href*="' + lesson("Dijkstra").split("/").at(-1) + '"]')
      .first()
      .waitFor();
    if (width === 390) {
      const topic = lesson("基础排序").split("/").at(-1);
      await go(page, lesson("基础排序"));
      await opening(page, /Personal notes/);
      await page
        .getByLabel("Notes for this topic")
        .fill("用重复键核查原始排序的稳定性。");
      await button(page, "Save note").click();
      await go(page, "/study?view=backup");
      const saved = page.waitForEvent("download");
      await button(page, "Export complete backup").click();
      const file = await (await saved).path();
      const backup = JSON.parse(readFileSync(file, "utf8"));
      assert.equal(
        backup.knowledge.records[topic].verification.lastCorrect,
        true,
      );
      assert.equal(
        Object.values(backup.knowledge.questionBank[topic]).length,
        2,
      );
      assert.match(backup.library.notes[topic].body, /重复键/);
      assert.ok(
        Object.values(backup.library.reports).some(
          (report) => report.kind === "experiment",
        ),
      );
      assert.equal(
        Object.values(backup.library.reports).filter(
          (report) => report.kind === "project",
        ).length,
        3,
      );
      const device = await browser.newContext({
        viewport: { width: 390, height: 850 },
      });
      const restored = await device.newPage();
      await go(restored, "/study?view=backup");
      await restored
        .getByLabel("Complete backup JSON file")
        .setInputFiles({
          name: "nico-p2.json",
          mimeType: "application/json",
          buffer: readFileSync(file),
        });
      await button(restored, "Confirm backup restore").click();
      await restored
        .getByRole("status")
        .filter({ hasText: "Learning backup merged successfully" })
        .waitFor();
      await go(restored, lesson("基础排序"));
      await restored.getByText(smokeUi(restored, "已掌握"), { exact: true }).first().waitFor();
      await opening(restored, /Personal notes/);
      assert.match(
        await restored.getByLabel("Notes for this topic").inputValue(),
        /重复键/,
      );
      await device.close();
      console.log(
        "PASS 390px · P2 掌握度、题库、笔记和四份报告随整站备份跨设备恢复",
      );
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      "PASS " + width + "px · 课时、竞技场、掌握核验、三个项目、下载与资料库",
    );
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  for (const [id, , , title] of algorithms) {
    await go(page, "/topics/" + id);
    await page.locator(".p2-teaching .katex").first().waitFor();
    assert.equal(
      await page.getByRole("heading", { level: 1 }).textContent(),
      smokeCopy(page, title),
    );
    await bound(page);
  }
  await page.close();
  console.log("PASS 390px · 60 个算法课时逐页打开、数学公式与响应布局");

  const py = await browser.newContext({
    viewport: { width: 390, height: 850 },
  });
  await pythonAssets(py);
  const editor = await py.newPage();
  await go(editor, lesson("二分搜索"));
  await opening(editor, /Open the Python programming task/);
  const task = editor.locator(".study-program");
  const scratch = task.locator(".cm-content");
  await scratch.fill("def solve(data, target):\n    return 0");
  await button(task, smokeUi(editor, "运行并检查代码")).click();
  await task
    .getByRole("status")
    .filter({ hasText: /left candidate|candidates on the left|does not match|differs|相等时保留左侧候选|不同/i })
    .last()
    .waitFor({ timeout: 100000 });
  await scratch.fill(
    "from bisect import bisect_left\ndef solve(data, target):\n    return bisect_left(data, target[0])",
  );
  await button(task, smokeUi(editor, "运行并检查代码")).click();
  await task
    .getByText(smokeUi(editor, "已通过 4 组运行核验。"), { exact: true })
    .waitFor({ timeout: 100000 });
  await opening(editor, /Compare two Python implementations/);
  const pair = editor
    .locator("details")
    .filter({
      has: editor
        .locator("summary")
        .filter({ hasText: /Compare two Python implementations/ }),
    })
    .first();
  await button(pair, "Run Python").first().click();
  await button(pair, "Run Python").nth(1).click();
  await pair
    .getByText("Both runs produced the same result.", { exact: true })
    .waitFor({ timeout: 100000 });
  await bound(editor);
  await py.close();
  console.log(
    "PASS Pyodide · 错解未通过、正确解 4 组用例、手写/标准库输出对照",
  );
  if (process.env.AI_BASE_URL) {
    const tutor = await browser.newPage();
    let payload;
    await tutor.route("**/api/p2-test", async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill({
        json: {
          ok: true,
          kind: "tutor",
          model: "本地测试替身",
          text: "先检查边权是否非负。",
        },
      });
    });
    await tutor.goto(process.env.AI_BASE_URL + "/#" + lesson("Dijkstra"));
    await opening(tutor, /AI study help/);
    await opening(tutor, /Lesson AI tutor/);
    await tutor.getByLabel("Help mode").selectOption("答题提示");
    await tutor.getByLabel("Your question").fill("我该怎样开始？");
    await button(tutor, "Ask the AI tutor").click();
    await tutor.getByText("先检查边权是否非负。", { exact: true }).waitFor();
    assert.match(payload.context, /实验目标：Dijkstra/);
    assert.match(payload.context, /例题条件与思路/);
    assert.match(payload.context, /练习题面/);
    assert.doesNotMatch(payload.context, /走 A,C,B,D/);
    await tutor.close();
    console.log("PASS AI · 公开算法例题与实验上下文经本地测试响应核验");
  }
} finally {
  await browser.close();
}
