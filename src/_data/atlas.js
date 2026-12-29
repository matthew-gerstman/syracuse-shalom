// Locations are for orientation. Pass the street address, not the pin, to directions.
const layers = {
  jewish: "Jewish life",
  food: "Kosher dining",
  grocery: "Groceries",
  school: "Schools",
  health: "Hospitals",
  retro: "Nostalgia",
  weekend: "Days out",
  dinner: "Food & drink",
  transit: "Travel",
};
const places = [];
function add(layer, id, title, lat, lng, address, detail, url, tags = "") {
  places.push({ layer, id, title, lat, lng, address, detail, url, tags });
}
const dining = "https://www.stocsyracuse.org/visitors-to-the-area";
const jcc = "5655 Thompson Road, DeWitt";
const kimber = "450 Kimber Road, Syracuse";
add(
  "jewish",
  "jcc",
  "JCC of Syracuse",
  43.0445,
  -76.074,
  jcc,
  "Preschool, after-school care, a summer pool and a Sunday chess game.",
  "https://jccsyr.org/",
  "community center camp",
);
add(
  "school",
  "shds",
  "Syracuse Hebrew Day School",
  43.0445,
  -76.074,
  jcc,
  "Kindergarten through sixth grade, in the same building as the JCC.",
  "jewish-education.html",
  "SHDS Jewish",
);
add(
  "school",
  "early",
  "JCC Early Childhood",
  43.0445,
  -76.074,
  jcc,
  "Infant and toddler care and preschool for three- and four-year-olds.",
  "https://jccsyr.org/children-and-teens/early-childhood/",
  "Jewish daycare",
);
add(
  "jewish",
  "concord",
  "Temple Concord",
  43.034,
  -76.094,
  kimber,
  "Reform. Ask about Simchat Shabbat for young children.",
  "https://templeconcord.org/",
  "shul synagogue",
);
add(
  "jewish",
  "adath",
  "Temple Adath Yeshurun",
  43.034,
  -76.094,
  kimber,
  "Conservative. Shares a campus with Temple Concord.",
  "https://www.adath.org/",
  "shul synagogue TAY",
);
add(
  "jewish",
  "cbscs",
  "Beth Sholom–Chevra Shas",
  43.02335,
  -76.07361,
  "18 Patsy Lane, Jamesville",
  "Conservative. Sunday religious school starts in pre-K.",
  "https://www.cbscs.org/visit-us",
  "shul synagogue CBS-CS",
);
add(
  "jewish",
  "shaarei",
  "Sha’arei Torah",
  43.03571,
  -76.06984,
  "4313 E. Genesee Street, DeWitt",
  "Orthodox. The congregation posts the local eruv map and status.",
  "https://www.stocsyracuse.org/",
  "shul synagogue stocs",
);
add(
  "jewish",
  "chabad",
  "Chabad House at Syracuse University",
  43.03576,
  -76.12804,
  "825 Ostrom Avenue, Syracuse",
  "Friday night services and dinner near the Syracuse University campus.",
  "https://www.chabadsu.com/",
  "shul synagogue",
);
add(
  "jewish",
  "hillel",
  "Syracuse Hillel",
  43.04363,
  -76.13288,
  "102 Walnut Place, Syracuse",
  "The Winnick Hillel Center welcomes visitors by appointment.",
  "https://www.syracusehillel.org/contact",
  "campus university",
);
add(
  "food",
  "bistro",
  "Gerber Bistro",
  43.03858,
  -76.0758,
  "4101 E. Genesee Street, DeWitt",
  "Kosher restaurant in the wellness pavilion at Menorah Park.",
  "https://menorahparkofcny.com/visit-the-bistro/",
);
add(
  "food",
  "oaks",
  "The Oaks at Menorah Park",
  43.03908,
  -76.07721,
  "18 Arbor Lane, DeWitt",
  "The dining room takes reservations from the public. Call 315-449-3309 ahead.",
  dining,
);
add(
  "food",
  "carvel",
  "Carvel in DeWitt",
  43.03554,
  -76.06962,
  "4322 E. Genesee Street, DeWitt",
  "The local Va’ad supervises this particular ice cream shop.",
  dining,
);
add(
  "grocery",
  "wegmans",
  "Wegmans DeWitt",
  43.03158,
  -76.05334,
  "6789 E. Genesee Street, Fayetteville",
  "Ask about packaged kosher meat before making a special trip.",
  "https://www.wegmans.com/stores/dewitt-ny",
);
add(
  "grocery",
  "trader",
  "Trader Joe’s",
  43.04649,
  -76.06968,
  "3422 Erie Boulevard East, DeWitt",
  "Look for the certification on individual packages.",
  dining,
  "kosher",
);
add(
  "grocery",
  "price",
  "Price Chopper",
  43.05411,
  -76.10206,
  "2515 Erie Boulevard East, Syracuse",
  "Another stop for packaged kosher groceries.",
  dining,
);
add(
  "grocery",
  "fairmount",
  "Wegmans Fairmount",
  43.0483,
  -76.22757,
  "3325 W. Genesee Street, Syracuse",
  "West of downtown, on the way to Camillus.",
  "https://www.wegmans.com/stores/fairmount-ny",
);
add(
  "grocery",
  "glenn",
  "Wegmans John Glenn",
  43.1342,
  -76.2253,
  "7519 Oswego Road, Liverpool",
  "North of the village of Liverpool.",
  "https://www.wegmans.com/stores/john-glenn-ny",
);
add(
  "health",
  "upstate",
  "Upstate University Hospital",
  43.0423,
  -76.1398,
  "750 E. Adams Street, Syracuse",
  "Downtown campus, including Upstate Golisano Children’s Hospital.",
  "https://www.upstate.edu/",
  "pediatric",
);
add(
  "health",
  "crouse",
  "Crouse Hospital",
  43.04188,
  -76.13793,
  "736 Irving Avenue, Syracuse",
  "On University Hill, beside Upstate.",
  "https://www.crouse.org/",
);
add(
  "health",
  "joseph",
  "St. Joseph’s Health Hospital",
  43.05514,
  -76.14891,
  "301 Prospect Avenue, Syracuse",
  "Just north of downtown.",
  "https://www.sjhsyr.org/",
);
add(
  "school",
  "jd",
  "Jamesville-DeWitt High School",
  43.01797,
  -76.04692,
  "6845 Edinger Drive, Fayetteville",
  "J-D high school. Explore the engineering sequence and Syracuse University courses.",
  "jamesville-dewitt.html#high",
);
add(
  "school",
  "fm",
  "Fayetteville-Manlius High School",
  43.00758,
  -75.96003,
  "8201 E. Seneca Turnpike, Manlius",
  "F-M high school. Compare college courses, music and clubs.",
  "fayetteville-manlius.html#high",
);
add(
  "school",
  "wg",
  "West Genesee High School",
  43.03995,
  -76.26648,
  "5201 W. Genesee Street, Camillus",
  "West Genesee’s high school campus.",
  "https://www.westgenesee.org/o/wghs",
);
add(
  "retro",
  "voltage",
  "Voltage Video Games",
  43.04652,
  -76.15072,
  "437 S. Warren Street, Syracuse",
  "Retro consoles, game cartridges and repairs downtown.",
  "https://voltagevideogames.com/",
);
add(
  "retro",
  "sound",
  "The Sound Garden",
  43.04757,
  -76.15618,
  "310 W. Jefferson Street, Syracuse",
  "Vinyl, CDs and movies across from the MOST.",
  "https://www.sgrecordshop.com/",
);
add(
  "retro",
  "comics",
  "Play the Game, Read the Story",
  43.0695,
  -76.171,
  "Destiny USA, Syracuse",
  "Comics, tabletop games and trading cards.",
  "https://www.playthegamereadthestory.com/",
);
add(
  "retro",
  "books",
  "Books End",
  43.06861,
  -76.11253,
  "2443 James Street, Syracuse",
  "Used books in Eastwood, including science fiction.",
  "https://www.thebooksend.com/",
);
add(
  "weekend",
  "canal",
  "Camillus Erie Canal Park",
  43.05303,
  -76.30335,
  "5750 Devoe Road, Camillus",
  "Walk the towpath or take a seasonal boat tour across the Nine Mile Creek aqueduct.",
  "https://www.townofcamillus.gov/default.aspx?PageID=858",
  "Sims Store Museum nature",
);
add(
  "weekend",
  "onondaga",
  "Onondaga Lake Park",
  43.1015,
  -76.20633,
  "106 Lake Drive, Liverpool",
  "Bring bikes for the East Shore Recreation Trail or follow the walking path by the lake.",
  "https://onondagacountyparks.com/parks/onondaga-lake-park/",
  "nature trails",
);
add(
  "weekend",
  "beach",
  "Jamesville Beach Park",
  42.9778,
  -76.07438,
  "4110 West Shore Manor Road, Jamesville",
  "Pack a picnic for the reservoir. Check swimming hours with the county before you go.",
  "https://onondagacountyparks.com/parks/jamesville-beach-park/",
  "nature",
);
add(
  "weekend",
  "library",
  "Fayetteville Free Library",
  43.02623,
  -76.00794,
  "300 Orchard Street, Fayetteville",
  "Stop in for books and check the calendar for children’s programs.",
  "https://fflib.org/",
  "kids books",
);
add(
  "weekend",
  "lake",
  "Green Lakes State Park",
  43.056,
  -75.97,
  "Green Lakes State Park, Fayetteville",
  "Follow the shore of Green Lake to the trail for Round Lake.",
  "outdoors.html",
  "nature hiking",
);
add(
  "weekend",
  "thornden",
  "Thornden Park",
  43.042,
  -76.124,
  "Thornden Park, Syracuse",
  "Rose garden, pond and paths near the university.",
  "outdoors.html",
  "nature",
);
add(
  "weekend",
  "most",
  "The MOST",
  43.0469,
  -76.1557,
  "500 S. Franklin Street, Syracuse",
  "The science museum in the old armory.",
  "https://www.most.org/",
  "kids museum",
);
add(
  "weekend",
  "aquarium",
  "Harborview Aquarium",
  43.06202,
  -76.16609,
  "451 Solar Street, Syracuse",
  "Freshwater and ocean exhibits on the Inner Harbor.",
  "https://www.harborviewaquarium.com/",
  "kids",
);
add(
  "weekend",
  "zoo",
  "Rosamond Gifford Zoo",
  43.042,
  -76.183,
  "1 Conservation Place, Syracuse",
  "Spend a morning at Burnet Park.",
  "https://www.rosamondgiffordzoo.org/",
  "kids",
);
add(
  "weekend",
  "mall",
  "Destiny USA",
  43.0695,
  -76.171,
  "1 Destiny USA Drive, Syracuse",
  "Movies, the Apple Store and indoor attractions under one roof.",
  "destiny.html",
  "mall",
);
add(
  "weekend",
  "landmark",
  "Landmark Theatre",
  43.04766,
  -76.1523,
  "362 S. Salina Street, Syracuse",
  "Touring musicals and concerts downtown.",
  "https://landmarktheatre.org/",
);
add(
  "dinner",
  "pasta",
  "Pastabilities",
  43.04832,
  -76.15531,
  "311 S. Franklin Street, Syracuse",
  "Stretch bread and spicy hot tomato oil in Armory Square.",
  "https://www.pastabilities.com/",
  "restaurants",
);
add(
  "dinner",
  "mizpah",
  "The Mizpah",
  43.04782,
  -76.14936,
  "350 Montgomery Street, Syracuse",
  "Wine under the stained glass of a former church.",
  "https://www.tldrsyracuse.com/p/the-mizpah-wine-bar-syracuse-opens",
  "bars",
);
add("transit", "airport", "Syracuse Hancock International Airport", 43.11118, -76.10632,
  "1000 Col. Eileen Collins Blvd, Syracuse", "Nonstop flights from Syracuse.", "getting-here.html");
add("transit", "station", "Regional Transportation Center", 43.0767, -76.1691,
  "1 Walsh Circle, Syracuse", "Amtrak and intercity buses.", "https://www.amtrak.com/stations/syr");
const areas = [
  ["dewitt", "DeWitt", 43.036, -76.071, "Census area"],
  [
    "jamesville",
    "Jamesville",
    42.991,
    -76.072,
    "One mile from the hamlet center",
  ],
  ["fayetteville", "Fayetteville", 43.029, -76.005, "Village"],
  ["camillus", "Camillus", 43.039, -76.305, "Town"],
  ["liverpool", "Liverpool", 43.106, -76.218, "Village"],
].map(([id, name, lat, lng, type]) => ({ id, name, lat, lng, type }));
const homePlaces = places.filter(
  (p) =>
    ["jewish", "food"].includes(p.layer) || ["shds", "early"].includes(p.id),
);
module.exports = { layers, places, areas, homePlaces };
