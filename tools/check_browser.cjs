const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const { validate } = require("../src/js/property");
const { showAgent } = require("../src/_data/site.json");
const dates = require("../src/_content/events.json");
const base = pathToFileURL(path.resolve("_site") + "/");
async function checkFlights(browser, page) {
  const data = require("../src/_data/flights.json");
  const codes = Object.values(data).flatMap((cities) =>
    cities.flatMap((city) => city.airports.map((airport) => airport.code)),
  );
  const schedules = page.locator(".rows a");
  const scheduleURL = (code) => {
    // The bare DFW code opens a metro-wide search on Google Flights.
    const airport =
      code === "DFW" ? "Dallas Fort Worth International Airport (DFW)" : code;
    return `https://www.google.com/travel/flights?q=Nonstop+flights+from+SYR+to+${encodeURIComponent(airport)}&hl=en&gl=US`;
  };
  assert.equal(await page.locator(".flight-guide .credits").count(), 0);
  assert.deepEqual(
    await schedules.evaluateAll((links) => links.map((link) => link.href)),
    ["JFK", "LGA"].map(scheduleURL),
  );
  assert.deepEqual(
    await page.locator(".routes strong").allTextContents(),
    codes,
  );
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(await page.locator(".airspace .count").count(), 0);
  assert.deepEqual(await page.locator(".rows strong").allTextContents(), [
    "JFK",
    "LGA",
  ]);
  await page.locator(".airspace .city[data-city=MCO]").click();
  assert.equal(await page.innerText("#destination"), "Orlando");
  assert.equal(await page.locator(".airspace .count").count(), 0);
  await page.locator(".city[data-city=PIE]").click();
  assert.equal(await page.innerText(".rows strong"), "PIE");
  await page.locator(".city[data-city=TPA]").click();
  assert.equal(await page.innerText(".rows strong"), "TPA");
  await page.click("#mode");
  assert.equal(
    await page.innerText("#found"),
    `${data.Florida.flatMap((c) => c.airports).length} airports`,
  );
  const search = page.locator(".find input");
  await search.fill("allegiant");
  const visible = page.locator(".result:visible");
  assert((await visible.count()) > 0);
  for (const row of await visible.allTextContents())
    assert(row.includes("Allegiant"));
  await page.keyboard.press("Escape");
  assert(await page.isVisible(".airspace"));
  await page.setViewportSize({ width: 1220, height: 950 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.locator(".regions button").first().click();
  await page.locator(".city[data-city=DEN]").press("Enter");
  assert.equal(await page.innerText("#destination"), "Denver");
  assert(
    await page
      .locator(".city[data-city=DEN]")
      .evaluate((el) => el === document.activeElement),
  );
  await page.click("#mode");
  await search.fill("iad");
  assert.equal(await visible.count(), 1);
  await visible.click();
  assert.equal(await page.innerText("#destination"), "Washington, DC");
  assert.equal(await schedules.count(), 2);
  assert.equal(
    await page.locator(".rows a:focus").getAttribute("data-code"),
    "IAD",
  );
  const plain = await browser.newPage({ javaScriptEnabled: false });
  try {
    await plain.goto(new URL("getting-here.html", base).href);
    const fallback = plain.locator(".routes a:visible");
    assert.deepEqual(
      await fallback.evaluateAll((links) => links.map((link) => link.href)),
      codes.map(scheduleURL),
    );
  } finally {
    await plain.close();
  }
}

// Each context has an empty cache so a large image from the previous
// device cannot satisfy a test of a smaller one.
async function checkResponsiveImages(browser) {
  for (const [width, dpr, slow] of [
    [382, 1, false],
    [382, 3, false],
    [382, 3, true],
    [1440, 2, false],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 720 },
      deviceScaleFactor: dpr,
      isMobile: width < 500,
    });
    try {
      const requested = [];
      await page.route(/^https?:/, (route) => route.abort());
      await page.addInitScript(
        (slow) =>
          Object.defineProperty(navigator, "connection", {
            value: { saveData: slow, effectiveType: slow ? "3g" : "4g" },
          }),
        slow,
      );
      page.on("request", (request) => {
        if (request.url().includes("/photos/")) requested.push(request.url());
      });
      await page.goto(new URL("index.html", base).href);
      await page.locator(".school").scrollIntoViewIfNeeded();
      const [hero, school] = await page.evaluate(async () => {
        const photos = [".hero img", ".school img"].map((sel) =>
          document.querySelector(sel),
        );
        await Promise.all(photos.map((img) => img.decode()));
        return photos.map((img) => img.currentSrc);
      });
      assert.equal(hero.includes("-portrait-"), width < 500);
      assert.match(hero, /\.avif$/);
      const pixels = (url) => Number(url.match(/-(\d+)\.avif$/)[1]);
      assert(
        pixels(hero) >= width * dpr && pixels(hero) < width * dpr * 1.4,
        hero,
      );
      if (slow) assert(pixels(school) <= 800, school);
      for (const key of ["round-lake", "childhood"])
        assert.equal(
          requested.filter((url) => url.includes("/" + key + "-")).length,
          1,
          "Duplicate request for " + key,
        );
    } finally {
      await page.close();
    }
  }
}
const start = async () => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 840 },
    });
    const errors = [];
    page.setDefaultTimeout(20000);
    page.on("pageerror", (err) => errors.push(page.url() + " " + err.message));
    // Keep the test local, including on the map and the contact page.
    await page.route(/^https?:/, (r) => r.abort());
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (s) => (window.copied = s) },
      }),
    );
    const go = async (name) => {
      await page.goto(new URL(name, base).href);
    };
    // The contact page uses a deferred script to prefill the form from the URL.
    const openContact = async (selector) => {
      await page.click(selector);
      await page.waitForURL("**/agent.html?**");
      await page.waitForFunction(
        () => !!document.querySelector("#contact")?.onsubmit,
      );
    };
    const value = (s) => page.inputValue(s);
    const text = (s) => page.innerText(s);
    await go("index.html");
    assert.equal(await text("header .brand"), "Jewish Syracuse");
    assert.equal(await page.locator(".facts > a").count(), 4);
    assert.equal(await page.locator(".season-grid > a").count(), 4);
    await page.click(".menu");
    assert(await page.isVisible("nav .mobile-contact"));
    assert(await page.isVisible("nav"));
    await page.keyboard.press("Escape");
    assert(!(await page.isVisible("nav")));
    assert.equal(
      (await text(".hero h1")).replace(/\s+/g, " "),
      "The kind of place you can raise a family",
    );
    assert.equal(
      await page.locator(".hero .eyebrow, .hero .scroll-link").count(),
      0,
    );
    for (const name of ["index", "schools"]) {
      await go(name + ".html");
      assert.equal(await text(".school h2"), "Syracuse Hebrew Day School");
      assert.equal(
        await page.locator(".school .cta").getAttribute("href"),
        "jewish-education.html",
      );
      for (const [i, section] of [
        "elementary",
        "elementary",
        "middle",
        "middle",
        "high",
      ].entries()) {
        await page.click('[data-age="' + i + '"]');
        const panel = page.locator(".age:visible");
        assert.equal(await panel.getAttribute("id"), "grade-" + i);
        assert.deepEqual(
          await panel
            .locator("a")
            .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
          [
            "fayetteville-manlius.html#" + section,
            "jamesville-dewitt.html#" + section,
          ],
        );
      }
      assert.equal(
        await page.locator('a[href="skaneateles-schools.html"]').count(),
        1,
      );
    }
    await page.click(".age:visible .district:last-child");
    await page.waitForURL("**/jamesville-dewitt.html#high");
    assert.match(await text("#high"), /Rochester Institute/);
    await go("index.html");
    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/New_York",
    }).format(new Date());
    assert.equal(
      await page.locator(".event:visible").count(),
      Math.min(3, dates.filter((e) => e.date >= today).length),
    );
    if (showAgent) {
      for (const [action, reason, message] of [
        [".cta", "visit", /arrange a tour/],
        [".link", "showing", /see homes/],
      ]) {
        await go("index.html");
        await openContact(".closing " + action);
        assert.equal(await value("[name=reason]"), reason);
        await page.click("[data-copy]");
        assert.match(await page.evaluate(() => window.copied), message);
      }
    } else {
      assert.equal(await page.locator('a[href*="agent.html"]').count(), 0);
      await go("agent.html?reason=showing&budget=350000");
      assert.equal(await page.locator("#contact").count(), 0);
      assert.equal(await page.getAttribute('meta[name="robots"]', "content"), "noindex");
      assert.equal(await page.getAttribute("main .cta", "href"), "visit.html");
    }
    await go("neighborhoods.html");
    // The offline map swaps the tile layer for a link, changing the layout.
    await page.locator("[data-map]").scrollIntoViewIfNeeded();
    await page.locator(".map-unavailable").waitFor();
    await page.click('button[data-url="manlius.html"]');
    assert.equal(
      await page.getAttribute(".selected a", "href"),
      "manlius.html",
    );
    await page.locator("[data-compare]").first().selectOption("manlius");
    assert.match(await text("[data-summary]"), /Manlius/);
    await go("homes.html");
    await page.click('[data-max="350000"]');
    assert.match(
      await page.getAttribute("[data-search]", "href"),
      /price-na-350000$/,
    );
    if (showAgent) {
      await openContact("[data-showing]");
      assert.equal(await value("[name=reason]"), "showing");
      assert.match(await value("[name=message]"), /350,000/);
    } else {
      assert.equal(await page.locator("[data-showing]").count(), 0);
      assert.match(await text("[data-search-note]"), /350,000/);
    }
    await go("cost-of-living.html?price=360000&tax=12000");
    assert.equal(await value("[name=price]"), "360000");
    await page.fill("[name=rate]", "0");
    assert.equal(await text("#housing"), "$2,300");
    await page.fill("[name=down]", "100");
    assert.equal(await text("#housing"), "$1,500");
    await page.click("[data-share]");
    const saved = await page.evaluate(() => window.copied);
    assert(saved.includes("#price=360000"));
    await go("index.html");
    await page.goto(saved);
    assert.equal(await text("#housing"), "$1,500");
    await page.fill("[name=down]", "101");
    assert(await page.isDisabled("[data-share]"));
    await go("visit.html?shabbat=1");
    await page.selectOption("select", "Summer");
    await page.check("[name=park]");
    await page.check("[name=kids]");
    const plan = await text("#itinerary");
    assert(plan.indexOf("Saturday") < plan.indexOf("Sunday morning"));
    assert(plan.indexOf("Sunday morning") < plan.indexOf("Green Lakes"));
    assert.equal(await page.locator("[data-directions] a").count(), 2);
    await page.click("[data-share]");
    const trip = await page.evaluate(() => window.copied);
    await go("index.html");
    await page.goto(trip);
    assert.equal(await text("#itinerary"), plan);
    if (showAgent) {
      await openContact("[data-arrange]");
      assert.equal(await value("[name=reason]"), "both");
      await page.click("[data-copy]");
      assert.match(
        await page.evaluate(() => window.copied),
        /Hi Leah,[\s\S]*Green Lakes/,
      );
    } else {
      assert.equal(await page.locator("[data-arrange]").count(), 0);
      assert.match(plan, /open house/);
      assert.equal(await page.locator('#itinerary a[href="homes.html"]').count(), 1);
      assert.equal(await page.locator('a[href*="agent.html"]').count(), 0);
    }
    await go("editor.html");
    const data = {
      id: "sample-id",
      address: "Test & Example",
      checked: "2026-10-02",
      beds: "3",
      baths: "2.5",
      sqft: "1600",
      price: "399000",
      tax: "5000",
      district: "Example",
      broker: "Test",
      note: "Test only",
      source: "https://example.org/",
      images: "https://example.org/one.jpg\nhttps://example.org/two.jpg",
    };
    for (const [name, v] of Object.entries(data))
      await page.fill("#property [name=" + name + "]", v);
    await page.check("#property [type=checkbox]");
    assert(
      await page.evaluate(() =>
        document.querySelector("#property").checkValidity(),
      ),
    );
    await page.click("#property .cta");
    await page.click("[data-export]");
    const draft = JSON.parse(await page.evaluate(() => window.copied));
    validate(draft);
    const sample = draft.at(-1);
    assert.equal(sample.baths, 2.5);
    assert.equal(sample.images.length, 2);
    assert.throws(() => validate([sample, sample]));
    assert.throws(() =>
      validate([{ ...sample, source: "javascript:void(0)" }]),
    );
    await page.locator("[data-existing] button").last().click();
    assert.equal(await value("[name=address]"), data.address);
    await page.selectOption("[name=status]", "Pending");
    await page.check("#property [type=checkbox]");
    await page.click("#property .cta");
    assert.match(await text("[data-existing]"), /Pending/);
    const filenames = fs.readdirSync(base).filter((f) => f.endsWith(".html"));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const file of filenames) {
        if (file === "editor.html") page.once("dialog", (d) => d.dismiss());
        await go(file);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator("h1").count(), 1, file);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          file + " overflows at " + width,
        );
      }
    }
    // Safari's compact outer display, expanded display and side-by-side view.
    await page.emulateMedia({ colorScheme: "dark" });
    await go("index.html");
    for (const [width, height] of [
      [382, 580],
      [594, 368],
      [669, 867],
      [951, 585],
      [385, 571],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      const metrics = await page.evaluate(() => ({
        scheme: getComputedStyle(document.documentElement).colorScheme,
        actions: document.querySelector(".hero .pair").getBoundingClientRect()
          .bottom,
        caption: document.querySelector(".caption").getBoundingClientRect()
          .bottom,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      assert.equal(metrics.scheme, "dark");
      assert(
        metrics.actions <= height && metrics.caption <= height,
        "Home content clipped at " + width,
      );
      assert(!metrics.overflow, "Home overflows at " + width);
    }
    await page.click('a[href="getting-here.html"]');
    await checkFlights(browser, page);
    await page.emulateMedia({ colorScheme: "light" });
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).colorScheme,
      ),
      "light",
    );
    await checkResponsiveImages(browser);
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      filenames.length,
      "pages on mobile and desktop, visit, contact, budget, calendar, map, flight, listing and editor flows",
    );
  } finally {
    await browser.close();
  }
};
start().catch((e) => {
  console.error(e);
  if (process.env.GITHUB_ACTIONS) {
    const report = String(e.stack || e)
      .slice(0, 1600)
      .replaceAll("%", "%25")
      .replaceAll("\r", "%0D")
      .replaceAll("\n", "%0A");
    console.error("::error title=Browser test failed::" + report);
  }
  process.exitCode = 1;
});
