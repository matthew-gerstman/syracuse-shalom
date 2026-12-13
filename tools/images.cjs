// Source files stay outside the public tree. Only referenced sizes from the
// current build are copied into the Pages artifact.
const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");
const sharp = require("sharp");

const cache = ".cache/images";
const widths = [384, 560, 800, 1080, 1440, 1800, 2160];
const wide = [...widths, 2880, 3840];
const phone = [384, 560, 800, 1080, 1440];
const formats = {
  avif: { quality: 53, effort: 3 },
  webp: { quality: 82, effort: 4, smartSubsample: true },
};

function candidates(steps, max) {
  const limit = Math.min(steps.at(-1), max);
  return [...steps.filter((w) => w < limit * 0.92), limit];
}

async function encode(input, key, hash, crop) {
  const source = sharp(input).autoOrient().toColourspace("srgb");
  const { width, height } = (await source.metadata()).autoOrient;
  let maximum = width;
  if (crop) {
    // Match the 58% object-position used for the lake on narrow screens.
    maximum = Math.min(width, Math.round(height * 0.8));
    source.extract({
      left: Math.round((width - maximum) * 0.58),
      top: 0,
      width: maximum,
      height,
    });
  }
  const steps = crop
    ? phone
    : ["round-lake", "sunrise"].includes(key)
      ? wide
      : widths;
  const sizes = candidates(steps, maximum);
  const images = [];
  const prefix = key + "-" + hash + (crop ? "-portrait" : "");
  for (const size of sizes) {
    const { data, info } = await source
      .clone()
      .resize({ width: size, withoutEnlargement: true })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const frame = sharp(data, { raw: info });
    const name = prefix + "-" + size;
    const entry = { width: info.width, height: info.height };
    const output = { ...formats };
    if (!crop && size === (sizes.find((w) => w >= 1080) ?? sizes.at(-1))) {
      output.jpg = { quality: 84, progressive: true };
    }
    for (const [type, options] of Object.entries(output)) {
      const filename = name + "." + type;
      const encoded = await frame.clone().toFormat(type, options).toBuffer();
      await fs.writeFile(path.join(cache, filename), encoded);
      entry[type] = { url: "photos/" + filename, bytes: encoded.length };
    }
    images.push(entry);
  }
  return images;
}

function files(record) {
  return [...record.standard, ...record.portrait].flatMap((entry) =>
    [entry.avif, entry.webp, entry.jpg].filter(Boolean),
  );
}

async function compile(key, filename, version, output) {
  const input = await fs.readFile(filename);
  const hash = createHash("sha256")
    .update(version)
    .update(input)
    .digest("hex")
    .slice(0, 16);
  const manifest = path.join(cache, key + "-" + hash + ".json");
  let record;
  try {
    record = JSON.parse(await fs.readFile(manifest, "utf8"));
    for (const { url, bytes } of files(record)) {
      if (
        (await fs.stat(path.join(cache, path.basename(url)))).size !== bytes
      ) {
        record = null;
        break;
      }
    }
  } catch (e) {
    if (e.code !== "ENOENT" && !(e instanceof SyntaxError)) throw e;
    record = null;
  }
  const cached = !!record;
  if (!record) {
    const standard = await encode(input, key, hash, false);
    const portrait =
      key === "round-lake" ? await encode(input, key, hash, true) : [];
    record = { standard, portrait };
    await fs.writeFile(manifest, JSON.stringify(record));
  }
  for (const { url } of files(record)) {
    await fs.copyFile(
      path.join(cache, path.basename(url)),
      path.join(output, url),
    );
  }
  return { record, cached };
}

async function buildImages(output) {
  await fs.mkdir(cache, { recursive: true });
  await fs.mkdir(path.join(output, "photos"), { recursive: true });
  const version = createHash("sha256")
    .update(await fs.readFile(__filename))
    .update(JSON.stringify(sharp.versions))
    .digest();
  const credits = JSON.parse(
    await fs.readFile("src/_data/photos.json", "utf8"),
  );
  const sources = new Map();
  for (const file of await fs.readdir("photos")) {
    const match = /^([a-z0-9-]+)\.(?:jpe?g|webp|png|avif)$/i.exec(file);
    if (!match) continue;
    const key = match[1];
    if (sources.has(key)) throw Error("Duplicate image master: " + key);
    if (!credits[key])
      throw Error("Add credits to src/_data/photos.json for " + key);
    sources.set(key, path.join("photos", file));
  }
  for (const key of Object.keys(credits)) {
    if (!sources.has(key)) throw Error("Missing photo master: " + key);
  }
  const queue = [...sources.entries()];
  const images = {};
  let hits = 0;
  async function worker() {
    while (queue.length) {
      const [key, file] = queue.shift();
      const { record, cached } = await compile(key, file, version, output);
      images[key] = record;
      if (cached) hits++;
    }
  }
  await Promise.all([worker(), worker()]);
  console.log("[images]", sources.size, "sources,", hits, "cached");
  return images;
}
module.exports = { buildImages };
