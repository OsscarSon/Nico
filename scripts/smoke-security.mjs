import { legacySmokeMatch, legacySmokeUi } from "./immersion-smoke-copy.mjs";
// User-visible interactions only. One full 390px course flow; focused 1440/360px labs.
// Exactly six review screenshots by default. No progress injection, eval-to-solve or live credentials/URLs.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const OUT = process.env.SCREENSHOT_DIR ?? "test-results/security";
mkdirSync(OUT, { recursive: true });
const ids = ["a18-passwords", "a19-phishing", "a20-least-privilege"];
const answers = [[1, 0, 2], [2, 0, 1], [0, 1, 2]], transfers = [1, 1, 5];
const browser = await chromium.launch(), failures = []; let checks = 0;
function check(name, ok) { checks++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures.push(name); }
const button = (p, name) => p.getByRole("button", { name: legacySmokeMatch(p, name), exact: true });
const click = (p, name) => button(p, name).click();
const next = p => button(p, "下一步");
const select = (p, label, value) => p.getByRole("combobox", { name: label, exact: true }).selectOption(value);
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
async function calc(p, label) { await click(p, label); await button(p, label).waitFor(); await p.waitForFunction(() => !document.querySelector('.password-lab fieldset')?.disabled); }
async function checked(p, task, label, width, course) {
  await click(p, "Check task"); const action = task === 2 ? "Finish challenge" : "Next task";
  check(`${label}实际状态通过`, await button(p, action).isEnabled()); check(`${label}无横向溢出`, !(await overflow(p)));
  if (task === 2 && width !== 360) {
    // Actual viewport with navigation; show the operative evidence rather than an enormous stitched lab.
    const target = p.getByLabel(course === 0 ? "Derived verifier record" : course === 1 ? "Inspected message evidence" : "Current note contents");
    await target.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await p.screenshot({ path: `${OUT}/${ids[course]}-${width}.png` });
  }
  await click(p, action);
}
async function empty(p, task, label) { await click(p, "Check task"); check(`${label}空操作不通过`, await button(p, task === 2 ? "Finish challenge" : "Next task").isDisabled()); }
async function passwords(p, width) {
  const label = `${width}/A18`;
  await empty(p, 0, label);
  await calc(p, "Derive and enroll the current sample"); await select(p, "Demo account", "photos"); await select(p, "Demo salt", "B"); await calc(p, "Derive and enroll the current sample");
  await select(p, "Public login candidate", "long"); await calc(p, "Re-derive and verify candidate"); check(`${label}错误派生拒绝`, (await p.getByLabel("Demo sign-in status").innerText()).includes("Password mismatch"));
  await select(p, "Public login candidate", "reused"); await calc(p, "Re-derive and verify candidate");
  const verifier = p.getByLabel("Derived verifier record");
  const saltB = await verifier.innerText();
  const [saltBytesB, digestB] = await verifier.locator("code").allTextContents(); await select(p, "Demo account", "mail"); check(`${label}同一口令不同Salt的实际记录不同`, (await p.getByLabel("Derived verifier record").innerText()) !== saltB);
  const [saltBytesA, digestA] = await verifier.locator("code").allTextContents();
  check(`${label}保留真实盐与派生字节`, /^[a-f0-9]{32}$/.test(saltBytesA) && /^[a-f0-9]{32}$/.test(saltBytesB) && saltBytesA !== saltBytesB && /^[a-f0-9]{64}$/.test(digestA) && /^[a-f0-9]{64}$/.test(digestB) && digestA !== digestB);
  await checked(p, 0, label, width, 0); await empty(p, 1, label);
  await p.getByRole("checkbox", { name: "Enable the demo vault", exact: true }).check();
  for (const [account, sample] of [["mail", "managerA"], ["photos", "managerB"]]) {
    await select(p, "Demo account", account); await select(p, "Public sample to enroll", sample); await calc(p, "Derive and enroll the current sample"); await click(p, "Save current record to demo vault");
  }
  await checked(p, 1, label, width, 0); await empty(p, 2, label);
  for (const account of ["mail", "photos"]) { await select(p, "Demo account", account); await p.getByRole("checkbox", { name: "Register demo MFA for this account", exact: true }).check(); await select(p, "Recovery material location", "offline"); }
  await select(p, "Public login candidate", "managerB"); await calc(p, "Re-derive and verify candidate");
  check(`${label}正确口令仍等待因子`, (await p.getByLabel("Demo sign-in status").innerText()).includes("Waiting for the second factor"));
  await click(p, "Present an unrecognized demo key"); check(`${label}陌生因子仍不放行`, (await p.getByLabel("Demo sign-in status").innerText()).includes("Waiting for the second factor"));
  await click(p, "Present the registered demo key"); check(`${label}实际因子验证后登录`, (await p.getByLabel("Demo sign-in status").innerText()).includes("Second factor verified"));
  await checked(p, 2, label, width, 0);
}
async function phishing(p, width) {
  for (let task = 0; task < 3; task++) {
    const label = `${width}/A19情景${task + 1}`; await empty(p, task, label);
    if (task === 0) {
      await click(p, "Refuse and report"); await click(p, "Check task"); check(`${label}猜中决策缺证据仍不通过`, await button(p, "Next task").isDisabled());
    }
    for (const kind of ["sender identity", "link destination", "requested action", "pressure tactics"]) await click(p, `Inspect ${kind}`);
    await click(p, "Ask the contact listed in the email"); await click(p, ["Refuse and report", "Use the known official channel", "Hold and keep verifying"][task]); await click(p, "Check task");
    check(`${label}消息自带联系人不能担保`, await button(p, task === 2 ? "Finish challenge" : "Next task").isDisabled());
    await click(p, "Verify using the existing directory"); await click(p, ["Refuse and report", "Use the known official channel", "Hold and keep verifying"][task]);
    check(`${label}证据网址没有可打开的恶意链接`, await p.locator('.phishing-lab a').count() === 0);
    await checked(p, task, label, width, 1);
  }
}
async function minimal(p, app, permissions) {
  await select(p, "Simulated app", app); await click(p, "Inspect app requirements"); await click(p, "Revoke all app permissions"); await click(p, "Run the app");
  check(`${app}全部撤销实际失败`, (await p.getByLabel("Current app test result").innerText()).includes("No successful run"));
  for (const name of permissions) await p.getByRole("checkbox", { name, exact: true }).check(); await click(p, "Run the app");
}
async function privilege(p, width) {
  const label = `${width}/A20`; await empty(p, 0, label); await minimal(p, "scanner", ["Camera", "Selected receipt folder"]); await checked(p, 0, label, width, 2);
  await empty(p, 1, label); await minimal(p, "meeting", ["Microphone"]); await select(p, "Class mode", "video"); await click(p, "Run the app");
  check(`${label}视频缺相机实际失败`, (await p.getByLabel("Current app test result").innerText()).includes("No successful run"));
  await click(p, "Inspect app requirements"); await p.getByRole("checkbox", { name: "Camera", exact: true }).check(); await click(p, "Run the app"); await checked(p, 1, label, width, 2);
  await empty(p, 2, label); await minimal(p, "notes", ["Selected note file"]); await select(p, "Public note to save", "公开笔记v2：复习DNS、TLS与最小权限"); await click(p, "Run the app");
  await p.getByRole("checkbox", { name: "Keep automatic updates on", exact: true }).check(); await p.getByRole("checkbox", { name: "Enable screen lock", exact: true }).check();
  await click(p, "Test an unauthorized read"); check(`${label}未锁屏即使开策略也无证明`, (await p.getByLabel("Device protection status").innerText()).includes("No blocked read demonstrated"));
  await click(p, "Install demo patch v2"); await click(p, "Lock the simulated device"); await click(p, "Test an unauthorized read"); await click(p, "Unlock as owner");
  await click(p, "Copy to a separate offline location"); await click(p, "Simulate note storage failure"); check(`${label}故障实际移除原文`, (await p.getByLabel("Current note contents").innerText()).includes("Lost."));
  await click(p, "Restore from backup"); await click(p, "Check task"); check(`${label}恢复后旧功能证明不算数`, await button(p, "Finish challenge").isDisabled());
  await click(p, "Run the app"); check(`${label}实际恢复v2而非预制原文`, (await p.getByLabel("Current note contents").innerText()).includes("Public note v2") && (await p.getByLabel("Restore result").innerText()).includes("match the pre-failure version"));
  await checked(p, 2, label, width, 2);
}
const solvers = [passwords, phishing, privilege];
try {
  for (const width of [390, 1440, 360]) {
    const context = await browser.newContext({ viewport: { width, height: width === 1440 ? 1000 : 844 }, hasTouch: width !== 1440 });
    const p = await context.newPage(), errors = [], requests = []; p.on("pageerror", e => errors.push(e.message));
    p.on("request", r => { const u = new URL(r.url()); if (!r.url().startsWith(BASE) && u.protocol !== "data:" && !["fonts.googleapis.com", "fonts.gstatic.com"].includes(u.hostname)) requests.push(r.url()); });
    await p.goto(BASE); check(`${width}无偏好默认深色`, await p.locator("html").getAttribute("data-theme") === "dark");
    const oldProgress = await p.evaluate(() => localStorage.getItem("nico-progress"));
    for (let course = 0; course < 3; course++) {
      const id = ids[course]; await p.goto(`${BASE}/#/lesson/${id}`); await p.locator(".lesson-wrap").waitFor();
      check(`${width}/${id}草稿和已安装正式插画`, await p.locator(".pill.draft").count() === 1 && await p.locator(".foundation-art-pending").count() === 0 && await p.locator(".lesson-art").count() === 1);
      for (let i = 0; i < 5; i++) { check(`${width}/${id}讲解${i}无溢出`, !(await overflow(p))); await next(p).click(); }
      await p.locator(".security-lab").waitFor(); check(`${width}/${id}自由实验可操作`, await p.locator('.security-lab button:enabled').count() >= 3);
      if (course === 1 && width === 390) {
        await select(p, "Fictional message", "quiet");
        for (const kind of ["sender identity", "link destination", "requested action", "pressure tactics"]) await click(p, `Inspect ${kind}`);
        check("自由实验的无紧急索密反例", (await p.getByLabel("Inspected message evidence").innerText()).includes("MFA code"));
        await click(p, "Verify using the existing directory"); await click(p, "Refuse and report"); await click(p, "Evaluate this decision");
        await select(p, "Fictional message", "survey"); check("自由实验评估成功后仍可换场景探索", (await p.getByLabel("Fictional message body").innerText()).includes("Anonymous reading survey"));
      }
      await next(p).click(); check(`${width}/${id}挑战阻止直接下一步`, await next(p).isDisabled());
      if (course === 0 && width === 390) { await calc(p, "Derive and enroll the current sample"); await p.reload(); await p.locator(".password-lab").waitFor(); check("挑战刷新保留步骤但要求重新实操", await next(p).isDisabled() && (await p.getByLabel("Derived verifier record").innerText()).includes("No verifier yet")); }
      await solvers[course](p, width); check(`${width}/${id}挑战、反馈及状态记录使用英文`, !/\p{Script=Han}/u.test(await p.locator(".security-lab").textContent())); check(`${width}/${id}全部挑战完成才放行`, await next(p).isEnabled());
      await next(p).evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      const rect = await next(p).boundingBox(), nav = await p.locator(".bottomnav").boundingBox(); check(`${width}/${id}下一步未被导航遮挡`, !nav || rect.y + rect.height <= nav.y);
      // Quiz/transfer/progress are existing shared UI: run one full mobile flow, not three duplicates.
      if (width === 390) {
        await next(p).click();
        for (let q = 0; q < 3; q++) {
          if (q === 0) { await p.locator(".option").nth((answers[course][q] + 1) % 3).click(); check(`${id}诊断错答且不放行`, await next(p).isDisabled() && (await p.locator(".feedback.bad").innerText()).length > 15); }
          await p.locator(".option").nth(answers[course][q]).click(); await click(p, q < 2 ? "下一题" : "完成检查");
        }
        await next(p).click(); await p.getByLabel(legacySmokeUi(p, "你的答案（一个整数）")).fill(String(transfers[course] + 1)); await click(p, "检查答案"); check(`${id}迁移错答未放行`, await next(p).isDisabled());
        await p.getByLabel(legacySmokeUi(p, "你的答案（一个整数）")).fill(String(transfers[course])); await click(p, "检查答案"); await next(p).click();
        check(`${id}三点总结与参考来源`, await p.locator(".points li").count() === 3 && await p.locator(".foundation-sources a").count() >= 3);
        check(`${id}可继续下一课`, await p.locator(".stepnav a").getAttribute("href") === (course < 2 ? `#/lesson/${ids[course + 1]}` : "#/lesson/a21-http-status"));
        const progress = await p.evaluate(() => JSON.parse(localStorage.getItem("nico-progress")));
        check(`${id}真实首次成绩2/4与版本1`, progress.schemaVersion === 1 && progress.lessons[id]?.firstTryCorrect === 2 && progress.lessons[id]?.quizTotal === 4);
      }
    }
    if (width === 390) {
      const completed = await p.evaluate(() => JSON.parse(localStorage.getItem("nico-progress")));
      check("仅三门新课实际完成，未注入伪进度", Object.keys(completed.lessons).length === 3 && (!oldProgress || Object.keys(JSON.parse(oldProgress).lessons).length === 0));
    }
    if (errors.length || requests.length) console.log(JSON.stringify({ errors, unexpectedRequests: requests }));
    check(`${width}无JS异常或额外外部请求（保留网站原有字体）`, errors.length === 0 && requests.length === 0);
    await context.close();
  }
  // Actual touch + keyboard operation, distinct from mouse-driven functional flow.
  const c = await browser.newContext({ viewport: { width: 360, height: 844 }, hasTouch: true }), p = await c.newPage();
  await p.goto(`${BASE}/#/lesson/a19-phishing`); for (let i = 0; i < 5; i++) await next(p).click();
  await button(p, "Inspect link destination").tap(); check("360触屏实际展开目标URL", (await p.getByLabel("Inspected message evidence").innerText()).includes("account-check.example"));
  await button(p, "Inspect requested action").focus(); await p.keyboard.press("Enter"); check("键盘Enter实际检查请求", (await p.getByLabel("Inspected message evidence").innerText()).includes("MFA code"));
  // Final A-route audit: open every actual link at 360px without manufacturing completion records.
  await p.goto(`${BASE}/#/paths/a`); const links = await p.locator("a.pm-card").evaluateAll(nodes => nodes.map(a => a.getAttribute("href")));
  check("A 路线 22 个真实入口", links.length === 22 && await p.locator(".pm-card.planned").count() === 0);
  const issues = [];
  for (const href of links) {
    await p.goto(`${BASE}/${href}`); await p.locator(".lesson-body").waitFor();
    const imagesOk = await p.locator(".lesson-art").evaluateAll(async images => { await Promise.all(images.map(i => i.decode().catch(() => {}))); return images.every(i => i.naturalWidth > 0 && Math.abs(i.width / i.height - i.naturalWidth / i.naturalHeight) < 0.02); });
    if (await overflow(p) || !imagesOk || (await p.locator(".lesson-body").innerText()).length < 20) issues.push(href);
  }
  check(`A01–A20开场实测无空白、图片拉伸或360px溢出${issues.length ? `：${issues.join(",")}` : ""}`, issues.length === 0);
  await c.close();
} finally { await browser.close(); }
console.log(`Security browser checks: ${checks - failures.length}/${checks}; screenshots: 6; failures: ${failures.length}`);
if (failures.length) throw Error(failures.join("\n"));
