// Eleventy configuration for shalomsyracuse.com.
//
// Three mechanics here are deliberate and were proven in a prototype rather
// than assumed:
//
//   1. Flat output. Eleventy emits `page/index.html` by default, which would
//      change every URL on the site. `src/pages/pages.11tydata.js` derives the
//      permalink from the literal input filename; a guard in CI asserts it.
//   2. Assets are copied, never templated. Everything under `src/public/` is
//      passthrough, so no template can rewrite a byte of CNAME, the PDF or the
//      photographs. `CREDITS.md` needs an explicit ignore or Eleventy also
//      treats it as a Markdown template and emits `CREDITS/index.html`.
//   3. Templates live in `src/pages/`, prose in `src/_content/`. A page
//      template arranges partials; it holds no prose of its own.

const fs = require("node:fs");
const path = require("node:path");

const tokens = require("./tools/tokens.json");

module.exports = function (eleventyConfig) {
  // ---- assets: byte identity ------------------------------------------------
  // `src/public/` maps to the site root, because that is where the legacy build
  // served CNAME, robots.txt, sitemap.xml, og-image.png, the guide PDF and
  // assets/img/ from.
  eleventyConfig.addPassthroughCopy({ "src/public": "." });
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });

  // CREDITS.md sits inside the passthrough tree, so Eleventy would read it as a
  // Markdown template as well as copying it. The copy is the wanted behaviour.
  eleventyConfig.ignores.add("src/public/assets/img/CREDITS.md");

  // ---- shared figures -------------------------------------------------------
  // Reads tools/tokens.json, the same file tools/build_guide.py reads, so a
  // figure only ever has one source. Values are pre-formatted strings.
  eleventyConfig.addFilter("fig", (name) => {
    const value = tokens.figures[name];
    if (value === undefined) {
      // A silent fallback here would ship a blank stat and look plausible.
      throw new Error(`unknown figure "${name}" in tools/tokens.json`);
    }
    return value;
  });

  // The palette is exposed to templates as `tokens`, so css/tokens.css can be
  // emitted from the shared file rather than from a copy of it. Re-read per
  // build: `require` would cache the object and a token edit would need a
  // restart despite the watch target above.
  eleventyConfig.addGlobalData("tokens", () =>
    JSON.parse(fs.readFileSync(path.join(__dirname, "tools", "tokens.json"), "utf8")),
  );

  // Prose, keyed by page: src/_content/schools.json becomes prose.schools.
  // A page template arranges prose; it never holds copy of its own. Read per
  // build so an edit lands without a restart.
  eleventyConfig.addGlobalData("prose", () => {
    const dir = path.join(__dirname, "src", "_content");
    if (!fs.existsSync(dir)) return {};
    return Object.fromEntries(
      fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".json"))
        .map((name) => [
          path.basename(name, ".json"),
          JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")),
        ]),
    );
  });

  eleventyConfig.addFilter("keys", (object) => Object.keys(object || {}));

  // ---- dev server -----------------------------------------------------------
  // Content files, the token file and the stylesheets all feed the output, so
  // all three are watched. Without this a copy edit needs a restart.
  eleventyConfig.addWatchTarget("./src/_content/");
  eleventyConfig.addWatchTarget("./src/css/");
  eleventyConfig.addWatchTarget("./src/js/");
  eleventyConfig.addWatchTarget("./tools/tokens.json");

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
