import { legacySmokeContains, legacySmokeMatch, legacySmokeUi } from "./immersion-smoke-copy.mjs";
// Real UI only: all protocol state and challenge evidence comes from user-operable controls.
import { chromium } from "playwright";
import { Buffer } from "node:buffer";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const OUT = process.env.SCREENSHOT_DIR ?? "test-results/web";
mkdirSync(OUT, { recursive: true });
const ids = ["a15-udp", "a16-http-https", "a17-web-journey"];
const answers = [[1, 0, 2], [0, 2, 1], [0, 1, 2]], transfers = [112, 2000, 1];
const browser = await chromium.launch(); const failures = []; let checks = 0;
const check = (label, ok) => { checks++; console.log(`${ok ? "PASS" : "FAIL"} ${label}`); if (!ok) failures.push(label); };
// Inactive protocol panels are collapsed: inspect their disabled controls too.
// Playwright click/tap still require visibility; no hidden controls are forced.
const button = (p, text) => p.getByRole("button", { name: legacySmokeMatch(p, text), exact: true, includeHidden: true });
const click = (p, text) => button(p, text).click();
const next = p => button(p, "下一步");
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
async function open(p, title) { const summary = p.getByText(title, { exact: true }); if (await summary.locator("..").getAttribute("open") === null) await summary.click(); }
async function pumpTcp(p) {
  let guard = 0;
  while (await p.locator(".web-tcp .net-channel > li").count() && guard++ < 30) {
    const id = await p.locator(".web-tcp .net-channel > li").first().getAttribute("data-id");
    if (await button(p, `Deliver TCP packet ${id}`).isDisabled()) throw Error("TCP packet still delayed");
    await click(p, `Deliver TCP packet ${id}`);
  }
  if (guard >= 30) throw Error("TCP did not drain");
}
async function tls(p) { for (const label of ["Send ClientHello", "Receive server handshake", "Verify server identity and handshake", "Complete Finished"]) await click(p, label); }
async function http(p) { for (const label of ["Send HTTP request", "Process request on server", "Receive HTTP response"]) await click(p, label); }
async function dns(p) {
  let guard = 0; while (await button(p, "Process next DNS message").isEnabled() && guard++ < 20) await click(p, "Process next DNS message");
  if (guard >= 20) throw Error("DNS did not complete");
}
async function startVisit(p, url) { if (url) await p.getByLabel("URL to visit", { exact: true }).fill(url); await click(p, "Start visit"); await dns(p); }
async function connection(p) { await click(p, "Start TCP handshake"); await pumpTcp(p); }
async function website(p, url, label) {
  await startVisit(p, url); await connection(p); await tls(p); await http(p);
  if (label) { await click(p, "Check task"); check(`${label}收到响应但未显示不能通过`, await button(p, "Next task").count() ? await button(p, "Next task").isDisabled() : await button(p, "Finish challenge").isDisabled()); }
  await click(p, "Display page from response");
}
async function checked(p, task, label) {
  await click(p, "Check task"); const action = task === 2 ? "Finish challenge" : "Next task";
  check(`${label}真实状态通过`, await button(p, action).isEnabled()); check(`${label}无横向溢出`, !(await overflow(p))); await click(p, action);
}
async function emptyCheck(p, task, label) { await click(p, "Check task"); check(`${label}空操作不能通过`, await button(p, task === 2 ? "Finish challenge" : "Next task").isDisabled()); }
async function udp(p, prefix) {
  for (let task = 0; task < 3; task++) {
    const label = `${prefix}/A15任务${task + 1}`; await emptyCheck(p, task, label);
    if (task < 2) {
      if (task === 1) await p.getByRole("combobox", { name: "Application display policy", exact: true }).selectOption("fresh");
      for (let n = 0; n < 3; n++) await click(p, "Send next UDP snapshot");
      if (task === 0) {
        await click(p, "Drop UDP datagram 2"); await click(p, "Deliver UDP datagram 3"); await click(p, "Deliver UDP datagram 1");
        check(`${label}实际画面倒退到10`, (await p.getByLabel("UDP displayed position").innerText()).includes("Position 10"));
      } else {
        await click(p, "Deliver UDP datagram 3"); await click(p, "Deliver UDP datagram 2"); await click(p, "Delay UDP datagram 1"); await click(p, "Delay UDP datagram 1");
        check(`${label}延迟中不能立即投递`, await button(p, "Deliver UDP datagram 1").isDisabled());
        for (let n = 0; n < 4; n++) await click(p, "Advance UDP clock"); await click(p, "Deliver UDP datagram 1");
        check(`${label}保留30并记录旧/过期拒绝`, (await p.getByLabel("UDP displayed position").innerText()).includes("Position 30") && (await p.locator(".udp-lab").innerText()).includes("rejected as older") && (await p.locator(".udp-lab").innerText()).includes("rejected as expired"));
      }
    } else {
      await connection(p); await click(p, "Send next TCP segment"); const id = await p.locator('.web-tcp li[data-kind="DATA"]').getAttribute("data-id"); await click(p, `Drop TCP packet ${id}`);
      check(`${label}上一段未确认不能发下一段`, await button(p, "Send next TCP segment").isDisabled());
      for (let n = 0; n < 3; n++) await click(p, "Advance TCP clock"); await click(p, "Retransmit from client after timeout"); await pumpTcp(p);
      for (let n = 0; n < 2; n++) { await click(p, "Send next TCP segment"); await pumpTcp(p); }
      check(`${label}原字节流仅交付一次`, (await p.getByLabel("TCP server state").innerText()).includes("10|20|30|") && (await p.getByLabel("TCP client state").innerText()).includes("9/9"));
    }
    await checked(p, task, label);
  }
}
async function httpLab(p, prefix) {
  for (let task = 0; task < 3; task++) {
    const label = `${prefix}/A16任务${task + 1}`; await emptyCheck(p, task, label);
    if (task === 0) {
      await http(p); check(`${label}服务器真实404`, await p.getByLabel("HTTP response", { exact: true }).getAttribute("data-status") === "404");
      const snapshot = await p.getByLabel("HTTP response", { exact: true }).innerText();
      const [wireHeaders, wireBody] = snapshot.split("\n\n");
      check(`${label}翻译未改变协议字节计数`, /content-length: (\d+)/.exec(wireHeaders)?.[1] === String(Buffer.byteLength(wireBody)));
      check(`${label}显示英文响应说明`, await p.getByText(/Response body in English: 404 Not Found/).isVisible());
      await p.getByRole("textbox", { name: "Request path", exact: true }).fill("/lesson"); await http(p);
    } else if (task === 1) {
      await http(p); check(`${label}错误媒体类型415`, await p.getByLabel("HTTP response", { exact: true }).getAttribute("data-status") === "415");
      await p.getByRole("textbox", { name: "Request headers", exact: true }).fill("Host: www.example.com\nContent-Type: application/json"); await p.getByRole("textbox", { name: "JSON request body", exact: true }).fill("{broken"); await http(p);
      check(`${label}非法JSON实际400`, await p.getByLabel("HTTP response", { exact: true }).getAttribute("data-status") === "400");
      await p.getByRole("textbox", { name: "JSON request body", exact: true }).fill('{"note":"真实创建"}'); await http(p);
      check(`${label}请求和响应保留原始输入`, (await p.getByLabel("HTTP request snapshot", { exact: true }).innerText()).includes("真实创建") && (await p.getByLabel("HTTP response", { exact: true }).innerText()).includes("真实创建"));
      check(`${label}实际201且只有一条创建记录`, await p.getByLabel("HTTP response", { exact: true }).getAttribute("data-status") === "201" && (await p.locator(".http-lab").innerText()).includes("Server records: 1"));
    } else {
      for (const name of ["Send ClientHello", "Receive server handshake", "Verify server identity and handshake"]) await click(p, name);
      check(`${label}错误身份阻止Finished`, await button(p, "Complete Finished").isDisabled()); await click(p, "Send HTTP request");
      check(`${label}错误身份不能发送HTTP`, await button(p, "Process request on server").isDisabled() && (await p.locator(".http-lab > .net-note").innerText()).includes("HTTPS requires"));
      await p.getByRole("combobox", { name: "Server certificate scenario", exact: true }).selectOption("valid"); await click(p, "Restart TLS session"); await tls(p); await http(p);
      check(`${label}观察者看到TLS保护状态`, (await p.getByLabel("Network observer view").innerText()).includes("TLS-protected"));
    }
    await checked(p, task, label);
  }
}
async function journey(p, prefix) {
  for (let task = 0; task < 3; task++) {
    const label = `${prefix}/A17情景${task + 1}`; await emptyCheck(p, task, label);
    if (task === 0) {
      await startVisit(p); check(`${label}旧缓存实际返回错误地址`, (await p.getByLabel("Visit protocol states").innerText()).includes("203.0.113.99"));
      await click(p, "Start TCP handshake"); await click(p, "Deliver TCP packet 1");
      check(`${label}旧地址没有伪造服务器响应`, (await p.getByLabel("TCP server state").innerText()).includes("LISTEN") && await button(p, "Send ClientHello").isDisabled());
      await open(p, "DNS: cache, queries, and destination"); await click(p, "Clear DNS answer cache");
      check(`${label}清缓存不会魔法改写已有地址`, (await p.getByLabel("Visit protocol states").innerText()).includes("203.0.113.99"));
      await website(p, undefined, label);
      check(`${label}复用区指引只问权威一次`, (await p.locator(".journey-lab").innerText()).includes("External DNS queries: 1"));
    } else if (task === 1) {
      await startVisit(p); await click(p, "Start TCP handshake"); await click(p, "Deliver TCP packet 1"); await click(p, "Deliver TCP packet 2"); await click(p, "Drop TCP packet 3");
      check(`${label}最后ACK丢失时两端状态不同`, (await p.getByLabel("TCP client state").innerText()).includes("ESTABLISHED") && (await p.getByLabel("TCP server state").innerText()).includes("SYN-RECEIVED"));
      for (let n = 0; n < 3; n++) await click(p, "Advance TCP clock"); await click(p, "Retransmit from server after timeout"); await pumpTcp(p); await tls(p); await http(p); await click(p, "Display page from response");
    } else {
      await website(p); check(`${label}从真实404显示错误页`, await p.getByLabel("Page preview from response").getAttribute("data-status") === "404");
      await click(p, "Check task"); check(`${label}404不当作成功`, await button(p, "Finish challenge").isDisabled());
      await website(p, "https://www.example.com/lesson", label);
      check(`${label}改路径沿用有效DNS答案`, (await p.locator(".journey-lab").innerText()).includes("External DNS queries: 3"));
    }
    check(`${label}页面来自200响应`, await p.getByLabel("Page preview from response").getAttribute("data-status") === "200" && (await p.getByLabel("Page preview from response").innerText()).includes("Nico Academy"));
    await checked(p, task, label);
  }
}
const solvers = [udp, httpLab, journey];
async function navigate(p, id, steps) { await p.goto(`${BASE}/#/lesson/${id}`); await p.locator(".hook").waitFor(); for (let n = 0; n < steps; n++) await next(p).click(); }
async function shots(p, id, label) {
  await p.locator(".net-lab").evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" })); await p.screenshot({ path: `${OUT}/${id}-${label}.png` }); await p.screenshot({ path: `${OUT}/${id}-${label}-full.png`, fullPage: true });
  if (id === "a17-web-journey") { await p.getByLabel("Page preview from response").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/${id}-${label}-result.png` }); }
}
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  const saved = { schemaVersion: 1, lessons: { "a01-binary": { completedAt: "2026-11-15T10:00:00.000Z", firstTryCorrect: 3, quizTotal: 4 } }, resume: null, activeDays: ["2026-11-15"] };
  await context.addInitScript(value => { if (!localStorage.getItem("nico-progress")) localStorage.setItem("nico-progress", value); }, JSON.stringify(saved));
  const page = await context.newPage(); const errors = []; page.on("pageerror", e => errors.push(e.message));
  for (let course = 0; course < ids.length; course++) {
    const id = ids[course]; await navigate(page, id, 0);
    check(`${id} 默认深色、draft、正式插画已安装`, await page.locator("html").getAttribute("data-theme") === "dark" && await page.locator(".pill.draft").count() === 1 && await page.locator(".foundation-art-pending").count() === 0 && await page.locator(".lesson-art").count() === 1);
    await page.screenshot({ path: `${OUT}/${id}-hook-390.png` });
    for (let n = 0; n < 5; n++) await next(page).click();
    check(`${id} 自由实验标模拟`, (await page.locator(".device header .pill").innerText()) === "Simulation");
    if (course === 0) {
      await page.getByLabel("Three positions (comma-separated)").fill("bad"); await click(page, "Set up position experiment"); check("A15无效位置有诊断", (await page.locator(".feedback.bad").innerText()).includes("integer"));
      await page.getByLabel("Three positions (comma-separated)").fill("11,22,33"); await click(page, "Set up position experiment"); await click(page, "Send next UDP snapshot"); await click(page, "Drop UDP datagram 1"); await click(page, "Resend missing update 1"); await click(page, "Deliver UDP datagram 2");
      check("A15应用实际补偿缺失记录", (await page.getByLabel("UDP displayed position").innerText()).includes("Position 11") && (await page.locator(".udp-lab").innerText()).includes("#1=11"));
      await click(page, "Reset experiment"); check("A15重置同时恢复位置输入与实际状态", await page.getByLabel("Three positions (comma-separated)").inputValue() === "10,20,30" && (await page.getByLabel("UDP displayed position").innerText()).includes("No position update yet"));
    } else if (course === 1) {
      await page.getByRole("combobox", { name: "Protocol", exact: true }).selectOption("https"); await click(page, "Send HTTP request"); check("A16不能仅切换https就发请求", await button(page, "Process request on server").isDisabled()); await tls(page); await http(page);
      check("A16自由实验收到真实安全200", await page.getByLabel("HTTP response", { exact: true }).getAttribute("data-status") === "200");
    } else {
      await page.getByLabel("URL to visit").fill("ftp://www.example.com/lesson"); await click(page, "Start visit"); check("A17拒绝非教学URL协议", (await page.locator(".journey-lab > .net-note").innerText()).includes("default ports"));
      await startVisit(page, "https://unknown.example.com/lesson"); check("A17未知域名不伪造连接", await button(page, "Start TCP handshake").isDisabled() && (await page.getByLabel("Visit protocol states").innerText()).includes("Name not found"));
      await website(page, "https://www.example.com/lesson"); check("A17自由实验串联至实际页面", await page.getByLabel("Page preview from response").getAttribute("data-status") === "200");
    }
    await next(page).click(); check(`${id} 操作挑战门控`, await next(page).isDisabled());
    if (course === 0) await click(page, "Send next UDP snapshot"); else if (course === 1) await click(page, "Send HTTP request"); else await click(page, "Start visit");
    await page.reload(); await page.locator(".net-lab").waitFor(); const resume = await page.evaluate(() => JSON.parse(localStorage.getItem("nico-progress")).resume);
    check(`${id}刷新续学保留步骤且挑战需真实重做`, resume.lessonId === id && resume.step === 6 && await next(page).isDisabled());
    await solvers[course](page, "390/dark"); check(`${id}九任务完成后才解锁检查`, await next(page).isEnabled());
    const eventLog = await page.locator(".net-lab .net-trace li").allTextContents();
    const untranslated = eventLog.filter(entry => /\p{Script=Han}/u.test(entry));
    check(`${id}模拟器操作记录使用英文`, eventLog.length > 0 && untranslated.length === 0);
    if (untranslated.length) console.error("Untranslated events:", untranslated);
    await shots(page, id, "dark-390");
    await next(page).evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" })); const rect = await next(page).boundingBox(), nav = await page.locator(".bottomnav").boundingBox(); check(`${id}下一步不被底栏遮挡`, rect.y + rect.height <= nav.y);
    await next(page).click();
    for (let q = 0; q < 3; q++) {
      if (q === 0) { await page.locator(".option").nth((answers[course][q] + 1) % 3).click(); check(`${id}错误有针对性诊断且不放行`, await next(page).isDisabled() && (await page.locator(".feedback.bad").innerText()).length > 15); }
      await page.locator(".option").nth(answers[course][q]).click(); await click(page, q < 2 ? "下一题" : "完成检查");
    }
    check(`${id}首次检查题记录2/3`, (await page.locator(".feedback").innerText()).includes("2 / 3")); await next(page).click();
    const input = page.getByLabel(legacySmokeUi(page, "你的答案（一个整数）")); await input.fill("不确定"); await click(page, "检查答案"); check(`${id}迁移拒绝非法输入`, legacySmokeContains(page, await page.locator(".feedback").innerText(), "请输入一个整数"));
    await input.fill(String(transfers[course] + 1)); await click(page, "检查答案"); check(`${id}迁移错答不放行`, await next(page).isDisabled()); await input.fill(String(transfers[course])); await click(page, "检查答案"); await next(page).click();
    check(`${id}总结三点且有权威来源`, await page.locator(".points li").count() === 3 && await page.locator(".foundation-sources a").count() >= 2);
    check(`${id}下一课与开放状态诚实`, await page.locator(".stepnav a").getAttribute("href") === (course < 2 ? `#/lesson/${ids[course + 1]}` : "#/lesson/a18-passwords"));
    if (course === 2) check("A17如实连接已开放的A18", !(await page.locator(".lesson-wrap").innerText()).includes("下一课还在准备中"));
    const progress = await page.evaluate(() => JSON.parse(localStorage.getItem("nico-progress")));
    check(`${id}真实2/4首次成绩且旧进度不变`, progress.schemaVersion === 1 && progress.lessons[id]?.firstTryCorrect === 2 && progress.lessons[id]?.quizTotal === 4 && JSON.stringify(progress.lessons["a01-binary"]) === JSON.stringify(saved.lessons["a01-binary"]));
  }
  check("390完整流程无JS异常", errors.length === 0); await context.close();
  for (const width of [1440, 360]) for (const theme of ["dark", "light"]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 1440 ? 1000 : 800 } }); await ctx.addInitScript(value => localStorage.setItem("nico-theme", value), theme);
    const p = await ctx.newPage(); const issues = []; p.on("pageerror", e => issues.push(e.message));
    for (let i = 0; i < ids.length; i++) {
      await navigate(p, ids[i], 6); await solvers[i](p, `${width}/${theme}`); check(`${width}/${theme}/${ids[i]}完成且无溢出`, await next(p).isEnabled() && !(await overflow(p)));
      await shots(p, ids[i], `${theme}-${width}`);
      await next(p).focus(); await p.keyboard.press("Tab"); await p.keyboard.press("Shift+Tab"); await next(p).evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      const rect = await next(p).boundingBox(), nav = await p.locator(".bottomnav").boundingBox(); check(`${width}/${theme}/${ids[i]}键盘焦点与底栏安全`, await next(p).evaluate(el => getComputedStyle(el).outlineStyle !== "none") && (nav === null || rect.y + rect.height <= nav.y));
    }
    check(`${width}/${theme}无JS异常`, issues.length === 0); await ctx.close();
  }
  for (let i = 0; i < ids.length; i++) {
    const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await touch.newPage(); await p.goto(`${BASE}/#/lesson/${ids[i]}`); await p.locator(".hook").waitFor(); for (let n = 0; n < 5; n++) await next(p).tap();
    const action = i === 0 ? "Send next UDP snapshot" : i === 1 ? "Send HTTP request" : "Start visit"; await button(p, action).tap();
    if (i === 0) check("触摸A15真实发送数据报", await p.locator('.udp-lab [aria-label="UDP simulation channel"] li').count() === 1);
    else if (i === 1) { await button(p, "Process request on server").tap(); await button(p, "Receive HTTP response").tap(); check("触摸A16真实200响应", await p.getByLabel("HTTP response", { exact: true }).getAttribute("data-status") === "200"); }
    else { await button(p, "Process next DNS message").tap(); check("触摸A17处理DNS实际消息", (await p.locator(".journey-lab > .net-note").innerText()).includes("DNS")); }
    await touch.close();
    const keyboard = await browser.newContext({ viewport: { width: 360, height: 800 } }); const k = await keyboard.newPage(); await navigate(k, ids[i], 5); await button(k, action).focus(); await k.keyboard.press("Shift+Tab"); await k.keyboard.press("Tab");
    check(`键盘${ids[i]}实际Tab焦点可见`, await button(k, action).evaluate(el => document.activeElement === el && getComputedStyle(el).outlineStyle !== "none")); await k.keyboard.press("Enter");
    check(`键盘${ids[i]}Enter产生真实状态`, i === 0 ? await k.locator('.udp-lab [aria-label="UDP simulation channel"] li').count() === 1 : i === 1 ? await button(k, "Process request on server").isEnabled() : await button(k, "Process next DNS message").isEnabled()); await keyboard.close();
  }
} catch (error) {
  let n = 0;
  for (const context of browser.contexts()) for (const page of context.pages()) await page.screenshot({ path: `${OUT}/failure-${n++}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally { await browser.close(); }
console.log(`${checks} checks, ${failures.length} failures`);
if (failures.length) process.exitCode = 1;
