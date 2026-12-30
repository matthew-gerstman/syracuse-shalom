const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const { validate } = require("../src/js/property");
const { showAgent, familyEmail, tldr, jccCalendar, calendar } = require("../src/_data/site.json");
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
      await page.locator("#things-to-do > figure").scrollIntoViewIfNeeded();
      const [hero, downtown] = await page.evaluate(async () => {
        const photos = [".home-cover img", "#things-to-do > figure img"].map((sel) =>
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
      if (slow) assert(pixels(downtown) <= 800, downtown);
      for (const key of ["round-lake", "hanover"])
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
    assert(await page.isVisible("#about + #explore + #why h2"));
    assert.equal(await text("#about h2"), "Hi we’re Matthew and Leah.");
    assert.deepEqual(await page.locator("main h2").allTextContents(), [
      "Hi we’re Matthew and Leah.",
      "Jewish Infrastructure",
      "Things to do",
      "Housing",
      "Climate Change",
      "Active investment",
      ...(familyEmail ? ["Come over for Shabbat dinner"] : []),
    ]);
    const portrait = page.locator("#about .family-print img");
    await portrait.scrollIntoViewIfNeeded();
    assert(await portrait.evaluate(async (img) => {
      await img.decode();
      return img.currentSrc.includes("/founders-") &&
        Math.abs(img.clientWidth / img.clientHeight - img.naturalWidth / img.naturalHeight) < 0.01;
    }));
    assert.equal(
      await page.getByRole("link", { name: "JCC calendar", exact: true }).getAttribute("href"),
      jccCalendar,
    );
    assert(!fs.existsSync(path.join("_site", "events.html")));
    const prints = page.locator(".snapshots .snapshot");
    assert.deepEqual(
      await prints.evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
      [
        "things-to-do.html", tldr, jccCalendar,
        "neighborhoods.html", "micron.html", "homes.html#sales",
      ],
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert(await prints.evaluateAll((links) => links.every((link) =>
      getComputedStyle(link).transform === "none" &&
      link.querySelector("img").alt === "" && link.textContent.trim().length > 0
    )));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.locator("header").scrollIntoViewIfNeeded();
    if (familyEmail) {
      assert.match(await text("#about"), /Shabbat dinner/);
      const invitation = new URL(await page.getAttribute("#about a", "href"));
      assert.equal(
        await page.getAttribute("#shabbat-dinner a", "href"),
        invitation.href,
      );
      assert.equal(invitation.protocol, "mailto:");
      assert.equal(invitation.pathname, familyEmail);
      assert.equal(
        invitation.searchParams.get("subject"),
        "Shabbat in Syracuse",
      );
    }
    assert.equal(await page.locator(".home-cover a, .home-cover button").count(), 0);
    await page.click(".menu");
    assert(await page.isVisible("nav .mobile-contact"));
    assert(await page.isVisible("nav"));
    await page.keyboard.press("Escape");
    assert(!(await page.isVisible("nav")));
    assert.equal(
      (await text(".home-cover h1")).replace(/\s+/g, " "),
      "The kind of place you can raise a family",
    );
    assert.equal(
      await page
        .locator(".home-cover .eyebrow, .home-cover .scroll-link")
        .count(),
      0,
    );
    {
      await go("schools.html");
      assert.equal(await text("#schools h2"), "Hebrew Day School");
      assert.equal(
        await page.locator("#schools p a").getAttribute("href"),
        require("../src/_data/schools.js").daySchool.tuition,
      );
      const rows = page.locator("#districts tbody tr");
      assert.equal(await rows.count(), 9);
      assert.deepEqual(
        await rows.evaluateAll(async (rows) => Promise.all(rows.map(async (row) => {
          await row.querySelector("img").decode();
          return Array.from(row.querySelectorAll("td a"), a => a.textContent.trim());
        }))),
        [["A+", "10", "96%"], ["A+", "10", "96%"], ["A", "9", "93%"],
         ["A−", "7", "93%"], ["A−", "7", "91%"], ["B+", "7", "88%"],
         ["B+", "8", "93%"], ["B", "6", "89%"], ["C", "By school", "71%"]],
      );
      const checkSort = async (index, direction) => {
        const active = page.locator("#districts th[aria-sort]");
        assert.equal(await active.count(), 1);
        assert.equal(await active.evaluate(th => th.cellIndex), index);
        assert.equal(await active.getAttribute("aria-sort"), direction);
        const arrows = await page.locator("#districts thead span").evaluateAll(spans =>
          spans.map(span => getComputedStyle(span, "::before").content));
        assert.deepEqual(arrows, arrows.map((_, i) => i === index
          ? JSON.stringify(direction === "ascending" ? "↑" : "↓") : "none"));
      };
      await checkSort(1, "descending");
      const links = await rows.locator("td a").evaluateAll(as => as.map(a => a.href));
      assert.equal(new Set(links).size, 27);
      const headers = page.locator("#districts thead button");
      const scroll = page.locator(".district-scroll");
      assert(await scroll.evaluate(el => el.scrollWidth > el.clientWidth && el.scrollHeight > el.clientHeight));
      assert.equal(await rows.nth(3).locator("th").innerText(), "West Genesee");
      const cutoff = await scroll.evaluate(el => {
        const next = el.querySelector("tbody tr:nth-child(5)").getBoundingClientRect();
        return (el.getBoundingClientRect().bottom - next.top) / next.height;
      });
      assert(Math.abs(cutoff - 0.5) < 0.03, "Half of the fifth row should be visible");
      for (const [index, first, reversed] of [
        [0, "Baldwinsville", "Westhill"], [1, "A+", "C"],
        [2, "10", "6"], [3, "96%", "71%"],
      ]) {
        const button = headers.nth(index);
        for (const expected of [first, reversed]) {
          await button.click();
          await checkSort(index, (expected === first) === (index === 0) ? "ascending" : "descending");
          assert.equal((await rows.first().locator("a").nth(index).textContent()).trim(), expected);
          if (index === 2) assert.equal(await rows.last().locator("th a").textContent(), "Syracuse City");
        }
      }
      for (const [name, url] of [
        ["Fayetteville-Manlius", "https://www.fmschools.org/"],
        ["Jamesville-DeWitt", "https://www.jamesvilledewitt.org/"],
        ["Skaneateles", "https://www.skanschools.org/"],
      ]) {
        assert.equal(await rows.getByRole("link", {name, exact:true}).getAttribute("href"), url);
      }
    }

    await go("community.html");
    assert.deepEqual(
      await page.locator("#community-events a.snapshot").evaluateAll(links =>
        links.map(link => [link.getAttribute("href"), Boolean(link.querySelector("img"))])),
      [[jccCalendar, true], [calendar, true], [tldr, true]],
    );
    if (showAgent) {
      for (const [action, reason, message] of [
        [".cta", "visit", /arrange a tour/],
        [".link", "showing", /see homes/],
      ]) {
        await go("micron.html");
        await openContact(".closing " + action);
        assert.equal(await value("[name=reason]"), reason);
        await page.click("[data-copy]");
        assert.match(await page.evaluate(() => window.copied), message);
      }
    } else {
      assert.equal(await page.locator('a[href*="agent.html"]').count(), 0);
      await go("agent.html?reason=showing&budget=350000");
      assert.equal(await page.locator("#contact").count(), 0);
      assert.equal(
        await page.getAttribute('meta[name="robots"]', "content"),
        "noindex",
      );
      assert.equal(await page.getAttribute("main .cta", "href"), "visit.html");
    }
    await go("index.html#explore");
    await page.waitForSelector(".imap-stage.ready");
    const { places: drawn, layers, centers } = require("../src/_data/homeMap.js");
    const placeIds = new Set(drawn.map(p => p.id));
    const centerIds = new Set([...placeIds, ...Object.keys(centers), ...require("../src/_data/atlas.js").areas.map(a => a.id)]);
    assert.deepEqual(new Set(drawn.map(p => p.layer)), new Set(Object.keys(layers)));
    const presets = require("../src/_data/mapPresets.json");
    for (const preset of Object.values(presets)) {
      for (const layer of [...preset.layers, ...preset.filters || []]) assert.ok(layers[layer], `Unknown map layer: ${layer}`);
      for (const id of [...preset.include || [], ...preset.exclude || []]) assert.ok(placeIds.has(id), `Unknown place: ${id}`);
      for (const center of [preset.center, preset.mobileCenter]) {
        if (typeof center === "string") assert.ok(centerIds.has(center), `Unknown center: ${center}`);
      }
    }
    const countFor = key => drawn.filter(p => presets[key].layers.includes(p.layer)).length;
    assert.equal(await page.locator(".imap-place").count(), countFor("index"));
    assert.equal(await page.locator(".imap-place svg").count(), countFor("index"));
    const spot = page.locator(".imap-place").first();
    const position = () => spot.evaluate((el) => el.style.transform);
    const rest = await position();
    await page.locator(".imap-stage").press("ArrowRight");
    await page.waitForFunction((old) => document.querySelector(".imap-place").style.transform !== old, rest);
    const stage = await page.locator(".imap-stage").boundingBox();
    const keyed = await position();
    await page.mouse.move(stage.x + 200, stage.y + 250);
    await page.mouse.down();
    await page.mouse.move(stage.x + 80, stage.y + 170, { steps: 6 });
    await page.mouse.up();
    await page.waitForFunction((old) => document.querySelector(".imap-place").style.transform !== old, keyed);
    assert(!(await page.isVisible(".imap-info")));
    await go("retro.html#explore");
    await page.waitForSelector(".imap-stage.ready");
    assert.equal(await page.locator(".imap-place").count(), countFor("retro"));
    assert.equal(await page.locator(".imap-town.eruv").count(), 0);
    await page.locator('.imap-place[aria-label="Megaton Games"]').focus();
    await page.keyboard.press("Enter");
    assert.match(await text(".imap-info"), /2533 James Street/);
    assert.match(await page.getAttribute(".imap-info .goto a:last-child", "href"), /maps\/dir/);
    await page.keyboard.press("Escape");
    assert(!(await page.isVisible(".imap-info")));
    await page.click('.imap-zoom [data-z="-1"]');
    await page.click('.imap-zoom [data-z="1"]');
    assert(await page.isDisabled('.imap-zoom [data-z="1"]'));
    await page.route("**/maps/syracuse-home.js", (route) => route.abort());
    await go("index.html");
    await page.locator("#explore").scrollIntoViewIfNeeded();
    await page.waitForSelector(".unavailable .imap-fallback");
    assert(await page.isVisible(".imap-fallback a"));
    await page.unroute("**/maps/syracuse-home.js");
    await go("schools.html#explore");
    await page.waitForSelector("#explore .imap-stage.ready");
    assert(await page.isVisible("main > #districts:first-child + .school-options + #explore .imap-stage"));
    assert(!await page.isVisible("#explore .map-toolbar"));
    assert.equal(await page.locator("#explore .imap-title").count(), 0);
    await page.locator(".imap-stage").press("ArrowRight");
    const beforeDistrict = await page.evaluate(() => window.syracuseMap.view());
    const overview = await page.locator(".imap-place").count();
    assert(overview > 0);
    await page.locator(".imap-town.district button", {hasText: "Jamesville-DeWitt"}).click();
    const jewishPlaces = drawn.filter(p => ["synagogues","education","jewish"].includes(p.layer) && !presets.schools.exclude.includes(p.id));
    assert.deepEqual(await page.locator(".imap-place:not(.campus)").evaluateAll(nodes => nodes.map(n=>n.getAttribute("aria-label"))), jewishPlaces.map(p=>p.title));
    assert.deepEqual(await page.locator(".imap-ratings a").allTextContents(), ["Niche A","GreatSchools (HS) 9/10","NYSED grad. 93%"]);
    assert.equal(await page.locator(".imap-place.campus").count(), 5);
    assert(await page.isVisible(".imap-town.eruv"));
    assert(await page.isVisible(".imap-credit"));
    assert.equal(await text(".imap-district strong"), "Jamesville-DeWitt");
    await page.getByRole("button", {name:"Back to all districts"}).click();
    await page.waitForSelector(".imap-flight", {state:"detached"});
    assert.deepEqual(await page.evaluate(() => window.syracuseMap.view()), beforeDistrict);
    assert(!await page.isVisible(".imap-district"));
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.locator(".imap-town.district button", {hasText:"Jamesville-DeWitt"}).click();
    assert(await page.isVisible(".imap-district"));
    assert.equal(await page.locator(".imap-flight").count(),0);
    await page.locator(".imap-stage").press("Escape");
    assert(!await page.isVisible(".imap-district"));
    await page.emulateMedia({reducedMotion:"no-preference"});
    assert.equal(await page.locator(".imap-place").count(), overview);
    assert.equal(await page.locator(".imap-place.campus").count(), 0);
    assert(await page.isVisible(".imap-town.eruv"));
    await go("school-map.html");
    await page.waitForSelector("#explore .imap-stage.ready");
    const picker = page.locator(".map-toolbar select");
    const districts = require("../src/_data/schoolMap.json");
    for (const district of districts) {
      await picker.selectOption({label: district.name});
      assert.equal(await page.locator(".imap-ratings a").count(), district.name === "Lyncourt" ? 1 : 3);
      assert.equal(await page.locator(".imap-place.campus svg").count(), district.schools.length);
      assert.equal(await page.locator(".imap-place:not(.campus)").count(), drawn.length - 3);
    }
    await picker.selectOption({label: "Syracuse City"});
    assert.equal(await page.locator('.campus[aria-label="Syracuse STEAM High School"]').count(), 1);
    assert.equal(await page.locator('.campus[aria-label*="Sheriff"]').count(), 0);
    await picker.selectOption({label: "Jamesville-DeWitt"});
    await page.locator(".imap-place.campus").first().click();
    await page.waitForSelector(".imap-info.kept");
    assert.match(await text(".imap-info"), /Jamesville Elementary School/);
    await picker.selectOption({label: "All districts"});
    assert.equal(await page.locator(".imap-place.campus").count(), 0);
    await page.locator(".imap-town.district button", {hasText: "Jamesville-DeWitt"}).click();
    assert.equal(await page.locator(".imap-place.campus").count(), 5);
    await go("neighborhoods.html#explore");
    await page.waitForSelector(".imap-stage.ready");
    assert.equal(await page.locator(".imap-place").count(), countFor("neighborhoods"));
    assert.equal(await page.locator('[href="#five"], [href="#compare"], [data-compare]').count(), 0);
    assert(await page.isVisible("#five h2"));
    const nearby = await page.getAttribute('a[href="map.html?near=camillus"]', "href");
    await go(nearby + "#explore");
    await page.waitForSelector(".imap-stage.ready");
    assert(await page.isDisabled('.imap-zoom [data-z="1"]'));
    assert.equal(await page.locator(".imap-place").count(), drawn.length);
    assert(!fs.existsSync(path.join("_site", "cost-of-living.html")));
    await go("map.html?district=jamesville-dewitt#explore");
    await page.waitForSelector(".imap-stage.ready");
    assert.equal(await page.locator(".imap-place.campus").count(), 5);
    await page.locator(".map-toolbar summary").click();
    await page.getByLabel("Map boundaries").selectOption("none");
    assert.equal(await page.locator(".imap-town.district").count(), 0);
    await go("map-builder.html");
    await page.waitForSelector(".imap-stage.ready");
    const preset = page.locator("#map-page");
    assert.equal(await page.locator("#map-page option").count(), Object.keys(presets).length);
    for (const id of Object.keys(presets)) {
      await preset.selectOption(id);
      assert.equal(await page.locator(".imap-town.eruv").count(), Number(presets[id].eruv));
      assert.equal(await page.locator(".imap-place svg").count(), await page.locator(".imap-place").count());
    }
    await preset.selectOption("index");
    await page.locator("#map-settings [name=eruv]").uncheck();
    await page.locator("#map-settings [name=boundaries]").selectOption("none");
    const checkedLayers = page.locator("#builder-layers input:checked");
    while (await checkedLayers.count()) await checkedLayers.first().uncheck();
    assert.equal(await page.locator(".imap-place").count(),0);
    await page.click("#phone-view");
    await page.click("#take-view");
    await page.reload();
    await page.waitForSelector(".imap-stage.ready");
    assert.equal(await page.locator(".imap-place").count(), 0);
    const [download] = await Promise.all([page.waitForEvent("download"),page.click("#export-maps")]);
    const exported = JSON.parse(fs.readFileSync(await download.path(),"utf8"));
    assert.deepEqual(exported.index.layers, []);
    assert.deepEqual(exported.schools,presets.schools);
    assert(Array.isArray(exported.index.mobileCenter));
    await page.click("#reset-map");
    assert.equal(await page.locator(".imap-place").count(),countFor("index"));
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
      assert.equal(
        await page.locator('#itinerary a[href="homes.html"]').count(),
        1,
      );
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
        heading: document
          .querySelector(".home-cover h1")
          .getBoundingClientRect().bottom,
        caption: document
          .querySelector(".home-cover .location")
          .getBoundingClientRect().bottom,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      assert.equal(metrics.scheme, "dark");
      assert(
        metrics.heading <= height && metrics.caption <= height,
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
      "pages on mobile and desktop, visit, contact, calendar, map, flight, listing and editor flows",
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
