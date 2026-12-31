const { createHash } = require("node:crypto");
const fs = require("node:fs");

module.exports = function (config) {
  config.addPassthroughCopy({ "design/destiny-logos/*.png": "destiny-logos" });
  config.addGlobalData("destinyStores", require("./design/destiny-logos/sources.json"));
  for (const path of ["public", "css", "js"])
    config.addPassthroughCopy({
      ["src/" + path]: path === "public" ? "." : path,
    });
  // Keep cached scripts and styles in sync with the markup after a deploy.
  config.addFilter("assetUrl", path => {
    const version = createHash("sha256")
      .update(fs.readFileSync("src/" + path))
      .digest("hex").slice(0, 12);
    return path + "?v=" + version;
  });
  config.addFilter("mapDrawing", require("./src/js/illustrated-drawings.js"));
  config.addWatchTarget("tools/tokens.json");
  config.addWatchTarget("src/_content");
  config.addGlobalData("tokens", () =>
    JSON.parse(fs.readFileSync("tools/tokens.json", "utf8")),
  );
  config.addFilter("number", (n) => n.toLocaleString("en-US"));
  config.addFilter("money", (n) =>
    Number(n).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }),
  );
  const newsDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const newsMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  config.addFilter("newsDate", (date) =>
    (date.length === 7 ? newsMonth : newsDate).format(new Date(date)),
  );
  config.addFilter("dated", (d) =>
    new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
  );

  // Wait for every paginated page, including the photo on the credits page itself.
  config.on("eleventy.after", async ({ results }) => {
    const credits = results.find(page => page.url === "/credits.html");
    if (!credits?.outputPath) return;
    const used = new Set();
    for (const { content, url } of results) {
      if (!url.endsWith(".html") && url !== "/") continue;
      for (const match of content.matchAll(/photos\/([a-z0-9-]+)-[a-f0-9]{16}-/g)) {
        used.add(match[1]);
      }
    }
    const filtered = credits.content.replace(
      /<li data-photo-credit="([^"]+)">[\s\S]*?<\/li>/g,
      (entry, key) => used.has(key) ? entry : "",
    );
    await fs.promises.writeFile(credits.outputPath, filtered);
  });

  config.addWatchTarget("photos");
  config.addWatchTarget("tools/images.cjs");
  const { buildImages } = require("./tools/images.cjs");
  config.addGlobalData("images", () => buildImages("_site"));
  config.addFilter("fallback", (variants) => variants.find((v) => v.jpg));
  config.addFilter("candidates", (variants, format, max = Infinity) =>
    variants
      .filter((v) => v.width <= max || v === variants[0])
      .map((v) => v[format].url + " " + v.width + "w")
      .join(", "),
  );
  config.addFilter("localPhoto", (ref) =>
    ref.startsWith("photo:") ? ref.slice(6) : "",
  );
  config.addFilter("flightCityCount", (flights) => Object.values(flights).flat().length);
  config.addFilter("jsonAttr", JSON.stringify);
  config.addFilter("structuredData", require("./tools/structured-data.cjs"));
  config.addFilter("uris", encodeURIComponent);
  config.addFilter("children", (pages, parent) =>
    pages.filter((p) => p.parent === parent && !p.property),
  );

  return {
    dir: { input: "src", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
};
