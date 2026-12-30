// Each spread has a headline, text, photograph and links to the source or organizer.
const pages = [];
function guide(parent, id, title, label, photo, intro, ...parts) {
  pages.push({ parent, id, title, label, photo, intro, parts });
}
const city = "things-to-do";
const jcc = "https://jccsyr.org/";
const activities = jcc + "community-programming/";
const downtown = "https://downtownsyracuse.com/diningout";
const visit = "https://www.visitsyracuse.com/";
const outdoor = visit + "blog/explore-outdoors-syracuse/";
const mall = "https://www.destinyusa.com/";
const harbor = "https://www.harborviewaquarium.com/";
const armory = visit + "neighborhoods-towns/armory-square/";
const hanover = visit + "neighborhoods-towns/hanover-square/";
guide(
  city,
  "date-night",
  "Table for two",
  "Dinner and drinks",
  "cocktails",
  "A reservation in Armory Square or a wander around Hanover Square? Here are two Saturday nights to try.",
  [
    "Armory Square",
    "Start with stretch bread and spicy hot tomato oil at Pastabilities. Save a little bread for the last of the sauce. For Thai food and a long wine list, try Lemon Grass. In warm weather ask for an outdoor table.",
    "hanover",
    {
      "Armory Square restaurants": armory,
      "Downtown dining directory": downtown,
    },
  ],
  [
    "Another round",
    "Take a look at the music schedule at Awful Al’s Wine & Whiskey Lounge. If cocktails are the main event, try the bar at The York. For a night built around a show, check the Landmark Theatre calendar first and work backward to dinner.",
    "bar",
    {
      "Live music and bars": visit + "blog/nightlife-in-syracuse-ny/",
      "Landmark Theatre": "https://landmarktheatre.org/",
    },
  ],
  [
    "Hanover Square",
    "Meet by the fountain and walk over to Eden for wood-fired cooking and cocktails mixed with New York spirits. If you’d rather split a pizza, look at Maxwells. The Evergreen on East Water Street has a rotating tap list.",
    "amber",
    {
      Eden: "https://www.edencny.com/",
      "The Evergreen": "https://www.evergreensyr.com/",
      "Hanover Square": hanover,
    },
  ],
);
guide(
  city,
  "destiny",
  "An afternoon at Destiny USA",
  "Rain or snow",
  "popcorn",
  "There’s an antique carousel inside the mall. Look up and you may see someone crossing the atrium on a ropes course.",
  [
    "Start with the carousel",
    "The ride predates the mall by decades. Make it your meeting point if half the family wants to shop and the other half wants another turn. There’s an Apple Store here, too, so book a Genius Bar visit before setting out.",
    "autumn",
    {
      "Destiny USA directory": mall,
      "Apple Syracuse": "https://www.apple.com/retail/syracuse/",
    },
  ],
  [
    "Across the canyon",
    "WonderWorks combines an indoor amusement park with hands-on science exhibits. There are separate options for smaller climbers. Check the current height and weight limits and bring closed-toe shoes for the ropes course.",
    "play",
    {
      "WonderWorks visitor information":
        "https://www.wonderworksonline.com/destiny/location-info/",
    },
  ],
  [
    "Pick your screen",
    "The remodeled Regal offers IMAX, 4DX, RPX and ScreenX screenings. Check the format when buying tickets. Moving seats and weather effects are a long way from a quiet matinee.",
    "popcorn",
    {
      "Inside the remodeled theater":
        mall +
        "press-release/destiny-usa-announces-newly-remodeled-regal-cinemas-now-open/",
      "Check the mall directory": mall,
    },
  ],
);
guide(
  city,
  "retro",
  "A Saturday for collectors",
  "Games, comics and vinyl",
  "controllers",
  "Take a picture of the ports on the back of your television before you go. You may come home with a console you haven’t owned since 1998.",
  [
    "Start downtown",
    "Voltage Video Games on South Warren Street buys, sells and trades games. Bring your list of missing cartridges. Then try the Sound Garden for records and used CDs. Give yourself time to look through a whole bin.",
    "cabinets",
    {
      "Voltage Video Games": "https://voltagevideogames.com/",
      "The Sound Garden": "https://www.sgrecordshop.com/",
    },
  ],
  [
    "Find someone to play with",
    "Play the Game, Read the Story has room for demonstrations, tournaments and casual games. Check which location is hosting before heading out. Want a joystick instead? Look up the next RetroGameCon for vintage computers, free play and game music.",
    "pinball",
    {
      "Tabletop events": "https://www.playthegamereadthestory.com/",
      RetroGameCon: "https://www.retrogamecon.com/",
    },
  ],
  [
    "Leave time for a bookstore",
    "At Books End on James Street, the online inventory is only part of the collection. If you’re looking for the particular paperback you remember by its cover, ask in person.",
    "stacks",
    {
      "Books End": visit + "directory/books-end/",
      "More books and records": "things-to-do.html#bookstores",
    },
  ],
);
guide(
  city,
  "outdoors",
  "Beyond the first lake",
  "Parks and waterfalls",
  "thornden",
  "Green Lake gets the beach. Walk a little farther and you reach the quieter water in the opening photograph of this guide.",
  [
    "Green Lakes State Park",
    "On a clear morning it can be hard to tell where the trees end and the reflection starts. Pack lunch and leave time for both lakes. Check trail and swimming notices with the park before promising a beach day.",
    "round-lake",
    {
      "Regional trail guide": outdoor,
      "Park and beach information": "https://parks.ny.gov/parks/greenlakes",
    },
  ],
  [
    "Chittenango Falls",
    "Take the drive east for a waterfall framed by a steep wooded gorge. Check the park’s seasonal trail notices before heading down to the lower view. On a short winter afternoon, leave time for the walk back up.",
    "gorge",
    {
      "Parks and trail conditions": "https://parks.ny.gov/",
      "Outdoor guide": outdoor,
    },
  ],
  [
    "A shorter walk in town",
    "Thornden Park has a playground, a lily pond and a rose garden. Start with whichever one makes your youngest walker happiest and keep the other two in reserve.",
    "leaves",
    {
      "City park information":
        "https://www.syr.gov/Living/Our-Community/Parks-Recreation-Youth-Services/Visit-Our-Parks/Thornden-Park",
    },
  ],
);
guide(
  city,
  "family-days",
  "A day with the kids",
  "Science and animals",
  "aquarium",
  "For a first visit, pick one big outing. Leave the other two for the next school break.",
  [
    "At the Inner Harbor",
    "Harborview Aquarium brings freshwater and ocean habitats to the Inner Harbor. It opened in December 2026. Start with the glacial lakes before you head out to the ocean exhibits.",
    "woods",
    { "Aquarium tickets": harbor },
  ],
  [
    "Inside the old armory",
    "The Milton J. Rubenstein Museum of Science & Technology is known locally as the MOST. Start with a hands-on exhibit and leave enough time to go back to the one the kids keep asking about. There are restaurants just outside in Armory Square.",
    "robotics",
    { "The MOST": "https://www.most.org/", "Lunch in Armory Square": armory },
  ],
  [
    "An elephant afternoon",
    "Look up keeper talks at the Rosamond Gifford Zoo before you go. If everyone still has energy afterward, spend the rest of the afternoon in nearby Onondaga Park.",
    "trail",
    {
      "Zoo hours and programs": "https://www.rosamondgiffordzoo.org/",
    },
  ],
);
guide(
  city,
  "climate",
  "Winter plans",
  "Snow season",
  "winter",
  "Spend a few days here in February before you buy. Try the driveway, the school run and a Saturday on skis.",
  [
    "On the ice",
    "Pack skates for the outdoor rink in Clinton Square or check the city’s rental hours. If the weather turns, head for a museum in Armory Square or the movies at Destiny USA.",
    "snow-sign",
    {
      "Clinton Square ice rink": visit + "directory/clinton-square-ice-rink/",
      "Indoor plans": "things-to-do.html#destiny",
    },
  ],
  [
    "On the snow",
    "Highland Forest has wooded trails for cross-country skiing and snowshoeing when the snow cooperates. For downhill lessons compare Song Mountain and Labrador Mountain. Ask about beginner lift tickets and rental packages.",
    "trail",
    { "Local winter sports": visit + "blog/winter-sports-in-syracuse-ny/" },
  ],
  [
    "Back at home",
    "Ask to see a full year of utility bills. Where will snow go when the driveway gets plowed? Look at the entryway with wet boots and three coats in mind. Put heating and snow removal into the budget before comparing homes.",
    "sofa",
  ],
);
guide(
  city,
  "finger-lakes",
  "A day west of town",
  "The Finger Lakes",
  "boat",
  "Start with a walk by Skaneateles Lake. How far you go after that depends on how long the kids will sit in the car.",
  [
    "The village and the water",
    "Park once, walk down to the pier and follow the storefronts along Genesee Street. If a cruise is part of the plan, check the seasonal sailing calendar before promising a ride.",
    "lakefront",
    {
      "Skaneateles cruises": "https://www.midlakesnav.com/",
    },
  ],
  [
    "An afternoon with friends",
    "Choose one lake for a tasting day. Book ahead for a group, plan transportation and leave time between stops. On a family trip we’d trade a second drive for an orchard in season.",
    "grapes",
    {
      "Finger Lakes travel guide": "https://www.fingerlakes.org/",
      "Orchards around Syracuse": visit + "blog/apple-season-in-syracuse/",
    },
  ],
);
guide(
  city,
  "bookstores",
  "A free afternoon to browse",
  "Books and records",
  "shelves",
  "If you still remember the cover of your favorite childhood book, bring that description to James Street.",
  [
    "Eastwood",
    "Books End buys and sells used books, including harder-to-find titles. Ask what just came in. If you’re visiting with kids, have each person pick a book for somebody else.",
    "books",
    { "Books End address and hours": visit + "directory/books-end/" },
  ],
  [
    "Downtown",
    "Leave some room in your bag for the Sound Garden’s vinyl, CDs and movies. Then look at the JCC’s book and film groups for the next conversation you can join.",
    "tapes",
    {
      "The Sound Garden": "https://www.sgrecordshop.com/",
      "JCC clubs": activities,
    },
  ],
);
guide(
  city,
  "shows",
  "When the lights go down",
  "Shows and sports",
  "night",
  "Some nights are worth planning the trip around. Check the calendar before you book your flight.",
  [
    "Two very different theaters",
    "Look at the touring calendar at the Landmark Theatre downtown and the season at Syracuse Stage near the university. Check matinees, running time and age guidance when choosing a first show with the kids.",
    "spire",
    {
      "Landmark Theatre": "https://landmarktheatre.org/",
      "Syracuse Stage": "https://www.syracusestage.org/",
    },
  ],
  [
    "Baseball, hockey and the Dome",
    "Summer evenings belong to the Syracuse Mets. In winter, see who the Crunch are playing at the War Memorial or check the Orange schedule. On a big game day, allow extra time near campus.",
    "campus",
    {
      "Mets schedule": "https://www.milb.com/syracuse",
      "Crunch schedule": "https://syracusecrunch.com/",
      "Syracuse Orange": "https://cuse.com/",
    },
  ],
);
guide(
  city,
  "autumn",
  "The first cold morning",
  "Orchards and fall color",
  "leaves",
  "Bring an empty bag and ask which varieties are ripe before you make the drive.",
  [
    "In the orchard",
    "Start around LaFayette or look east toward the orchards near the lakes. Harvest dates move with the weather. Check the picking report and see which farms have a wagon, a corn maze or a farm stand for a quicker stop.",
    "flowers",
    { "Syracuse apple season": visit + "blog/apple-season-in-syracuse/" },
  ],
  [
    "After lunch",
    "Take a walk around the water at Green Lakes or try a village afternoon in Cazenovia. Save the apples at the bottom of the bag for applesauce.",
    "westcott",
    { "Parks and waterfalls": "things-to-do.html#outdoors" },
  ],
);
guide(
  city,
  "inner-harbor",
  "Along the water",
  "Downtown development",
  "sunset",
  "A walk along Onondaga Creek puts the distance between downtown and the Inner Harbor in perspective.",
  [
    "Follow the Creekwalk",
    "Start in Armory Square and take the trail toward the harbor. Check for trail closures before setting out. Along the way, pay attention to what you can reach on foot from the streets you’re considering.",
    "hanover",
    { "Downtown and the Creekwalk": visit + "neighborhoods-towns/" },
  ],
  [
    "What’s changing",
    "The Harborview Aquarium project adds a new family destination on the waterfront. Walk the surrounding blocks while you’re there. Watch for finished paths, open businesses and changes in access as the area develops.",
    "aquarium",
    { "Aquarium updates": harbor, "Family day guide": "things-to-do.html#family-days" },
  ],
);
module.exports = pages;
