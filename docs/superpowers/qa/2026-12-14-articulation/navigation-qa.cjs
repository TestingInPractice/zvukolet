const { chromium } = require("/Users/halapinvv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");

const EXEC =
  "/Users/halapinvv/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const BASE = "http://localhost:5180/";

const results = [];
const consoleErrors = [];

async function run() {
  const browser = await chromium.launch({ executablePath: EXEC });
  const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => consoleErrors.push("pageerror: " + e.message));

  await page.goto(BASE, { waitUntil: "networkidle" });
  const powerBtn = page.getByRole("button", { name: "Включить" });
  if (await powerBtn.count()) {
    await powerBtn.click();
  }

  const setHash = (h) => page.evaluate((x) => { window.location.hash = x; }, h);
  const dec = (h) => decodeURIComponent(h);

  await setHash("#/sounds");
  await page.waitForSelector('[aria-label="Список букв"]');
  await page.click('[aria-label="Как произносить букву а"]');
  await page.waitForFunction(() => document.body.innerText.includes("Звук ["));
  const aOpenHash = await page.evaluate(() => window.location.hash);
  const aHeading = (await page.locator("p", { hasText: /^Звук \[/ }).first().innerText()).trim();
  await page.click('[aria-label="Назад к букве"]');
  await page.waitForSelector('[aria-label="Список букв"]');
  const aBackHash = await page.evaluate(() => window.location.hash);
  results.push({
    scenario: "index #/sounds -> sound -> back",
    openHash: dec(aOpenHash),
    heading: aHeading,
    backHash: dec(aBackHash),
    pass: dec(aOpenHash) === "#/sound/а" && dec(aBackHash) === "#/sounds",
  });

  await setHash("#/view/а");
  await page.waitForSelector('[aria-label^="Как говорить букву"]');
  await page.click('[aria-label^="Как говорить букву"]');
  await page.waitForFunction(() => document.body.innerText.includes("Звук ["));
  const bOpenHash = await page.evaluate(() => window.location.hash);
  await page.click('[aria-label="Назад к букве"]');
  await page.waitForSelector('[aria-label^="Как говорить букву"]');
  const bBackHash = await page.evaluate(() => window.location.hash);
  results.push({
    scenario: "view #/view/а -> sound -> back",
    openHash: dec(bOpenHash),
    backHash: dec(bBackHash),
    pass: dec(bOpenHash) === "#/sound/а" && dec(bBackHash) === "#/view/а",
  });

  await browser.close();
  const pass = results.every((r) => r.pass) && consoleErrors.length === 0;
  console.log(JSON.stringify({ pass, consoleErrors, results }, null, 2));
  process.exit(pass ? 0 : 1);
}

run().catch((e) => {
  console.error(e);
  process.exit(2);
});
