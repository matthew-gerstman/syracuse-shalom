// Run against actual build output so a stale cache, bad filename or incorrect
// srcset descriptor cannot silently ship a blurry or oversized image.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const sharp = require("sharp");
const path = require("node:path");

async function check() {
  const folder = "_site/photos";
  const files = await fs.readdir(folder);
  const html = (
    await Promise.all(
      (await fs.readdir("_site"))
        .filter((f) => f.endsWith(".html"))
        .map((f) => fs.readFile(path.join("_site", f), "utf8")),
    )
  ).join("\n");
  const expected = new Map();
  for (const [, name, size] of html.matchAll(
    /photos\/([\w.-]+\.(?:avif|webp)) (\d+)w/g,
  )) {
    assert(!expected.has(name) || expected.get(name) === Number(size), name);
    expected.set(name, Number(size));
  }
  const used = new Set(
    [...expected.keys()].map(name => name.replace(/-[a-f0-9]{16}-.+$/, "")),
  );
  // Social previews can use a photo that doesn't also appear in a srcset.
  for (const [, key] of html.matchAll(/property="og:image" content="[^"]+\/photos\/([a-z0-9-]+)-[a-f0-9]{16}-/g)) {
    used.add(key);
  }
  const credits = await fs.readFile("_site/credits.html", "utf8");
  const listed = [...credits.matchAll(/data-photo-credit="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(listed.sort(), [...used].sort(), "Photo credits must match published photos");
  const masters = new Set();
  for (const file of files) {
    const match =
      /^([a-z0-9-]+)-[a-f0-9]{16}(-portrait)?-(\d+)\.(avif|webp|jpg)$/.exec(
        file,
      );
    assert(match, "Unexpected public photo: " + file);
    const [, key, portrait, width, format] = match;
    masters.add(key);
    const image = path.join(folder, file);
    const meta = await sharp(image).metadata();
    assert.equal(meta.width, Number(width), file);
    assert(!meta.exif && !meta.xmp && !meta.iptc, "Embedded metadata: " + file);
    if (expected.has(file)) assert.equal(meta.width, expected.get(file), file);
    if (format === "avif" && portrait && key === "round-lake") {
      assert.equal(meta.height, meta.width * 1.25, file);
      assert(
        (await fs.stat(image)).size < 230 * 1024,
        "Mobile hero exceeds 230 KiB: " + file,
      );
    }
  }
  assert.equal(
    masters.size,
    Object.keys(require("../src/_data/photos.json")).length,
  );
  assert(expected.size > 0);
  console.log(
    "PASS",
    files.length,
    "generated files from",
    masters.size,
    "source photographs",
  );
}
check().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
