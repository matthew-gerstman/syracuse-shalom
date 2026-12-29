// The illustrated map places, keyed by drawing. Reuse atlas details where available.
const { places } = require("./atlas.js");

const names = {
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

const listed = Object.entries(names).map(([id, name]) => {
  const place = places.find((p) => p.id === id);
  if (!place) throw new Error("Unknown place " + id);
  const { title, lat, lng, address, detail, url } = place;
  return { id, name, title, lat, lng, address, detail, url };
});

module.exports = { places: [...listed, ...shops] };
