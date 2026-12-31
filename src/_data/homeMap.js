// The illustrated map places, keyed by drawing. Reuse atlas details where available.
const { places } = require("./atlas.js");

const { stops, shared } = require("../_content/outingPlaces.js");

const names = {
  airport: "SYR Airport", station: "Amtrak & buses",
  jcc: "JCC", shds: "Hebrew Day School", early: "JCC preschool", concord: "Temple Concord",
  adath: "Adath Yeshurun", cbscs: "Beth Sholom", shaarei: "Sha’arei Torah", chabad: "Chabad House",
  hillel: "Hillel", wegmans: "Wegmans", trader: "Trader Joe’s", price: "Price Chopper",
  fairmount: "Wegmans Fairmount", glenn: "Wegmans John Glenn", upstate: "Upstate Hospital",
  crouse: "Crouse Hospital", joseph: "St. Joseph’s", jd: "J-D High School", fm: "F-M High School",
  wg: "West Genesee High", sound: "Sound Garden", canal: "Erie Canal Park",
  onondaga: "Onondaga Lake Park", beach: "Jamesville Beach", library: "Fayetteville Library",
  lake: "Green Lakes", thornden: "Thornden Park", most: "The MOST", aquarium: "Aquarium",
  zoo: "Zoo", mall: "Destiny USA", landmark: "Landmark Theatre",
};

const shops = [
  {
    id: "megaton", name: "Megaton Games", title: "Megaton Games", lat: 43.06875, lng: -76.11098,
    address: "2533 James Street, Syracuse",
    detail: "Used and vintage video games in Eastwood.",
    url: "https://x.com/MegatonGamesSYR",
  },
  {
    id: "melodies", name: "Books & Melodies", title: "Books & Melodies", lat: 43.06856, lng: -76.10977,
    address: "2600 James Street, Syracuse",
    detail: "Used books, records and movies in Eastwood.",
    url: "https://www.visitsyracuse.com/directory/books-and-melodies/",
  },
];

const layers = {
  synagogues: "Synagogues & Chabad", education: "Jewish education", jewish: "JCC & Hillel",
  grocery: "Groceries", school: "Public schools",
  health: "Hospitals", nature: "Parks & trails", weekend: "Attractions",
  retro: "Retro shops & books", transit: "Travel", destinations: "More things to do",
};
function category({id, layer}) {
  if (layer === "jewish" && !["jcc","hillel"].includes(id)) return "synagogues";
  if (["shds","early"].includes(id)) return "education";
  if (["canal","onondaga","lake","beach","thornden"].includes(id)) return "nature";
  return layer;
}
const listed = [...places, ...shops.map(p => ({...p, layer:"retro"}))].map(p => ({
  ...p, also: shared[p.id], layer: category(p), name: names[p.id] || p.name || p.title,
}));
const centers = {
  syracuse: ["Syracuse",43.044,-76.15], downtown: ["Downtown",43.048,-76.151],
  east: ["East Side",43.042,-76.1], eruv: ["Eruv",43.035,-76.096],
  outings: ["City to Green Lakes",43.052,-76.075],
};
module.exports = { places: [...listed, ...stops], layers, centers };
