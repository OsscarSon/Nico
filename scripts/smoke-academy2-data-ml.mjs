import { smokeAnswerLabel, smokeCopy, smokeUi } from "./immersion-smoke-copy.mjs";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { Buffer } from "node:buffer";
import { basename, join } from "node:path";
import { chromium } from "playwright";
import ids from "../src/content/academy2/knowledge-ids.json" with { type: "json" };

const base = process.env.BASE_URL ?? "http://localhost:4173";
const shots = process.env.SCREENSHOT_DIR ?? "test-results/academy2-data-ml";
const browser = await chromium.launch();
const button = (node, name) => node.getByRole("button", { name, exact: true });
const headings = (node, name) =>
  node.getByRole("heading", { name, exact: true });
const details = (node, name) =>
  node.locator("summary").filter({ hasText: name }).first();
const route = async (page, path) => {
  await page.goto(base + "/#" + path);
  await page.locator("main h1").waitFor();
};
const fit = async (page) => {
  const sizes = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    vw: document.documentElement.clientWidth,
    overflow: [...document.querySelectorAll("main > .a2-page > *")]
      .filter(
        (e) =>
          e.getBoundingClientRect().right >
          document.documentElement.clientWidth + 1,
      )
      .map((e) => e.className),
  }));
  assert.ok(
    sizes.scroll <= sizes.vw + 1,
    JSON.stringify(sizes) + " " + page.url(),
  );
};
const capture = async (page, name, width) => {
  if (width === 360) return;
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: join(shots, name + "-" + width + ".png") });
};
const focusShot = async (page, selector, name, width) => {
  const locator = page.locator(selector).first();
  await locator.waitFor();
  await locator.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await capture(page, name, width);
};
const analysis =
  "先核查实际观测范围和有效样本。图表由可复现工作区产生，指标只描述当前分割，额外采样和独立验证仍有必要。";
function mime(file) {
  if (file.endsWith(".wasm")) return "application/wasm";
  if (file.endsWith(".mjs") || file.endsWith(".js")) return "text/javascript";
  if (file.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}
async function localPython(context) {
  const assets = process.env.PYODIDE_ASSET_DIR;
  if (!assets) return;
  await context.route(
    "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/**",
    (route) => {
      const asset = basename(new URL(route.request().url()).pathname),
        path = join(assets, asset);
      if (!existsSync(path) || !statSync(path).isFile()) return route.abort();
      return route.fulfill({
        path,
        contentType: mime(asset),
        headers: { "access-control-allow-origin": "*" },
      });
    },
  );
}
async function runSQL(page, code, cell = 0) {
  const node = page.locator(".p3-notebook-cell").nth(cell);
  await node.getByRole("textbox").fill(code);
  await button(node, "Run SQL").click();
  return node;
}
async function saveProject(page) {
  const save = button(page, "Save and download the project report");
  await page.getByLabel("Research interpretation and limitations").fill(analysis);
  const pending = page.waitForEvent("download");
  await save.click();
  const output = readFileSync(await (await pending).path(), "utf8");
  assert.match(output, /Analysis and limitations/);
  await page.getByText("Verifiable project evidence submitted", { exact: true }).waitFor();
  return output;
}

try {
  for (const width of [1440, 390, 360]) {
    const ctx = await browser.newContext({
      viewport: { width, height: width > 600 ? 1000 : 850 },
      hasTouch: width < 600,
      acceptDownloads: true,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await route(page, "/courses?phase=all");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.locator('[data-course="foundation-data-science"]').click();
    await headings(page, "Data Literacy & Analysis").waitFor();
    await page.getByRole("link", { name: /Start learning/ }).click();
    await page.locator(".p3-lesson h1").waitFor();
    await route(page, "/topics/k-988b00ef49ec");
    await headings(page, "CSV").waitFor();
    await fit(page);
    await capture(page, "foundation-data-lesson", width);
    for (const [i, [question, value]] of [
      ["概念核查", "否"],
      ["动手计算", "检查"],
      ["分析", "否"],
      ["迁移核验", "2"],
    ].entries()) {
      const form = page.locator("#reading-practice > form").nth(i);
      await form.getByLabel(smokeAnswerLabel(page, question)).fill(value);
      await form.getByRole("button").click();
      await form.locator(".feedback.ok").waitFor();
    }
    await page.getByText(smokeUi(page, "已掌握"), { exact: true }).waitFor();
    await button(page, "Bookmark topic").click();
    await route(page, "/topics/k-092fc4770111");
    await page.locator(".p3-lesson .katex").first().waitFor();
    await fit(page);
    await capture(page, "intermediate-ai-lesson", width);
    await route(page, "/topics/k-80f569c6910d");
    await page.getByRole("link", { name: smokeUi(page, "打开原版互动课 ↗"), exact: true }).waitFor();
    await capture(page, "foundation-ai-lesson", width);
    await route(page, "/topics/k-2ba5eb019fed");
    await headings(page, smokeCopy(page, "窗口函数")).waitFor();
    await capture(page, "intermediate-data-lesson", width);
    await route(page, "/lab/data?experiment=missing");
    await button(page, "Use Air Quality").waitFor();
    await details(page, "Missing values and summary statistics").click();
    const missing = page.getByRole("table", { name: "Column summaries" });
    assert.match(
      await missing.getByRole("row").nth(1).textContent(),
      /ozone.*37/,
    );
    await page.getByLabel("Column to edit").selectOption("ozone");
    await page.getByLabel("Cleaning operation").selectOption("median");
    await button(page, "Apply cleaning operation").click();
    assert.match(
      await page
        .getByRole("table", { name: "Data preview" })
        .locator("caption")
        .textContent(),
      /153 rows/,
    );
    await button(page, "Undo last operation").click();
    await page.getByLabel("Chart type").selectOption("heatmap");
    await page.getByRole("img", { name: "Pearson correlation matrix" }).waitFor();
    await focusShot(
      page,
      width < 600 ? ".p3-grid .p3-card:nth-child(2)" : ".p3-grid",
      "data-studio",
      width,
    );
    await fit(page);
    if (width < 600) {
      const region = page.getByRole("region", {
        name: "Column summaries, scrollable horizontally",
      });
      await region.focus();
      await page.keyboard.press("ArrowRight");
      await page.waitForFunction(() => document.activeElement?.scrollLeft > 0);
    }
    const cell = await runSQL(page, "SELECT no_such_column FROM dataset");
    await page
      .getByRole("alert")
      .filter({ hasText: /no such column/ })
      .first()
      .waitFor();
    await runSQL(
      page,
      "SELECT COUNT(*) AS days, COUNT(ozone) AS observed FROM dataset",
    );
    const sql = cell.getByRole("table", { name: "SQL result 1" });
    await sql.locator("tbody td").last().waitFor();
    assert.deepEqual(await sql.locator("tbody td").allTextContents(), [
      "153",
      "116",
    ]);
    const dbEvent = page.waitForEvent("download");
    await button(cell, "Export SQLite database").click();
    assert.equal(
      readFileSync(await (await dbEvent).path())
        .subarray(0, 15)
        .toString(),
      "SQLite format 3",
    );
    await details(page, "Compare full scan and index").click();
    await button(page, "Measure query performance").click();
    await page.getByText(/USING COVERING INDEX/).waitFor();
    if (width === 390) {
      await details(page, "Import CSV or JSON").click();
      await page.getByLabel("Choose data file").setInputFiles({
        name: "sample.csv",
        mimeType: "text/csv",
        buffer: Buffer.from("id,value\n001,4\n002,\n"),
      });
      await page
        .getByRole("table", { name: "Data preview" })
        .getByText("001", { exact: true })
        .waitFor();
      await page.getByLabel("Choose data file").setInputFiles({
        name: "sample.json",
        mimeType: "application/json",
        buffer: Buffer.from(
          '[{"id":"009","value":8},{"id":"010","value":null}]',
        ),
      });
      await page
        .getByRole("table", { name: "Data preview" })
        .getByText("009", { exact: true })
        .waitFor();
      await details(page, "Save and restore workspace").click();
      await page.getByLabel("Workspace name").fill("跨设备数据示例");
      await button(page, "Save workspace").click();
      await page
        .getByText("Workspace saved to your learning backup.", { exact: true })
        .waitFor();
    }
    await route(page, "/lab/ml");
    await page.getByLabel(/Custom prediction input/).fill("5,1.7");
    await button(page, "Train and predict").click();
    await headings(page, "Validation metrics").waitFor();
    await page.getByText("Uses the full-batch cross-entropy gradient with an L2 penalty.", { exact: true }).waitFor();
    await page.getByText(/Prediction for custom input/).waitFor();
    await button(page, "Train comparison model").click();
    await headings(page, "CART decision tree · Same validation set").waitFor();
    await button(page, "Show holdout test results").click();
    await page.getByRole("table", { name: "Confusion matrix" }).waitFor();
    const counts = await page
      .getByRole("table", { name: "Confusion matrix" })
      .locator("td")
      .allTextContents();
    assert.equal(
      counts.map(Number).reduce((a, b) => a + b, 0),
      30,
    );
    await page.getByRole("img", { name: "Decision boundary and test observations" }).waitFor();
    await focusShot(
      page,
      width < 600 ? ".p3-ml-grid .p3-card:nth-child(2)" : ".p3-ml-grid",
      "ml-playground",
      width,
    );
    await fit(page);
    if (width === 390) {
      await details(page, "Save and restore workspace").click();
      await page.getByLabel("Workspace name").fill("跨设备 Iris 配置");
      await button(page, "Save workspace").click();
      await page
        .getByText("Workspace saved to your learning backup.", { exact: true })
        .waitFor();
      await route(page, "/study?view=backup");
      const exported = page.waitForEvent("download");
      await button(page, "Export complete backup").click();
      const bytes = readFileSync(await (await exported).path()),
        file = JSON.parse(bytes.toString());
      assert.equal(
        file.knowledge.records["k-988b00ef49ec"].verification.lastCorrect,
        true,
      );
      assert.equal(Object.values(file.library.workspaces).length, 2);
      const restored = await browser.newContext({
        viewport: { width, height: 850 },
      });
      const device = await restored.newPage();
      await route(device, "/study?view=backup");
      await device.getByLabel("Complete backup JSON file").setInputFiles({
        name: "p3.json",
        mimeType: "application/json",
        buffer: bytes,
      });
      await button(device, "Confirm backup restore").click();
      await device.getByText(/Learning backup merged successfully/).waitFor();
      await route(device, "/lab/data");
      await details(device, "Save and restore workspace").click();
      const saved = device.getByLabel("Saved version");
      await saved.selectOption({ index: 1 });
      await button(device, "Restore workspace").click();
      await device
        .getByRole("table", { name: "Data preview" })
        .getByText("009", { exact: true })
        .waitFor();
      await route(device, "/lab/ml");
      await details(device, "Save and restore workspace").click();
      await device.getByLabel("Saved version").selectOption({ index: 1 });
      await button(device, "Restore workspace").click();
      await button(device, "Train and predict").click();
      await headings(device, "Validation metrics").waitFor();
      await restored.close();
    }
    assert.deepEqual(errors, []);
    await ctx.close();
    console.log(
      "PASS " +
        width +
        "px · 四门课入口、掌握判分、SQL、数据图、真实模型预测与留出评估",
    );
  }

  const ctx = await browser.newContext({
    viewport: { width: 390, height: 850 },
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const courses = new Set([
    "foundation-data-science",
    "intermediate-data-science",
    "foundation-ai",
    "intermediate-ai",
  ]);
  for (const [id, , , title] of ids.filter((row) => courses.has(row[1]))) {
    await route(page, "/topics/" + id);
    await headings(page, smokeCopy(page, title)).waitFor();
    await page.locator(".p3-lesson #reading-theory").waitFor();
    await fit(page);
  }
  console.log("PASS 390px · 87 个知识点逐页打开并检查布局");
  await route(page, "/projects/foundation-data-science");
  assert.equal(await button(page, "Save and download the project report").isDisabled(), true);
  await page.getByLabel("Column to edit").selectOption("ozone");
  await page.getByLabel("Cleaning operation").selectOption("median");
  await button(page, "Apply cleaning operation").click();
  await button(page, "Record this chart").click();
  await page.getByLabel("Chart type").selectOption("histogram");
  await button(page, "Record this chart").click();
  await details(page, "Group and pivot summaries").click();
  await button(page, "Summarize by group").click();
  await saveProject(page);
  await route(page, "/projects/intermediate-data-science");
  await button(page, "Run SQL").click();
  await page.getByRole("table", { name: "SQL result 1" }).waitFor();
  await saveProject(page);
  await route(page, "/projects/foundation-ai");
  await button(page, "Train and predict").click();
  await headings(page, "Validation metrics").waitFor();
  await button(page, "Evaluate document assistant").click();
  await headings(page, "Fixed test cases passed 4/4").waitFor();
  assert.match(await saveProject(page), /Uses the full-batch cross-entropy gradient with an L2 penalty/);
  await route(page, "/projects/intermediate-ai");
  await button(page, "Train and predict").click();
  await headings(page, "Validation metrics").waitFor();
  await button(page, "Train comparison model").click();
  await headings(page, "CART decision tree · Same validation set").waitFor();
  await saveProject(page);
  await fit(page);
  console.log("PASS 四个实践项目均由真实输出解锁，报告下载和学习记录成功");

  await route(page, "/lab/ml?experiment=kmeans");
  await button(page, "Train and predict").click();
  await page.getByRole("img", { name: "Clusters and noise" }).waitFor();
  await page.getByText(/Lloyd's algorithm keeps the old center/).waitFor();
  await fit(page);
  await route(page, "/lab/ml?experiment=linear");
  await button(page, "Train and predict").click();
  await page.getByText("RMSE", { exact: true }).first().waitFor();
  await button(page, "Show holdout test results").click();
  await page.getByRole("img", { name: "Actual values and model predictions" }).waitFor();
  await route(page, "/lab/ml?experiment=astar");
  await button(page, "Run experiment").click();
  await page.getByText(/Shortest path: 10 steps/).waitFor();
  await ctx.close();
  console.log("PASS 聚类、线性回归和 A* 网格搜索");
  const py = await browser.newContext({
    viewport: { width: 390, height: 850 },
  });
  await localPython(py);
  const notebook = await py.newPage();
  for (const [scenario, expected] of [
    ["numpy", /3\.758/],
    ["pandas", /setosa.*1\.462/],
    ["polars", /Polars 1\.462/],
    ["matplotlib", /\[1\.0, 1\.74/],
    ["seaborn", /versicolor/],
  ]) {
    await route(notebook, "/lab/data?experiment=" + scenario);
    const cell = notebook.locator(".p3-notebook-cell").nth(1);
    await details(cell, "Open Python editor").click();
    await button(cell, "Run Python").click();
    const output = cell.locator("pre[role=status]");
    await output.waitFor({ timeout: 110000 });
    assert.match(
      await output.textContent(),
      expected,
      scenario + " 浏览器运行输出",
    );
  }
  await route(notebook, "/topics/k-8e3c17ec3572");
  await details(notebook, "Compare Python from scratch with a library").click();
  const pair = notebook.locator(".p3-code");
  await button(pair, "Run Python").first().click();
  const scratchOutput = pair.locator("pre[role=status]").first();
  await scratchOutput.waitFor({ timeout: 105000 });
  assert.match(await scratchOutput.textContent(), /^7/);
  await button(pair, "Run Python").nth(1).click();
  await pair
    .getByText("Both runs produced the same result.", { exact: true })
    .waitFor({ timeout: 110000 });
  await details(notebook, "Open the Python assessment").click();
  const program = notebook.locator(".study-program");
  await program
    .locator(".cm-content")
    .fill(
      "def predict_line(x,y,query):\n    center=sum(x)/len(x)\n    avg=sum(y)/len(y)\n    slope=sum((a-center)*(b-avg) for a,b in zip(x,y))/sum((a-center)**2 for a in x)\n    return avg+slope*(query[0]-center)",
    );
  await button(program, smokeUi(notebook, "运行并检查代码")).click();
  await program
    .getByText(smokeUi(notebook, "已通过 4 组运行核验。"), { exact: true })
    .waitFor({ timeout: 60000 });
  await py.close();
  console.log(
    "PASS 浏览器实际执行 NumPy、Pandas、Polars、Seaborn 和 scikit-learn，并完成自动判题",
  );
  if (process.env.AI_BASE_URL) {
    const tutor = await browser.newPage();
    let sent;
    await tutor.route("**/api/p3-test", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({
        json: {
          ok: true,
          kind: "tutor",
          model: "本地测试替身",
          text: "从训练样本的中心化计算开始。",
        },
      });
    });
    await tutor.goto(
      process.env.AI_BASE_URL +
        "/#/lab/ml?experiment=linear&from=k-8e3c17ec3572",
    );
    await details(tutor, "AI help for this experiment").click();
    await tutor.getByLabel("Help mode").selectOption("答题提示");
    await tutor.getByLabel("Your question").fill("怎样开始最小二乘推导？");
    await button(tutor, "Ask the AI tutor").click();
    await tutor
      .getByText("从训练样本的中心化计算开始。", { exact: true })
      .waitFor();
    assert.match(sent.lessonTitle, /Linear regression/i);
    assert.match(sent.context, /实验目标：ML Playground/);
    assert.match(sent.context, /练习题面/);
    assert.doesNotMatch(sent.context, /训练样本的中心化计算开始/);
    await tutor.close();
    console.log("PASS AI 导师使用公开课材与实验目标，本地测试响应正常显示");
  }
} finally {
  await browser.close();
}
