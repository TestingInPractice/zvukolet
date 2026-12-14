const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("/Users/halapinvv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");

const DIST = path.resolve("dist");
const PORT = 4174;
const BASE = `http://localhost:${PORT}/`;
const OUT = path.resolve("docs/superpowers/qa/2026-12-14-articulation");
const EXEC =
  "/Users/halapinvv/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".wav": "audio/wav",
  ".ico": "image/x-icon",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, BASE).pathname);
      let filePath = path.join(DIST, urlPath);
      if (urlPath === "/" || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST, "index.html");
      }
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end("not found");
          return;
        }
        res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
        res.end(data);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

(async () => {
  let server = await startServer();
  const browser = await chromium.launch({ executablePath: EXEC });
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const jsErrors = [];
  const mediaWarnings = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    // Non-precached media (images/audio never fetched online) is expected to miss offline.
    if (/Failed to load resource/.test(t)) mediaWarnings.push(t);
    else jsErrors.push(t);
  });
  page.on("pageerror", (e) => jsErrors.push(`pageerror ${e.message}`));
  const report = {};

  await page.goto(BASE, { waitUntil: "load" });
  report.swActive = await page.evaluate(async () => Boolean((await navigator.serviceWorker.ready).active));
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(800);
  report.controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  report.cacheUrls = await page.evaluate(async () => {
    const n = (await caches.keys())[0];
    const c = await caches.open(n);
    return (await c.keys()).map((k) => new URL(k.url).pathname);
  });

  // Simulate a real user going offline: the origin server disappears.
  await new Promise((resolve) => {
    server.closeAllConnections?.();
    server.close(() => resolve());
  });
  server = null;

  await page.reload({ waitUntil: "load" }).catch((e) => (report.reloadError = e.message));
  await page.waitForTimeout(800);
  report.offlineHtmlServed = await page.evaluate(() => document.documentElement.outerHTML.length);
  report.powerButton = await page.getByRole("button", { name: "Включить" }).isVisible().catch(() => false);

  if (report.powerButton) {
    await page.getByRole("button", { name: "Включить" }).click();
    await page.waitForSelector('[aria-label="Кнопки букв"]', { timeout: 5000 });
    report.offlineHome = true;
    await page.screenshot({ path: path.join(OUT, "offline-home-letters.png"), fullPage: true });

    await page.click('[aria-label="Назад в настройки"]');
    await page.getByRole("button", { name: "Разминка для язычка" }).waitFor({ timeout: 5000 });
    report.offlineSettings = true;
    await page.screenshot({ path: path.join(OUT, "offline-home-settings.png"), fullPage: true });

    await page.evaluate(() => { window.location.hash = "#/sound/а"; });
    await page.getByText("Звук [а]").waitFor({ timeout: 5000 });
    await page.screenshot({ path: path.join(OUT, "offline-sound-a.png"), fullPage: true });
    report.offlineSoundScreen = true;

    await page.evaluate(() => { window.location.hash = "#/exercises"; });
    await page.getByRole("button", { name: /Лошадка/ }).waitFor({ timeout: 5000 });
    await page.screenshot({ path: path.join(OUT, "offline-exercises.png"), fullPage: true });
    report.offlineExercisesScreen = true;
  }

  await browser.close();

  const pass =
    report.swActive === true &&
    report.controlled === true &&
    report.powerButton === true &&
    report.offlineHome === true &&
    report.offlineSettings === true &&
    report.offlineSoundScreen === true &&
    report.offlineExercisesScreen === true &&
    jsErrors.length === 0;

  report.mediaWarnings = mediaWarnings.length;
  console.log(JSON.stringify({ pass, report, jsErrors, mediaWarningCount: mediaWarnings.length }, null, 2));
  process.exit(pass ? 0 : 2);
})().catch((e) => {
  console.error("OFFLINE_SERVER_QA_FAILED", e);
  process.exit(1);
});
