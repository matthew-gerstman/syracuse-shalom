// Extra stops for Things to Do. Shared buildings have one pin, with individual
// destinations in the picker so shops and attractions don't obscure each other.
const downtown = require("../_data/downtown.js");
const stores = require("../../design/destiny-logos/sources.json");
const at = (id, name, icon, lat, lng, address, detail, url, title = name, also = []) =>
  ({ id, name, title, icon, lat, lng, address, detail, url, also, layer: "destinations" });

const stops = [
  at("falls", "Chittenango Falls", "waterfall", 42.9781, -75.8427, "Chittenango Falls State Park, Cazenovia",
    "Follow the trail to the footbridge at the base of the falls.", "https://www.visitsyracuse.com/directory/chittenango-falls-state-park/", "Chittenango Falls State Park"),
  at("skaneateles-pier", "Skaneateles", "beach", 42.94567, -76.42926, "Clift Park, Skaneateles",
    "Walk the village pier or take a Mid-Lakes Navigation cruise.", "https://www.midlakesnavigation.com/sightseeing", "Skaneateles Lake", ["Mid-Lakes Navigation", "Village pier"]),
  at("fairgrounds", "State Fair", "mall", 43.07412, -76.22173, "581 State Fair Boulevard, Syracuse",
    "The midway, dairy barns, butter sculpture and free concerts with fair admission.", "https://nysfair.ny.gov/", "New York State Fair", ["Dairy barns", "Fair concerts", "Dairy Products Building", "Midway"]),
  at("beak-skiff", "Beak & Skiff", "apple", 42.90332, -76.22032, "2708 Lords Hill Road, LaFayette",
    "Apple picking and cider doughnuts on Apple Hill.", "https://beakandskiff.com/picking-schedule/"),
  at("bray", "Bray Hall", "library", 43.0347, -76.1347, "Bray Hall, SUNY ESF, Syracuse",
    "Fall colors on the SUNY ESF campus.", "https://www.esf.edu/", "Bray Hall, SUNY ESF", ["University Hill"]),
  at("apple-festival", "Apple Festival", "apple", 42.88974, -76.15591, "2444 Tully Farms Road, LaFayette",
    "The annual October festival grounds.", "https://www.lafayetteapplefest.org/", "LaFayette Apple Festival"),
  at("rink", "Clinton Square", "rink", 43.05108, -76.15293, "Clinton Square, Syracuse",
    "Outdoor ice skating and skate rentals in winter.", "https://www.syr.gov/Living/Our-Community/Parks-Recreation-Youth-Services/Parks-Activities-and-Programs/Ice-Skate"),
  at("highland", "Highland Forest", "lake", 42.83737, -75.92298, "Skyline Lodge, Highland Forest Road, Fabius",
    "Start at Skyline Lodge for the ski and snowshoe trails.", "https://onondagacountyparks.com/parks/highland-forest/", "Highland Forest", ["Skyline Lodge"]),
  at("land-before-time", "Land Before Time", "megaton", 43.10073, -76.20109, "209 Oswego Street, Suite 8, Liverpool",
    "Trading cards, toys and video games.", "https://www.instagram.com/land_before_time_syracuse/"),
  at("basement", "Back N The Basement", "megaton", 43.130478, -76.2212359, "4225 Long Branch Road, Liverpool",
    "Vintage toys, games, comics and clothing from the ’80s through the early 2000s.", "https://www.instagram.com/backnthebasement/"),
  at("retrogamecon", "RetroGameCon", "megaton", 43.04363, -76.14819, "800 S. State Street, Syracuse",
    "Vintage consoles and free play at the Oncenter Convention Center.", "https://www.retrogamecon.com/", "RetroGameCon", ["Oncenter Convention Center"]),
  ...downtown.map(({ photo, ...place }) => ({ ...place, title: place.name, layer: "destinations" })),
  at("syracuse-stage", "Syracuse Stage", "landmark", 43.04657, -76.13822, "820 E. Genesee Street, Syracuse",
    "Plays and musicals produced in Syracuse.", "https://www.syracusestage.org/"),
  at("lakeview", "Lakeview", "music", 43.08791, -76.22275, "490 Restoration Way, Syracuse",
    "Summer concerts on Onondaga Lake.", "https://www.syrvenues.com/location/empowerfcuamp", "Empower FCU Amphitheater at Lakeview", ["Onondaga Lake"]),
  at("westcott-theater", "Westcott Theater", "music", 43.04124, -76.1195, "524 Westcott Street, Syracuse",
    "Live bands on Westcott Street.", "https://www.westcottpresents.com/shows"),
  at("crouse-hinds", "Crouse Hinds", "landmark", 43.0463, -76.14866, "411 Montgomery Street, Syracuse",
    "Ballet, comedy and author talks at the Oncenter.", "https://www.syrvenues.com/location/the-oncenter-crouse-hinds-theater", "Crouse Hinds Theater"),
  at("dome", "JMA Dome", "basketball", 43.03623, -76.1362, "JMA Wireless Dome, Syracuse University, Syracuse",
    "Orange football, basketball and lacrosse. Check the SU sports calendar for each game’s venue.", "https://cuse.com/calendar", "JMA Wireless Dome", ["SU sports", "Syracuse University"]),
];

const shared = {
  lake: ["Green Lake", "Round Lake"],
  most: ["Science Playhouse"],
  jcc: ["JCC calendar"],
  mall: ["WonderWorks", "Sky Tykes", "Regal Cinemas", "RPM Raceway", "Dave & Buster’s", "Glow Golf", "Larger Than Life", "Carousel", ...stores.map(s => s.name)],
};
module.exports = { stops, shared };
