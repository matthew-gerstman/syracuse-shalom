const fs = require("node:fs");

module.exports = function (config) {
  for (const path of ["public", "css", "js"])
    config.addPassthroughCopy({
      ["src/" + path]: path === "public" ? "." : path,
    });
  config.addPassthroughCopy({
    "node_modules/leaflet/dist": "vendor/leaflet",
    "node_modules/leaflet/LICENSE": "vendor/leaflet/LICENSE",
  });
  config.addWatchTarget("tools/tokens.json");
  config.addWatchTarget("src/_content");
  config.addGlobalData("tokens", () =>
    JSON.parse(fs.readFileSync("tools/tokens.json", "utf8")),
  );
  config.addFilter("money", (n) =>
    Number(n).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }),
  );
  config.addFilter("dated", (d) =>
    new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
  );

  config.addFilter("photoSizes", (key) => {
    const widths = fs
      .readdirSync("src/public/photos")
      .map((f) => f.match(/^(.+)-(\d+)\.webp$/))
      .filter((m) => m && m[1] === key)
      .map((m) => Number(m[2]))
      .sort((a, b) => a - b);
    if (widths.length < 2) throw new Error("Missing responsive images for " + key);
    return widths;
  });
  config.addFilter("jsonAttr", JSON.stringify);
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
