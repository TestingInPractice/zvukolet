const path = require("path");
const { chromium } = require("/Users/halapinvv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");

const BASE = "http://localhost:5180/";
const OUT = path.resolve("docs/superpowers/qa/2026-12-14-articulation");

const VIEWPORTS = [
  { width: 393, height: 852 },
  { width: 360, height: 800 },
];

async function run() {
  const browser = await chromium.launch({
    executablePath:
      "/Users/halapinvv/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  });
  const consoleErrors = [];
  const results = [];

  for (const vp of VIEWPORTS) {
    const tag = `${vp.width}x${vp.height}`;
    const context = await browser.newContext({ viewport: vp, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`${tag}: ${msg.text()}`);
    });
    page.on("pageerror", (err) => consoleErrors.push(`${tag}: pageerror ${err.message}`));

    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Включить" }).click();
    await page.getByRole("button", { name: "Разминка для язычка" }).waitFor();
    await page.screenshot({ path: path.join(OUT, `${tag}-01-home.png`), fullPage: true });

    // letter view
    await page.evaluate(() => { window.location.hash = "#/view/а"; });
    await page.getByRole("button", { name: /Как говорить/ }).waitFor();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, `${tag}-02-letter-view.png`), fullPage: true });

    // open sound screen
    await page.getByRole("button", { name: /Как говорить/ }).click();
    await page.getByText("Звук [а]").waitFor();
    const prevDisabled = await page.getByRole("button", { name: "Предыдущая буква" }).isDisabled();
    const nextDisabled = await page.getByRole("button", { name: "Следующая буква" }).isDisabled();
    await page.screenshot({ path: path.join(OUT, `${tag}-03-sound-a.png`), fullPage: true });
    results.push({ tag, prevDisabledFirst: prevDisabled, nextDisabledFirst: nextDisabled });

    // next letter via sound nav
    await page.getByRole("button", { name: "Следующая буква" }).click();
    await page.getByText("Звук [б] / [б']").waitFor();
    await page.screenshot({ path: path.join(OUT, `${tag}-04-sound-b.png`), fullPage: true });

    // soft sign has no sound
    await page.evaluate(() => { window.location.hash = "#/sound/ь"; });
    await page.getByText("Звук без звука").waitFor();
    await page.screenshot({ path: path.join(OUT, `${tag}-05-sound-soft.png`), fullPage: true });

    // warm-up screen
    await page.evaluate(() => { window.location.hash = "#/exercises"; });
    await page.getByRole("button", { name: /Лошадка/ }).waitFor();
    await page.screenshot({ path: path.join(OUT, `${tag}-06-exercises.png`), fullPage: true });
    await page.getByRole("button", { name: /Лошадка/ }).click();
    await page.getByText("Пощёлкай кончиком языка").waitFor();
    await page.screenshot({ path: path.join(OUT, `${tag}-07-exercises-open.png`), fullPage: true });

    // horizontal overflow check
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    results.push({ tag, horizontalOverflow: overflow });

    await context.close();
  }

  await browser.close();
  console.log(JSON.stringify({ results, consoleErrors }, null, 2));
}

run().catch((error) => {
  console.error("QA_FAILED", error);
  process.exit(1);
});
