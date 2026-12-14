const path = require("path");
const { chromium } = require("/Users/halapinvv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");

const BASE = "http://localhost:5180/";
const OUT = path.resolve("docs/superpowers/qa/2026-12-14-articulation");
const EXEC =
  "/Users/halapinvv/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";

async function powerOn(page) {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Включить" }).click();
  await page.getByRole("button", { name: "Разминка для язычка" }).waitFor();
}

async function run() {
  const browser = await chromium.launch({ executablePath: EXEC });
  const report = { viewport375: null, reducedMotion: null, audioSpy: null, consoleErrors: [] };

  // 1) 375x812 full flow
  {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on("console", (m) => m.type() === "error" && report.consoleErrors.push(`375: ${m.text()}`));
    page.on("pageerror", (e) => report.consoleErrors.push(`375: ${e.message}`));
    await powerOn(page);
    await page.screenshot({ path: path.join(OUT, "375x812-01-home.png"), fullPage: true });
    await page.evaluate(() => { window.location.hash = "#/view/а"; });
    await page.getByRole("button", { name: /Как говорить/ }).waitFor();
    await page.screenshot({ path: path.join(OUT, "375x812-02-letter-view.png"), fullPage: true });
    await page.getByRole("button", { name: /Как говорить/ }).click();
    await page.getByText("Звук [а]").waitFor();
    await page.screenshot({ path: path.join(OUT, "375x812-03-sound-a.png"), fullPage: true });
    await page.evaluate(() => { window.location.hash = "#/exercises"; });
    await page.getByRole("button", { name: /Лошадка/ }).click();
    await page.getByText("Пощёлкай кончиком языка").waitFor();
    await page.screenshot({ path: path.join(OUT, "375x812-04-exercises-open.png"), fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    report.viewport375 = { horizontalOverflow: overflow };
    await context.close();
  }

  // 2) reduced motion: no running animations on the sound screen
  {
    const context = await browser.newContext({
      viewport: { width: 393, height: 852 },
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.on("console", (m) => m.type() === "error" && report.consoleErrors.push(`reduce: ${m.text()}`));
    await powerOn(page);
    await page.evaluate(() => { window.location.hash = "#/sound/ш"; });
    await page.getByText("Звук [ш]").waitFor();
    await page.waitForTimeout(200);
    const runningAnimations = await page.evaluate(() => document.getAnimations().length);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    await page.screenshot({ path: path.join(OUT, "393x852-reduced-motion-sound-sh.png"), fullPage: true });
    report.reducedMotion = { runningAnimations, horizontalOverflow: overflow };
    await context.close();
  }

  // 3) audio spy: replay uses letter wav and never overlaps
  {
    const context = await browser.newContext({ viewport: { width: 393, height: 852 } });
    await context.addInitScript(() => {
      const Native = window.Audio;
      const spy = { created: [], plays: 0, pauses: 0, active: 0, peak: 0 };
      window.__audioSpy = spy;
      function Wrapped(url) {
        const el = new Native(url);
        spy.created.push(String(url));
        const play = el.play.bind(el);
        const pause = el.pause.bind(el);
        let playing = false;
        el.play = function () {
          spy.plays += 1;
          const p = play();
          if (!playing) {
            playing = true;
            spy.active += 1;
            spy.peak = Math.max(spy.peak, spy.active);
          }
          p.catch(() => {
            if (playing) {
              playing = false;
              spy.active = Math.max(0, spy.active - 1);
            }
          });
          return p;
        };
        el.pause = function () {
          if (playing) {
            playing = false;
            spy.pauses += 1;
            spy.active = Math.max(0, spy.active - 1);
          }
          return pause();
        };
        return el;
      }
      Wrapped.prototype = Native.prototype;
      window.Audio = Wrapped;
    });
    const page = await context.newPage();
    page.on("console", (m) => m.type() === "error" && report.consoleErrors.push(`audio: ${m.text()}`));
    await powerOn(page);
    await page.evaluate(() => { window.location.hash = "#/sound/а"; });
    await page.getByText("Звук [а]").waitFor();
    await page.getByRole("button", { name: "Повторить звук" }).click();
    await page.waitForTimeout(120);
    await page.getByRole("button", { name: "Повторить звук" }).click();
    await page.waitForTimeout(120);
    const spy = await page.evaluate(() => window.__audioSpy);
    const usesLetterWav = spy.created.some((u) => /letter-.*\.wav$/.test(decodeURIComponent(u)));
    report.audioSpy = {
      plays: spy.plays,
      pauses: spy.pauses,
      peakActive: spy.peak,
      created: spy.created.map((u) => decodeURIComponent(u)),
      usesLetterWav,
      noOverlap: spy.peak <= 1,
    };
    await context.close();
  }

  await browser.close();

  const pass =
    report.viewport375?.horizontalOverflow === false &&
    report.reducedMotion?.horizontalOverflow === false &&
    report.reducedMotion?.runningAnimations === 0 &&
    report.audioSpy?.usesLetterWav === true &&
    report.audioSpy?.noOverlap === true &&
    report.audioSpy?.pauses >= 1 &&
    report.consoleErrors.length === 0;

  console.log(JSON.stringify({ pass, report }, null, 2));
  if (!pass) process.exit(2);
}

run().catch((error) => {
  console.error("QA_GAPS_FAILED", error);
  process.exit(1);
});
