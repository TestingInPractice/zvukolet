const { chromium } = require("/Users/halapinvv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");

const EXEC =
  "/Users/halapinvv/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const BASE = "http://localhost:5180/";
const OUT = "docs/superpowers/qa/2026-12-14-articulation";
const VIEWPORTS = [
  { w: 360, h: 800 },
  { w: 375, h: 812 },
  { w: 393, h: 852 },
];

async function measure(page) {
  return page.evaluate(() => {
    const tiles = Array.from(document.querySelectorAll('button[aria-label^="Буква "]'));
    const first = tiles[0];
    const img = first ? first.querySelector("img") : null;
    const span = first ? first.querySelector("span") : null;
    const tileBox = first ? first.getBoundingClientRect() : null;
    const card = document.querySelector("section.phone-screen");
    const cardBox = card ? card.getBoundingClientRect() : null;
    return {
      letterCount: tiles.length,
      tileWidth: tileBox ? Math.round(tileBox.width) : 0,
      tileHeight: tileBox ? Math.round(tileBox.height) : 0,
      imgHeight: img ? Math.round(img.getBoundingClientRect().height) : 0,
      charFontPx: span ? parseFloat(getComputedStyle(span).fontSize) : 0,
      cardHeight: cardBox ? Math.round(cardBox.height) : 0,
      cardTop: cardBox ? Math.round(cardBox.top) : 0,
      viewportH: window.innerHeight,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      overflowY: document.documentElement.scrollHeight - window.innerHeight,
      hasTitle: document.body.innerText.includes("Смартфон для маленьких рук"),
    };
  });
}

async function run() {
  const browser = await chromium.launch({ executablePath: EXEC });
  const results = [];
  const consoleErrors = [];

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await context.newPage();
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(`${vp.w}: ${m.text()}`); });
    page.on("pageerror", (e) => consoleErrors.push(`${vp.w}: pageerror ${e.message}`));

    await page.goto(BASE, { waitUntil: "networkidle" });
    const power = page.getByRole("button", { name: "Включить" });
    if (await power.count()) await power.click();

    await page.waitForSelector('[aria-label="Кнопки букв"]');
    const letters = await measure(page);
    await page.screenshot({ path: `${OUT}/home-letters-${vp.w}.png`, fullPage: false });

    await page.click('[aria-label="Назад в настройки"]');
    await page.getByRole("button", { name: "Показать буквы" }).waitFor();
    const settings = {
      settingsVisible: await page.getByRole("button", { name: "Показать буквы" }).isVisible(),
      warmupVisible: await page.getByRole("button", { name: "Разминка для язычка" }).isVisible(),
      soundsVisible: await page.getByRole("button", { name: "Как произносить буквы" }).isVisible(),
      titleVisible: await page.getByText("Смартфон для маленьких рук").isVisible(),
      overflowX: await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    };
    await page.screenshot({ path: `${OUT}/home-settings-${vp.w}.png`, fullPage: false });

    await page.getByRole("button", { name: "Показать буквы" }).click();
    await page.waitForSelector('[aria-label="Кнопки букв"]');
    const backToLetters = await page.locator('[aria-label="Кнопки букв"]').count();

    results.push({ viewport: vp, letters, settings, backToLetters });
    await context.close();
  }

  await browser.close();

  const pass = results.every((r) => {
    const L = r.letters;
    return (
      L.letterCount === 33 &&
      L.tileWidth >= 78 &&
      L.tileHeight >= 56 &&
      L.imgHeight >= 32 &&
      L.charFontPx >= 18 &&
      L.hasTitle === false &&
      L.overflowX <= 1 &&
      L.overflowY <= 2 &&
      r.settings.settingsVisible &&
      r.settings.warmupVisible &&
      r.settings.soundsVisible &&
      r.settings.titleVisible &&
      r.settings.overflowX <= 1 &&
      r.backToLetters === 1
    );
  }) && consoleErrors.length === 0;

  console.log(JSON.stringify({ pass, consoleErrors, results }, null, 2));
  process.exit(pass ? 0 : 1);
}

run().catch((e) => { console.error(e); process.exit(2); });
