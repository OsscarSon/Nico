import { smokeCopy } from "./immersion-smoke-copy.mjs";
// P2 actual browser audit: all pages/sizes, preference effects, real import/export/clear and planned consistency.
import { Buffer } from "node:buffer";
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
const BASE = process.env.BASE_URL ?? "http://localhost:4191", OUT = process.env.SCREENSHOT_DIR ?? "test-results/p2";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(); let checks = 0; const failures = [];
function check(name, ok) { checks++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures.push(name); }
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
const go = async (p, path) => { await p.goto(`${BASE}/#${path}`); await p.locator("main").waitFor(); };
const raw = p => p.evaluate(() => localStorage.getItem("nico-progress"));
const prefs = p => p.evaluate(() => JSON.parse(localStorage.getItem("nico-preferences") ?? "null"));
const noOverflow = p => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
const group = (p, name) => p.getByRole("group", { name, exact: true });
const setOption = (p, label, name) => group(p, label).getByRole("button", { name, exact: true }).click();
try {
  const paths = ["/", "/paths", "/paths/a", "/courses", "/lesson/a17-web-journey", "/lab", "/lab/prompt", "/lab/tutor", "/projects", "/me", "/settings"];
  for (const width of [1440, 1280, 1024, 768, 390, 360]) {
    const c = await browser.newContext({ viewport: { width, height: width >= 900 ? 1000 : 844 }, colorScheme: "light", hasTouch: width < 900 });
    const p = await c.newPage(), errors = []; p.on("pageerror", e => errors.push(e.message));
    for (const path of paths) {
      await go(p, path); await p.locator("h1,h2").first().waitFor();
      check(`${width}${path}: default dark / content / no horizontal overflow`, await p.locator("html").getAttribute("data-theme") === "dark" && (await p.locator("main").innerText()).length > 30 && await noOverflow(p));
    }
    const navigation = p.getByRole("navigation", { name: width >= 900 ? "Main navigation" : "Mobile navigation", exact: true });
    await navigation.getByRole("link", { name: "Courses", exact: true }).focus(); await p.keyboard.press("Enter"); await p.waitForURL(url => url.hash === "#/courses");
    check(`${width}: named navigation works by keyboard`, new URL(p.url()).hash === "#/courses");
    await go(p, "/paths/a");
    check(`${width}: 22 lesson links, four units`, await p.locator("a.pm-card").count() === 22 && await p.locator(".pm-card.planned").count() === 0 && await p.locator(".route-unit").count() === 4 && await p.locator(".pm-card.planned a").count() === 0);
    for (const code of ["A21", "A22"]) check(`${width}: ${code} has a playable route link`, await p.locator(`li[data-code="${code}"] a.pm-card`).isVisible());
    if ([1440, 390].includes(width)) {
      await p.locator('li[data-code="A21"]').evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
      await p.screenshot({ path: `${OUT}/route-diagnostics-dark-${width}.png` });
    }
    const summary = p.locator('details[data-unit="a1"] > summary'); await summary.focus(); await p.keyboard.press("Enter");
    check(`${width}: keyboard collapse keeps focus and URL`, await p.locator('details[data-unit="a1"]').getAttribute("open") === null && await summary.evaluate(el => el === document.activeElement) && new URL(p.url()).hash === "#/paths/a"); await p.keyboard.press("Enter");
    await go(p, "/paths/a?unit=a3"); check(`${width}: unit context focuses real summary`, await p.locator('details[data-unit="a3"] > summary').evaluate(el => el === document.activeElement));
    for (const [id, file] of [["a15-udp", "lesson-a15-udp.png"], ["a16-http-https", "lesson-a16-http-https.png"], ["a17-web-journey", "lesson-a17-web-journey.png"], ["a18-passwords", "lesson-a18-passwords.png"], ["a19-phishing", "lesson-a19-phishing.png"], ["a20-least-privilege", "lesson-a20-least-privilege.png"], ["a21-http-status", "lesson-a21-http-status-centered.png"], ["a22-error-logs", "planned-a22-error-logs.png"]]) {
      await go(p, `/lesson/${id}`); await p.locator(".lesson-art").waitFor();
      const art = await p.locator(".lesson-art").evaluate(async i => { await i.decode(); const s = getComputedStyle(i); return { width: i.width, height: i.height, natural: i.naturalWidth / i.naturalHeight, fit: s.objectFit, position: s.objectPosition, src: i.getAttribute("src") }; });
      check(`${width}/${id}: formal PNG 200, 16:9, contain/center, draft`, art.src.endsWith(file) && art.natural === 16 / 9 && Math.abs(art.width / art.height - 16 / 9) < .02 && art.fit === "contain" && art.position === "50% 50%" && await p.locator(".pill.draft").count() === 1 && (await c.request.get(new URL(art.src, p.url()).href)).status() === 200);
    }
    for (const [code, id] of [["A21", "a21-http-status"], ["A22", "a22-error-logs"]]) {
      await go(p, "/courses?view=legacy"); await p.getByRole("searchbox").fill(code);
      check(`${width}: catalog ${code} links to the same lesson as the map`, await p.locator(".academy-course a").getAttribute("href") === "#/lesson/" + id);
    }
    await click(p, "Intermediate"); await p.getByRole("searchbox").fill("C-I03"); await p.locator(".academy-course summary").click();
    check(`${width}: planned C-I03 never links to a lesson`, await p.locator(".academy-course a").count() === 0 && (await p.locator(".course-details").innerText()).includes("not yet available"));
    await go(p, "/lesson/c-i03"); check(`${width}: direct planned URL stays unavailable`, await p.getByRole("heading", { name: "Lesson not yet available", exact: true }).isVisible());
    for (const [id, stage, available] of [["b", "Foundation", 20], ["c", "Foundation", 18], ["d", "Foundation", 16], ["e", "Foundation", 16], ["f", "Foundation", 8], ["m", "Intermediate", 0]]) {
      await go(p, `/paths/${id}?stage=${stage}`);
      check(`${width}: ${id} actual route scope and honest planning`, (await p.locator("main").innerText()).length > 30 && await noOverflow(p) && await p.locator("a.pm-card").count() === available);
    }
    if ([1440, 390].includes(width)) for (const theme of ["dark", "light"]) {
      await go(p, "/settings"); await setOption(p, "Theme", theme === "dark" ? "Dark" : "Light");
      for (const [name, path] of [["route", "/paths/a"], ["lesson", "/lesson/a17-web-journey"], ["profile", "/me"], ["settings", "/settings"]]) { await go(p, path); await p.screenshot({ path: `${OUT}/${name}-${theme}-${width}.png` }); check(`${width}/${name}/${theme}: actual screenshot and no overflow`, await noOverflow(p)); }
    }
    check(`${width}: no JavaScript errors`, errors.length === 0); await c.close();
  }
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", hasTouch: true }), p = await c.newPage(); const errors = []; p.on("pageerror", e => errors.push(e.message));
  await go(p, "/settings");
  const untouched = await raw(p);
  await setOption(p, "Theme", "System"); check("system preference resolves light", await p.locator("html").getAttribute("data-theme") === "light");
  await p.emulateMedia({ colorScheme: "dark" }); await p.waitForFunction(() => document.documentElement.dataset.theme === "dark"); check("system preference reacts to OS change", await p.locator("html").getAttribute("data-theme") === "dark");
  await p.reload(); check("system choice persists", (await prefs(p)).theme === "system");
  await setOption(p, "Theme", "Dark"); await p.emulateMedia({ colorScheme: "light" }); check("explicit dark ignores OS", await p.locator("html").getAttribute("data-theme") === "dark");
  await setOption(p, "Text size", "Large"); check("large font actual CSS effect", await p.locator("html").evaluate(el => getComputedStyle(el).fontSize) === "18px"); await setOption(p, "Text size", "Standard");
  const comfortable = await p.locator(".settings-grid > section").first().evaluate(el => getComputedStyle(el).paddingTop);
  await setOption(p, "Spacing", "Compact"); check("compact density has actual CSS effect", comfortable !== await p.locator(".settings-grid > section").first().evaluate(el => getComputedStyle(el).paddingTop));
  check("normal motion has an actual preview transition", await p.locator(".appearance-preview").evaluate(el => getComputedStyle(el).transitionDuration) !== "0s");
  await setOption(p, "Motion", "Reduce motion"); check("reduced motion actually removes transitions", await p.locator(".appearance-preview").evaluate(el => getComputedStyle(el).transitionDuration) === "0s");
  // Profile edits now live exclusively in My; retain every original validation/persistence assertion.
  await go(p, "/me"); await p.getByText("Edit profile", { exact: true }).click();
  await p.getByLabel("Nickname", { exact: true }).fill("x".repeat(25)); await click(p, "Save profile"); check("nickname validation blocks invalid save", (await p.locator(".profile-editor").innerText()).includes("up to 24") && (await prefs(p)).nickname === "");
  await p.getByLabel("Nickname", { exact: true }).fill("认真学习的Nico"); await p.getByLabel("Preferred learning path").selectOption("b"); await click(p, "Save profile"); await p.reload(); check("nickname and preferred path persist", (await prefs(p)).nickname === "认真学习的Nico" && (await prefs(p)).learningPath === "b");
  await go(p, "/me"); check("profile has real nickname and zero completed, no invented level", (await p.locator(".identity-person").innerText()).includes("认真学习的Nico") && (await p.locator(".stat strong").first().innerText()) === "0" && await p.locator(".badge.earned").count() === 0); await click(p, "View badge requirements"); check("reduced-motion badge navigation jumps without smooth scrolling and keeps target focus", await p.locator("#profile-badges").evaluate(el => Math.abs(el.getBoundingClientRect().top) < 2 && el === document.activeElement)); await go(p, "/"); check("preferred path changes actual next lesson", (await p.locator(".today").innerText()).includes(smokeCopy("b01-variables", "变量：给数据起名字")));
  await go(p, "/settings"); await p.getByLabel("Landing page", { exact: true }).selectOption("/courses");
  const tab = await c.newPage(); await tab.goto(BASE); await tab.waitForURL(url => url.hash === "#/courses"); check("unaddressed visit respects landing", new URL(tab.url()).hash === "#/courses"); await tab.goto(`${BASE}/#/`); check("explicit home stays home", (await tab.locator("h1").innerText()).includes("Build your computing skills"));
  await p.getByRole("checkbox", { name: "Show planned courses", exact: true }).uncheck(); await go(p, "/paths/c?stage=Intermediate"); check("planned preference hides map previews only", await p.locator(".pm-card.planned").count() === 0 && await p.locator("a.pm-card").count() === 2); await go(p, "/courses?view=legacy"); await click(p, "Intermediate"); await p.getByRole("searchbox").fill("C-I03"); check("same planned preference hides catalog previews", await p.locator(".academy-course").count() === 0);
  await go(p, "/settings"); await p.getByRole("checkbox", { name: "Show planned courses", exact: true }).check(); await p.getByRole("checkbox", { name: "Show AI shortcuts", exact: true }).uncheck(); await go(p, "/lab"); check("AI shortcut visibility has real effect, local prompt remains", await p.locator(".ai-shortcut:visible").count() === 0 && await p.getByRole("link", { name: /Prompt Lab/ }).isVisible()); await go(p, "/lab/tutor"); check("hiding shortcuts does not fabricate disconnection", (await p.locator("main").innerText()).includes("AI"));
  await go(p, "/settings"); check("preferences/profile browsing never writes progress", await raw(p) === untouched);
  const fileInput = p.getByLabel("Choose a progress backup file");
  const chooserEvent = p.waitForEvent("filechooser"); await click(p, "Import"); const chooser = await chooserEvent; await chooser.setFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from('{"schemaVersion":2}') }); check("invalid import rejected without writes", (await p.locator(".settings-message").innerText()).includes("Import failed") && await raw(p) === untouched);
  const fixture = { schemaVersion: 1, lessons: {}, resume: { lessonId: "a07-os", step: 2 }, activeDays: [] };
  await fileInput.setInputFiles({ name: "resume-fixture.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) }); await button(p, "Confirm import and merge").waitFor(); check("valid import staged without writes", await raw(p) === untouched); await click(p, "Cancel import"); check("import cancel preserves all records", await raw(p) === untouched);
  await fileInput.setInputFiles({ name: "resume-fixture.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) }); await click(p, "Confirm import and merge"); check("confirm actually merges resume under schema v1", JSON.parse(await raw(p)).resume.lessonId === "a07-os");
  await go(p, "/"); check("resume recommendation uses stored unfinished lesson", (await p.locator(".today").innerText()).includes(smokeCopy("a07-os", "操作系统：管理进程、文件与权限"))); await go(p, "/settings"); await p.getByRole("checkbox", { name: "Recommend resuming the last lesson on Home", exact: true }).uncheck(); await go(p, "/"); check("turning home resume off uses preferred next lesson", (await p.locator(".today").innerText()).includes(smokeCopy("b01-variables", "变量：给数据起名字")));
  await go(p, "/lesson/a07-os"); await p.locator('.steps li[aria-current="step"]').first().waitFor({ state: "attached" }); check("home preference leaves actual lesson resume intact", await p.locator('.steps li[aria-current="step"]').evaluateAll(nodes => nodes.some(el => el.parentElement.children[2] === el)));
  await go(p, "/settings");
  const downloadEvent = p.waitForEvent("download"); await click(p, "Export"); const download = await downloadEvent;
  const exported = JSON.parse(readFileSync(await download.path(), "utf8")); check("export contains exact real progress, no profile", JSON.stringify(exported) === await raw(p) && !Object.hasOwn(exported, "nickname"));
  const existing = await raw(p); await click(p, "Clear learning records"); await click(p, "Cancel"); check("clear cancel preserves byte-identical record", await raw(p) === existing);
  await click(p, "Clear learning records"); await click(p, "Permanently clear records"); check("clear success removes only progress, preserves preferences", await raw(p) === null && (await prefs(p)).nickname === "认真学习的Nico");
  await go(p, "/me"); await p.getByText("Edit profile", { exact: true }).click();
  await click(p, "Clear local profile"); await click(p, "Cancel clearing profile"); check("profile clear cancel preserves nickname", (await prefs(p)).nickname === "认真学习的Nico"); await click(p, "Clear local profile"); await click(p, "Confirm clear profile"); check("profile clear leaves progress and appearance alone", (await prefs(p)).nickname === "" && (await prefs(p)).density === "compact" && await raw(p) === null);
  await tab.goto(`${BASE}/#/settings`); await setOption(tab, "Theme", "Light"); await p.waitForFunction(() => document.documentElement.dataset.theme === "light"); check("cross-tab preference change updates current view", await p.locator("html").getAttribute("data-theme") === "light");
  check("settings flows no JS errors or mobile overflow", errors.length === 0 && await noOverflow(p)); await c.close();
  const largeContext = await browser.newContext({ viewport: { width: 360, height: 844 } }), largePage = await largeContext.newPage();
  await go(largePage, "/settings"); await setOption(largePage, "Text size", "Large");
  for (const path of ["/", "/paths/a", "/courses", "/lesson/a16-http-https", "/lab", "/lab/prompt", "/me", "/settings"]) { await go(largePage, path); check(`360 large font ${path}: readable without page overflow`, await noOverflow(largePage)); }
  await largeContext.close();
  const future = await browser.newContext(); const futureRaw = '{"schemaVersion":99,"nickname":"future-data-preserved"}';
  await future.addInitScript(value => { if (!localStorage.getItem("nico-preferences")) localStorage.setItem("nico-preferences", value); }, futureRaw);
  const futurePage = await future.newPage(); await go(futurePage, "/settings"); await setOption(futurePage, "Theme", "Light");
  check("unsupported preference version is backed up before a user writes new choices", await futurePage.evaluate(value => Object.keys(localStorage).some(k => k.startsWith("nico-preferences-backup-") && localStorage.getItem(k) === value), futureRaw)); await future.close();
  const blocked = await browser.newContext(); await blocked.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw Error("blocked"); } })); const bp = await blocked.newPage(); await go(bp, "/settings"); await setOption(bp, "Theme", "Light"); check("blocked storage remains usable and honest", await bp.locator("html").getAttribute("data-theme") === "light" && (await bp.locator("main").innerText()).includes("The browser could not save your preferences")); await blocked.close();
} finally { await browser.close(); }
console.log(`P2: ${checks - failures.length}/${checks} passed; ${failures.length} failures; 16 main after screenshots + 2 diagnostic-node views.`);
if (failures.length) throw Error(failures.join("\n"));
