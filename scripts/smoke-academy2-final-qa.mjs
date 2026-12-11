import { smokeCopy, smokeTextContaining, smokeUi } from "./immersion-smoke-copy.mjs";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { serveCachedPython } from "./smoke-python-assets.mjs";

const site = process.env.BASE_URL ?? "http://localhost:4173";
const output = process.env.SCREENSHOT_DIR ?? "test-results/academy2-final-qa";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch();
const button = (item, name) => item.getByRole("button", { name, exact: true });
async function fit(page) {
  assert.ok(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth + 1,
    ),
    page.url(),
  );
}
try {
  for (const width of [1440, 390, 360]) {
    const context = await browser.newContext({
      viewport: { width, height: width > 500 ? 980 : 850 },
      hasTouch: width < 500,
    });
    if (width === 390) await serveCachedPython(context);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(site + "/#/topics/k-c47d7505d81e");
    await page
      .getByRole("heading", { name: smokeCopy(page, "实验功效"), exact: true, level: 1 })
      .waitFor();
    await page
      .getByRole("heading", {
        name: smokeCopy(page, "用众数附近的概率计算极端上尾"),
        exact: true,
      })
      .waitFor();
    if (width === 1440)
      await page
        .getByRole("heading", {
          name: smokeCopy(page, "用众数附近的概率计算极端上尾"),
          exact: true,
        })
        .scrollIntoViewIfNeeded();
    if (width === 1440)
      await page.screenshot({ path: join(output, "stable-binomial-1440.png") });
    const panel = page
      .locator("details")
      .filter({ has: page.getByText(smokeUi(page, "结构化推理与独立变式"), { exact: true }) });
    await panel.locator("summary").click();
    await panel.getByLabel(smokeCopy(page, "X≥3 在零假设的概率"), { exact: true }).fill("1/16");
    await button(panel, smokeUi(page, "核对本步")).click();
    await panel.getByRole("status").filter({ hasText: "(4+1)/16" }).waitFor();
    for (const [label, answer] of [
      ["X≥3 在零假设的概率", "5/16"],
      ["允许的最小 k", "4"],
      ["实际第一类错误", "1/16"],
      ["功效", "81/256"],
    ]) {
      const field = panel.getByLabel(smokeCopy(page, label), { exact: true });
      await field.fill(answer);
      const step = button(panel, smokeUi(page, "核对本步"));
      if (await step.count()) await step.click();
    }
    await button(panel, smokeUi(page, "提交答案")).click();
    await panel
      .getByRole("status")
      .filter({ hasText: smokeTextContaining(page, "实际第一类错误可以小于") })
      .waitFor();
    await fit(page);
    if (width === 390)
      await page.screenshot({ path: join(output, "power-structured-390.png") });
    if (width === 390) {
      await page.getByText(smokeUi(page, "Python 判题与种子变式"), { exact: true }).click();
      await button(page, smokeUi(page, "换一组核验数据")).click();
      await page
        .locator(".study-program .cm-content")
        .fill(
          "from math import comb\ndef fair_right_tail(counts):\n    n,k=counts\n    return sum(comb(n,i) for i in range(k,n+1))/2**n",
        );
      await button(page, smokeUi(page, "运行并检查代码")).click();
      await page
        .getByText(smokeUi(page, "已通过 6 组运行核验。"), { exact: true })
        .waitFor({ timeout: 90_000 });
      await page.reload();
      await page.getByText(smokeUi(page, "结构化推理与独立变式"), { exact: true }).click();
      await page
        .getByText(smokeUi(page, "已答对"))
        .first()
        .waitFor();
    }
    await page.goto(site + "/#/lab/research?advanced=research-permutation");
    await page
      .getByRole("heading", { name: "Exact randomization test", exact: true })
      .waitFor();
    await page
      .getByLabel("Enter readings. The first n belong to group A.")
      .fill("1e-12 2e-12 9e-12 10e-12");
    await page.getByRole("slider", { name: "Group A sample size" }).press("Home");
    await button(page, "Run experiment").click();
    assert.equal(
      await page
        .getByText("Exact two-sided p-value", { exact: true })
        .locator("..")
        .locator("dd")
        .textContent(),
      "0.3333333",
    );
    await fit(page);

    await page.goto(site + "/#/topics/k-597e14981a0f");
    await page.getByRole("heading", { name: smokeCopy(page, "从零点分布推导插值余项") }).waitFor();
    await page.getByText(smokeUi(page, "Python 判题与种子变式"), { exact: true }).click();
    await page.getByText(smokeTextContaining(page, "根据互异节点 nodes")).first().waitFor();
    if (width === 390) {
      await button(page, smokeUi(page, "换一组核验数据")).click();
      await page.locator(".study-program .cm-content").fill(
        "from math import prod\ndef interpolate_value(nodes, values, query):\n    x=query[0]\n    return sum(y*prod((x-z)/(u-z) for j,z in enumerate(nodes) if j!=i) for i,(u,y) in enumerate(zip(nodes,values)))",
      );
      await button(page, smokeUi(page, "运行并检查代码")).click();
      await page.getByText(smokeUi(page, "已通过 6 组运行核验。"), { exact: true }).waitFor({ timeout: 90_000 });
    }
    await fit(page);

    await page.goto(site + "/#/topics/k-11a0fefaed56");
    await page.getByRole("heading", { name: smokeCopy(page, "在 ON 过滤与在 WHERE 过滤的结果") }).waitFor();
    const joinPanel = page.locator("details").filter({
      has: page.getByText(smokeUi(page, "结构化推理练习"), { exact: true }),
    });
    await joinPanel.locator("summary").click();
    await joinPanel.getByLabel(smokeCopy(page, "ON 版本输出行数"), { exact: true }).fill("2");
    await button(joinPanel, smokeUi(page, "核对本步")).click();
    await joinPanel.getByRole("status").filter({ hasText: smokeTextContaining(page, "订单 2 和 3") }).waitFor();
    for (const [label, answer] of [
      ["ON 版本输出行数", "4"],
      ["ON 版本 COUNT(支付 ID)", "2"],
      ["WHERE 版本输出行数", "2"],
    ]) {
      await joinPanel.getByLabel(smokeCopy(page, label), { exact: true }).fill(answer);
      const step = button(joinPanel, smokeUi(page, "核对本步"));
      if (await step.count()) await step.click();
    }
    await button(joinPanel, smokeUi(page, "提交答案")).click();
    await joinPanel.getByRole("status").filter({ hasText: smokeTextContaining(page, "不会自动去重") }).waitFor();
    await fit(page);
    if (width === 390) {
      await page.screenshot({ path: join(output, "join-reasoning-390.png") });
    }

    await page.goto(site + "/#/topics/k-bfa7cb28f42b");
    await page.getByRole("heading", { name: smokeCopy(page, "指数只落在覆盖预算上") }).waitFor();
    await fit(page);

    await page.goto(site + "/#/topics/k-4c987da02542");
    const elbo = page.getByRole("heading", { name: smokeCopy(page, "从边缘似然推导 ELBO，并验算一个高斯解码器") });
    await elbo.waitFor();
    await fit(page);
    if (width === 1440) {
      await elbo.scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(output, "vae-elbo-1440.png") });
    }

    await page.goto(site + "/#/topics/k-40a5551cd1da");
    await page.getByRole("heading", { name: smokeCopy(page, "从成功率不等式推导整数错误预算") }).waitFor();
    await page.getByText(smokeUi(page, "结构化推理与独立变式"), { exact: true }).click();
    await page.getByText(smokeTextContaining(page, "这批有效请求为 1250 个")).waitFor();
    await page.getByText(smokeTextContaining(page, "在 20,000 次请求上")).waitFor();
    await fit(page);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      "PASS " + width + "px · 二项功效、插值、SQL 连接、参数化算法、随机化检验、VAE 与 SLO",
    );
  }
} finally {
  await browser.close();
}
