const fs = require("node:fs");
const path = require("node:path");
const dir = path.resolve(__dirname, "../_content");
const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(dir, name + ".json"), "utf8"));
const { validate } = require("../js/property.js");
module.exports = () => {
  const homes = read("homes");
  validate(homes, new Set(Object.keys(require("./photos.json"))));
  const places = require("../_content/areas.js");
  const sections = require("../_content/guides.js");
  const { showAgent } = require("./site.json");
  const pages = [
    ...read("sections").map((page) => {
      if (page.id !== "agent" || showAgent) return page;
      // Keep existing bookmarks useful while the contact form is offline.
      return {
        ...page,
        hidden: true,
        title: "Planning a trip to Syracuse",
        label: "Before you arrive",
        intro: "Build a weekend itinerary, look up open houses and compare the neighborhoods you’d like to visit.",
      };
    }),
    ...sections,
    ...places.map((a) => ({ ...a, parent: "neighborhoods", kind: "area" })),
    ...homes.map((h) => ({
      id: "home-" + h.id,
      title: h.address,
      photo: h.images[0],
      kind: "listing",
      intro: h.note,
      parent: "homes",
      property: h,
    })),
  ];
  const byId = Object.fromEntries(pages.map((p) => [p.id, p]));
  if (pages.length !== Object.keys(byId).length)
    throw Error("Duplicate page id");
  return {
    pages,
    homes,
    places,
    byId,
    events: read("events"),
    stops: read("stops"),
  };
};
