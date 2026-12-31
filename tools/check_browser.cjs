const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const { familyEmail, tldr, jccCalendar, calendar } = require("../src/_data/site.json");
const base = pathToFileURL(path.resolve("_site") + "/");
async function checkFlights(page) {
  const data = require("../src/_data/flights.json");
  const cities = Object.values(data).flat();
  assert.equal(await page.locator("#flights a, #flights input, #mode, #directory").count(), 0);
  assert((await page.innerText(".airport-news")).includes(`${cities.length} cities`));
  assert(await page.isVisible(".airspace"));
  assert.deepEqual(await page.locator("#flights .rows strong").allTextContents(), ["JFK", "LGA"]);
  await page.locator(".airspace .city[data-city=MCO]").click();
  assert.equal(await page.innerText("#destination"), "Orlando");
  assert.equal(await page.locator(".airspace .count").count(), 0);
  await page.locator(".city[data-city=PIE]").click();
  assert.equal(await page.innerText("#flights .rows strong"), "PIE");
  await page.locator(".city[data-city=TPA]").click();
  assert.equal(await page.innerText("#flights .rows strong"), "TPA");
  await page.setViewportSize({ width: 1220, height: 950 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.locator("#flights .regions button").first().click();
  await page.locator(".city[data-city=DEN]").press("Enter");
  assert.equal(await page.innerText("#destination"), "Denver");
  assert(
    await page
      .locator(".city[data-city=DEN]")
      .evaluate((el) => el === document.activeElement),
  );
  // Every destination, including multi-airport cities, is reachable on the map.
  for (const [i, group] of Object.values(data).entries()) {
    await page.locator("#flights .regions button").nth(i + 1).click();
    for (const { city, airports } of group) {
      await page.locator(`.city[data-city="${airports[0].code}"]`).press("Enter");
      assert.equal(await page.innerText("#destination"), city);
      assert.deepEqual(await page.locator("#flights .rows strong").allTextContents(),
        airports.map(a => a.code));
      assert.deepEqual(await page.locator("#flights .rows small").allTextContents(),
        airports.map(a => a.airlines + (a.seasonal ? " · Seasonal" : "")));
    }
  }
  await page.getByRole("button", { name: "Next destination" }).click();
  assert.equal(await page.innerText("#destination"), data.Florida[0].city);
}

async function checkGround(page) {
  const root = page.locator("#ground");
  const city = root.locator("select");
  const routes = require("../src/_data/groundRoutes.json");
  assert.equal(await city.inputValue(), "New York City");
  assert.deepEqual(await root.locator(".rows strong").allTextContents(), ["5h 39m", "4h 30m"]);
  for (const [name, dest] of Object.entries(routes)) {
    for (const mode of ["train", "bus"]) {
      if (!dest[mode]) continue;
      const [x, y] = dest[mode].path.split(" ").pop().split(",").map(Number);
      assert(Math.hypot(x - dest.point[0], y - dest.point[1]) < 4, name);
    }
  }
  for (const width of [390, 1220]) {
    await page.setViewportSize({width, height: 900});
    for (const mode of ["train", "bus", "all"]) {
      await root.locator("button[data-mode=" + mode + "]").click();
      const available = Object.keys(routes).filter(name => mode === "all" || routes[name][mode]);
      assert.deepEqual(await root.locator("option:enabled").allTextContents(), available);
      assert.equal(await root.locator(".station[aria-pressed=true]").count(), 1);
    }
    await city.selectOption("Chicago");
    assert.equal(await root.locator(".rows strong").innerText(), "13h 7m");
    await root.locator("button[data-mode=bus]").click();
    assert.equal(await city.inputValue(), "New York City");
    await root.locator('button[aria-label="Binghamton"]').click();
    assert.equal(await city.inputValue(), "Binghamton");
    await root.locator('button[aria-label="Zoom in"]').click();
    await root.locator('button[aria-label="Zoom out"]').click();
    await root.locator("button[data-mode=all]").click();
    await city.selectOption("New York City");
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
      for (const key of ["round-lake", "autumn"])
        assert.equal(
          requested.filter((url) => url.includes("/" + key + "-") && !url.includes("/round-lake-autumn-")).length,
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
    const text = (s) => page.innerText(s);
    await go("index.html");
    assert.equal(await text("header .brand"), "Jewish Syracuse");
    assert.equal(await page.locator("header .brand").evaluate(a => a.href), new URL("index.html", base).href);
    assert.equal(await page.locator(".mobile-contact").evaluate(a => a.href), new URL("index.html#about", base).href);
    assert(await page.isVisible("#about + #explore + #why h2"));
    assert.equal(await text("#about h2"), "Hi we’re Matthew and Leah.");
    assert.deepEqual(await page.locator("main h2").allTextContents(), [
      "Hi we’re Matthew and Leah.",
      "Jewish Infrastructure",
      "You won't be bored",
      "Housing",
      "Climate Haven",
      "Get in Early",
      ...(familyEmail ? ["Come over for Shabbat dinner"] : []),
    ]);
    const sales = page.locator(".sales");
    const card = sales.locator(".sale-cards a:visible");
    const pins = sales.locator(".sales-map button");
    await sales.scrollIntoViewIfNeeded();
    await sales.locator(".sales-map.ready").waitFor();
    assert.equal(await pins.count(), 13);
    assert.equal(await card.locator("strong").innerText(), "325 Washington Blvd");
    for (const width of [320, 390, 740, 768, 1440]) {
      await page.setViewportSize({ width, height: 840 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert(await sales.evaluate(root => {
        const map = root.querySelector(".sales-map").getBoundingClientRect();
        const boxes = [...root.querySelectorAll(".sales-map button")].map(b => b.getBoundingClientRect());
        return boxes.every((b, i) =>
          b.left >= map.left && b.right <= map.right && b.top >= map.top && b.bottom <= map.bottom &&
          boxes.every((a, j) => i === j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top));
      }), "Overlapping or clipped prices at " + width);
      const photo = await card.locator("img").boundingBox();
      const price = await card.locator("b").boundingBox();
      if (width <= 740) assert(photo.x + photo.width <= price.x, "Mobile photo should sit beside price");
      else assert(photo.y + photo.height <= price.y, "Desktop photo should sit above price");
    }
    await page.setViewportSize({ width: 390, height: 840 });
    const december = require("../src/_data/decemberSales.json");
    for (const [i, house] of december.entries()) {
      await pins.nth(i).click();
      assert.equal(await pins.nth(i).getAttribute("aria-pressed"), "true");
      assert.equal(await card.locator("strong").innerText(), house.street);
      assert.equal(await card.locator("span").innerText(), house.district);
      assert.equal(await card.getAttribute("href"), require("../src/_data/photos.json")[house.photo][1]);
      assert((await card.locator("img").evaluate(async img => { await img.decode(); return img.currentSrc; })).includes(house.photo));
    }
    await sales.getByRole("button", {name: "Next home"}).click();
    assert.equal(await text(".sale-controls span"), "1 / 13");
    await sales.getByRole("button", {name: "Previous home"}).click();
    assert.equal(await text(".sale-controls span"), "13 / 13");
    await pins.last().press("ArrowRight");
    assert.equal(await pins.first().getAttribute("aria-pressed"), "true");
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
    assert.equal(await page.getAttribute("#things-to-do .link", "href"), "things-to-do.html");
    const homeCalendars = await prints.evaluateAll(links => links.map(a => a.getAttribute("href")));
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
      const switchColumn = page.locator(".district-switch");
      await switchColumn.click();
      await page.getByRole("button", { name: "← Niche grades" }).waitFor();
      assert(await scroll.evaluate(el => {
        const [name, , score, graduation] = Array.from(el.querySelectorAll("thead th"),
          th => th.getBoundingClientRect());
        return score.left >= name.right - 1 && graduation.right <= el.getBoundingClientRect().right + 1;
      }), "Both high school scores and graduation rates should fit next to the district names");
      await switchColumn.click();
      await page.getByRole("button", { name: "Graduation rates →" }).waitFor();
      assert.equal(await scroll.evaluate(el => el.scrollLeft), 0);
      await page.setViewportSize({ width: 1200, height: 840 });
      await switchColumn.waitFor({ state: "hidden" });
      await page.setViewportSize({ width: 390, height: 840 });
      await switchColumn.waitFor({ state: "visible" });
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
    const countFor = key => {
      const preset = presets[key];
      return drawn.filter(p => !preset.exclude?.includes(p.id) &&
        (preset.layers.includes(p.layer) || preset.include?.includes(p.id))).length;
    };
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
    await go("things-to-do.html");
    assert.deepEqual(await page.locator("main h2").allTextContents(), [
      "Parks & trails", "With kids", "Nerd paradise", "Downtown food & drinks*",
      "Four seasons in Syracuse", "What’s happening",
    ]);
    assert.equal(await page.locator("#outdoors .outing-card").count(), 6);
    assert.equal(await page.locator("#family-days #destiny h3").innerText(), "Destiny USA");
    assert.equal(await page.locator("#shows h3").innerText(), "Live shows");
    const seasonsGrid = page.locator(".outing-seasons");
    assert.deepEqual(await seasonsGrid.locator("section").evaluateAll(seasons =>
      seasons.map(section => [section.querySelector("h3").textContent, section.querySelectorAll(".outing-card").length])),
      [["Spring", 2], ["Summer", 2], ["Fall", 2], ["Winter", 2]]);
    const previousViewport = page.viewportSize();
    for (const [width, columns] of [[390, 1], [1920, 2]]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await seasonsGrid.evaluate(grid =>
        new Set([...grid.children].map(season => season.offsetLeft)).size), columns);
    }
    await page.setViewportSize(previousViewport);
    const downtownNames = ["Three Lives", "Salt City Market", "Pastabilities", "Kitty Hoynes", "Noble Cellar", "The Whiskey Coop"];
    assert.deepEqual(await page.locator("#date-night h3").evaluateAll(headings =>
      headings.map(h => h.textContent.trim())), downtownNames);
    assert.equal(await page.locator("#date-night a").count(), downtownNames.length);
    assert.equal(await page.locator("#shows .outing-card a img").count(), 5);
    assert.equal(await page.getAttribute("#shows .outing-card:last-child a", "href"), "https://www.syracusestage.org/");
    assert.equal(await page.locator('#community-events a[href="https://cuse.com/calendar"] img').count(), 1);
    const storeLogos = page.locator('.destiny-stores a[href^="https://www.destinyusa.com/tenants/"] img[alt]');
    assert.equal(await storeLogos.count(), 12);
    await page.locator(".destiny-stores").scrollIntoViewIfNeeded();
    await storeLogos.evaluateAll(images => Promise.all(images.map(img => img.decode())));
    const wonderWorks = page.locator('#destiny .outing-card:first-child img[src*="photos/wonderworks-"]');
    await wonderWorks.scrollIntoViewIfNeeded();
    await wonderWorks.evaluate(img => img.decode());
    await page.locator("#community-events").scrollIntoViewIfNeeded();
    const calendars = await page.locator("#community-events .snapshot").evaluateAll(links =>
      links.map(link => link.getAttribute("href")));
    assert.deepEqual(homeCalendars, calendars);
    assert.deepEqual(calendars, [
      tldr, "https://event.downtownsyracuse.com/events", "https://events.onondagacountyparks.com/events/",
      jccCalendar, calendar, "https://cuse.com/calendar",
    ]);
    assert.equal(await page.locator('.imap, .outing-picker, script[src*="illustrated-map"]').count(), 0);
    await go("index.html#explore");
    await page.waitForSelector(".imap-stage.ready");
    await page.locator('.imap-place[aria-label="Megaton Games"]').focus();
    await page.keyboard.press("Enter");
    assert.match(await text(".imap-info"), /2533 James Street/);
    assert.match(await page.getAttribute(".imap-info .goto a:last-child", "href"), /maps\/dir/);
    await page.keyboard.press("Escape");
    assert(!(await page.isVisible(".imap-info")));
    await page.click('.imap-zoom [data-z="1"]');
    await page.click('.imap-zoom [data-z="-1"]');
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
    assert(!fs.existsSync(path.join("_site", "cost-of-living.html")));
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
    const filenames = fs.readdirSync(base).filter((f) => f.endsWith(".html"));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const file of filenames) {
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
    await page.click('footer a[href="economic-development.html"]');
    assert.equal(await text("h1"), "Economic Development");
    assert.equal(await page.locator("#flights, script[src*='flights.js']").count(), 0);
    const headlines = await page.locator("main article").evaluateAll(articles =>
      articles.map(article => ({
        date: article.querySelector("time").dateTime,
        headline: article.querySelector("h2").textContent,
        url: article.querySelector("a").href,
      })),
    );
    const stories = require("../src/_data/developments.json");
    assert.deepEqual(headlines, stories
      .map(({ date, headline, url }) => ({ date, headline, url })));
    await page.click('footer a[href="travel.html#flights"]');
    assert.equal(await text("h1"), "Travel");
    await page.locator("#flights").scrollIntoViewIfNeeded();
    await checkFlights(page);
    await checkGround(page);
    await page.emulateMedia({ colorScheme: "light" });
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).colorScheme,
      ),
      "light",
    );
    await go("micron.html");
    await page.waitForURL("**/economic-development.html");
    await go("micron.html#flights");
    await page.waitForURL("**/travel.html#flights");
    await checkResponsiveImages(browser);
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      filenames.length,
      "pages on mobile and desktop, calendar, map and flight flows",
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
