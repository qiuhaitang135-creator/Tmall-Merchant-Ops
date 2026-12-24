const { chromium } = require("playwright"),
  assert = require("node:assert"),
  fs = require("fs"),
  url = require("url");
(async () => {
  const b = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 820 } }),
      errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    const target =
      process.env.DEMO_URL ||
      url.pathToFileURL(require("path").resolve("docs/index.html")).href;
    await p.goto(target);
    const shot = async (name) => {
      if (process.env.SCREENSHOTS === "1")
        await p.screenshot({ path: "assets/" + name + ".png" });
    };
    p.setDefaultTimeout(15000);
    const click = (s) => p.locator(s).first().click(),
      txt = (s) => p.locator(s).innerText();
    await shot("overview");
    assert((await txt("#content")).includes("336,306"));
    await click("nav button:nth-child(2)");
    await click(".tabs button:nth-child(2)");
    console.log(await txt(".tabs"));
    await click("#shoprows tr[data-id]");
    await p.fill("#memo", "=test");
    await p.selectOption("#state", "待复查");
    await click("#modal .primary");
    async function download() {
      let [file] = await Promise.all([
        p.waitForEvent("download"),
        click("button.primary"),
      ]);
      return fs.readFileSync(await file.path(), "utf8");
    }
    assert((await download()).includes("'=test"));
    await p.reload();
    await click("nav button:nth-child(2)");
    await click(".tabs button:nth-child(2)");
    assert((await txt("#shoprows")).includes("待复查"));
    await click("nav button:nth-child(3)");
    assert((await txt(".stats")).includes("34,058"));
    assert.equal((await download()).split("\r\n").length, 21);

    await p.selectOption('[aria-label="跟进名额"]', "30");
    assert((await txt(".stats")).includes("44,797"));
    assert((await txt(".stats")).includes("3,143"));
    await p.evaluate(() => window.scrollTo(0, 0));
    await shot("backtest");
    for (let m of [1028, 1104, 1111]) {
      await p.selectOption("#month", String(m));
      await p.selectOption('[aria-label="跟进名额"]', "10");
      for (let i = 1; i <= 3; i++) {
        await click(".tabs button:nth-child(" + i + ")");
        assert.equal(await p.locator(".tabs button.on").count(), 1);
      }
      await click("nav button");
      await click("nav button:nth-child(3)");
    }
    for (let width of [390, 1024, 1280]) {
      await p.setViewportSize({ width, height: 800 });
      for (let i of [1, 2, 3, 4]) {
        await click("nav button:nth-child(" + i + ")");
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
    }
    await p.setViewportSize({ width: 1366, height: 820 });
    await p.goto(target + "#backtest-30");
    await p.waitForSelector('[aria-label="跟进名额"]');
    assert((await txt(".stats")).includes("44,797"));
    await p.goto(target + "#merchants");
    await p.fill("input", "3698");
    await click("#shoprows tr[data-id]");
    assert((await txt("#modal")).includes("10.93%"));
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
