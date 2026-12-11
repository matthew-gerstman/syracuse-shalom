// Flat output: `src/pages/schools.njk` becomes `_site/schools.html`, not
// `_site/pages/schools/index.html`.
//
// `{{ page.fileSlug }}` is the obvious implementation and it is wrong: for
// `index.njk` the fileSlug is the parent directory name, so it emits
// `pages.html`. The literal source filename is the only safe source.
//
// The nine filenames are the site's public URLs. A regression here changes every
// URL on the site and nothing else complains, which is why
// tools/check_rendered_text.py asserts all nine exist and no directory-style
// output appears.

const path = require("node:path");

// The public filename of a page: the flat URL both the permalink and the
// canonical derive from, so the two cannot disagree.
function flatName(inputPath) {
  return `${path.basename(inputPath, path.extname(inputPath))}.html`;
}

module.exports = {
  permalink: (data) => flatName(data.page.inputPath),
  eleventyComputed: {
    // Per-page metadata is derived here from the page's own identity, so no
    // page hand-copies what the other eight already know.
    canonical: (data) => `${data.site.origin}/${flatName(data.page.inputPath)}`,
  },
};
