const fs = require("node:fs");
const path = require("node:path");
const dir = path.resolve(__dirname, "../_content");
const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(dir, name + ".json"), "utf8"));
const { validate } = require("../js/property.js");
module.exports = () => {
  const homes = read("homes");
  validate(homes, new Set(Object.keys(require("./photos.json"))));
  const pages = [
    ...read("sections"),
    ...homes.map((h) => ({
      id: "home-" + h.id,
      title: h.address,
      photo: h.images[0],
      kind: "listing",
      intro: h.note,
      parent: "index",
      property: h,
    })),
  ];
  for (const page of pages) {
    page.path = page.id === "index" ? "/" : "/" + page.id + ".html";
    page.description ??= page.intro;
  }
  const byId = Object.fromEntries(pages.map((p) => [p.id, p]));
  if (pages.length !== Object.keys(byId).length)
    throw Error("Duplicate page id");
  return {
    pages,
    publicPages: pages.filter(page => !page.hidden),
    homes,
    byId,
  };
};
