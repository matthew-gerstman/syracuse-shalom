// Each spread has a headline, text, photograph and links to the source or organizer.
const pages = [];
function guide(parent, id, title, label, photo, intro, ...parts) {
  pages.push({ parent, id, title, label, photo, intro, parts });
}
const schools = "schools",
  jewish = "community",
  city = "things-to-do",
  why = "micron";
const fed = "https://www.jewishfederationcny.org/community-calendar";
const jcc = "https://jccsyr.org/";
const pj = jcc + "children-and-teens/pj-library/";
const activities = jcc + "community-programming/";
const camp =
  jcc +
  "wp-content/uploads/2026/02/JCCSyr-SummerCampGuide-260128_fillable.pdf#page=6";
const edu = "https://data.nysed.gov/";
const fm = "https://www.fmschools.org/";
const jd = "https://www.jamesvilledewitt.org/";
const sk = "https://www.skanschools.org/";
const downtown = "https://downtownsyracuse.com/diningout";
const visit = "https://www.visitsyracuse.com/";
const weekly =
  "https://www.tldrsyracuse.com/p/things-to-do-in-syracuse-this-week";
guide(
  schools,
  "fayetteville-manlius",
  "Fayetteville-Manlius",
  "Public district · F-M",
  "robotics",
  "One way to get a feel for F-M is to see what students sign up for on a Monday afternoon.",
  [
    "A machine with a sweet tooth",
    "At Wellwood Middle School, 24 kids in grades five through eight spent four Mondays in fall 2026 working on a miniature crosswalk and a candy dispenser. The tricky part was getting the motor to respond to a button or a sensor. More than 70 students signed up, so the school drew names. Ask what’s running next term.",
    "coding",
    {
      "Inside the Wellwood workshop":
        fm +
        "wellwood-students-explore-coding-through-hands-on-robotics-workshop/",
    },
  ],
  [
    "At the high school",
    "A student can try the Jewish Culture Club, write songs, join Science Olympiad or build sets for the theater. The fall activities fair is a useful first stop for a teenager arriving from another district. Check rehearsal and late bus times before committing to a club.",
    "books",
    {
      "Browse student clubs":
        fm + "fayetteville-manlius-high-school/clubs-activities/",
    },
  ],
  [
    "On a visit",
    "F-M has several elementary and middle schools. Ask the registrar which building serves the exact address you’re considering. Try the route from that building to after-school care at pickup time.",
    "autumn",
    { "District office": fm, "New York report cards": edu },
  ],
);
guide(
  schools,
  "skaneateles-schools",
  "Skaneateles schools",
  "Public district · Skaneateles",
  "stream",
  "How do you explain erosion to a seven-year-old? Give them a river they can rearrange.",
  [
    "A river in the classroom",
    "At Waterman Primary, students can change the path of a miniature stream and watch the banks wash away. The next experiment is figuring out where to put a barrier and what happens to the water downstream. A local education foundation funded the equipment.",
    "leaves",
    { "See the stream table": sk + "districtpage.cfm?pageid=4403" },
  ],
  [
    "Above the trees",
    "The high school course guide includes drone operation for grades ten through twelve. Students plan missions and learn what goes into piloting a drone. Robotics and automation bring the work back indoors. Confirm next year’s electives with a counselor.",
    "robotics",
    {
      "Read the course guide":
        sk + "tfiles/folder324/PSG%202026%2D2027%2Edocx%2Epdf#page=57",
    },
  ],
  [
    "Try the school run",
    "Walk down to the lake after your visit. Then time the trip to the activities your family would actually attend in Syracuse. A Saturday drive tells you little about a weekday rehearsal that ends after dark.",
    "lakefront",
    { "District contacts": sk, "Explore Skaneateles": "skaneateles.html" },
  ],
);
guide(
  schools,
  "jamesville-dewitt",
  "Jamesville-DeWitt",
  "Public district · J-D",
  "saxophone",
  "Come in spring and listen for the high school jazz ensemble playing outside.",
  [
    "Jazz in the Plaza",
    "The ensemble rehearses outside school hours. Students play jazz, Latin music, blues, funk and rock. Most also take concert band or string orchestra. If your teenager already plays, ask the music department about joining midyear.",
    "night",
    {
      "Music and performing arts":
        jd + "j-d-high-school/high-school-clubs-and-activities/",
    },
  ],
  [
    "For the kid who likes a team",
    "Look through the engineering club, Academic Decathlon and DECA. Ask students how often they travel for competitions and whether they need a ride when practice runs late. Those details can matter as much as the course list.",
    "classroom",
    {
      "School activities":
        jd + "j-d-high-school/high-school-clubs-and-activities/",
    },
  ],
  [
    "Before signing a lease",
    "A postal address won’t tell you which elementary school a child will attend. Contact J-D with the street number and ask about registration, transportation and after-school arrangements for that building.",
    "westcott",
    { "Jamesville-DeWitt district": jd, "State school data": edu },
  ],
);
guide(
  schools,
  "early-years",
  "Childcare before kindergarten",
  "Birth to five",
  "play",
  "A preschool tour is most useful when you bring your work calendar.",
  [
    "Infants through pre-K",
    "The JCC’s early childhood program in DeWitt starts at six weeks. Ask for availability in the room your child will enter on your move date, the latest pickup time and a copy of the holiday calendar. Ask about the next room, too.",
    "classroom",
    {
      "Early childhood at the JCC": jcc + "children-and-teens/early-childhood/",
    },
  ],
  [
    "The rest of the week",
    "Try a PJ Library gathering before you move. Families can meet over stories and holiday activities. If you’re visiting with a toddler, leave an hour for the playground and the lily pond at Thornden Park.",
    "thornden",
    {
      "PJ Library family events": pj,
      "Look up licensed care":
        "https://ocfs.ny.gov/programs/childcare/looking/",
    },
  ],
);
guide(
  schools,
  "camp",
  "The first summer",
  "School breaks",
  "swimmers",
  "Summer camp can be a child’s first chance to meet other kids before the school year starts.",
  [
    "Swim lessons and Shabbat",
    "The JCC’s Nitzanim program pairs swim instruction with free swim. Campers also spend time outdoors, act, make things and celebrate Shabbat together each week. The 2026 guide shows how the day worked. Check the current season for fees, dates and open groups.",
    "hike",
    { "See a sample camp schedule": camp, "Current JCC programs": jcc },
  ],
  [
    "Build a summer calendar",
    "Mark the last day of school and the first day back. Fill in camp weeks, then look closely at the gaps in August. Check early drop-off, late pickup and lunch arrangements before comparing weekly fees.",
    "swimmers",
    {
      "School district guide": "schools.html",
      "Try the budget calculator": "cost-of-living.html",
    },
  ],
);
guide(
  schools,
  "jewish-education",
  "Learning Hebrew in Syracuse",
  "Jewish education",
  "hebrew",
  "Some families want Hebrew in the school day. Others want their children to learn alongside friends after school.",
  [
    "Kindergarten through sixth grade",
    "Syracuse Hebrew Day School offers general and Jewish studies. When arranging a tour, tell the school how much Hebrew your child has had. Ask to see a lesson and talk through the transition into middle school.",
    "classroom",
    {
      "Admissions and tuition questions":
        "https://www.shds.org/admissions/faqs",
    },
  ],
  [
    "Around a public school schedule",
    "Start with a congregation’s education director. Compare meeting days, transportation and the amount of Hebrew expected at your child’s grade. For teenagers, ask about youth groups, teaching younger students and holiday projects.",
    "torah",
    {
      "Beth Sholom-Chevra Shas": "https://www.cbscs.org/",
      "Temple Adath Yeshurun": "https://www.adath.org/",
      "Temple Concord": "https://templeconcord.org/",
    },
  ],
);
guide(
  jewish,
  "first-month",
  "Your first month here",
  "Making friends",
  "books",
  "The easiest first conversation often happens while you’re both doing something else.",
  [
    "Pull up a chair",
    "The JCC runs a chess club open to beginners and experienced players, including children. You can come without a membership. For a quieter afternoon, try the book group or film discussion. Check the day and register with the organizer.",
    "stacks",
    { "JCC clubs and film screenings": activities },
  ],
  [
    "Bring the book they love",
    "PJ Library sends children’s books to eligible families and organizes local gatherings. The other parent at story time may have read the same book aloud every night this week.",
    "play",
    { "Meet PJ Library in Central New York": pj },
  ],
  [
    "Pick a second date",
    "It’s easier to recognize someone the second time around. Before you leave a concert, class or community dinner, find out when that group meets again. The Federation calendar combines programs from across the area.",
    "hanover",
    { "Upcoming events": "events.html", "Jewish Federation calendar": fed },
  ],
);
guide(
  jewish,
  "shabbat",
  "Friday night through Saturday",
  "Shabbat",
  "loaf",
  "Coming with a toddler? Walking to services? Plan the part of the weekend that matters to you first.",
  [
    "An early dinner",
    "Temple Concord’s monthly Simchat Shabbat has included a 5 p.m. service for small children, dinner at 5:30 and music afterward. Book dinner ahead and confirm the next date. Ask about the menu and cost when signing up.",
    "friday",
    {
      "An example evening":
        fed + "/simchat-shabbat-featuring-shirat-shalom-singers",
      "Next dates": fed,
    },
  ],
  [
    "For visitors",
    "Check the congregation’s guest arrangements before you come. If you prefer to walk, trace your route from your lodging in advance and confirm entrance instructions with the office. Chabad’s university schedule follows campus life, so check who is hosting when school is out.",
    "candles",
    {
      "Find a congregation": "congregations.html",
      "Chabad Shabbat information":
        "https://www.chabadsyracuse.com/templates/articlecco_cdo/aid/2703215/jewish/Shabbat.htm",
    },
  ],
  [
    "Leave Saturday open",
    "Use Friday afternoon for groceries. Print your itinerary and save appointments, drives and house tours for Sunday. The trip planner can set aside the whole of Saturday.",
    "westcott",
    { "Plan a Shabbat weekend": "visit.html?shabbat=1" },
  ],
);
guide(
  jewish,
  "congregations",
  "Where to go for services",
  "Congregations",
  "torah",
  "Six different starting points, including a campus community. Check with the office before your first visit.",
  [
    "Reform and Conservative",
    "Temple Concord is a Reform congregation founded in 1839. Its old sanctuary on Madison Street appears in historic photographs. Check its current location when planning a visit. For Conservative services, look at Temple Adath Yeshurun and Congregation Beth Sholom-Chevra Shas.",
    "hebrew",
    {
      "Temple Concord": "https://templeconcord.org/home/about-us/",
      "Temple Adath Yeshurun": "https://www.adath.org/",
      "Beth Sholom-Chevra Shas": "https://www.cbscs.org/",
    },
  ],
  [
    "Orthodox and Chabad",
    "Contact Shaarei Torah for Orthodox services and local observance questions. Chabad of Central New York and Chabad at Syracuse University share some programming. Confirm whether an event is for students, the wider community or both.",
    "braid",
    {
      "Shaarei Torah": "https://www.stocsyracuse.org/",
      "Chabad of CNY": "https://www.chabadsyracuse.com/",
      "Chabad at SU": "https://www.chabadsu.com/",
    },
  ],
  [
    "What to ask",
    "Mention the date, whether children are coming and whether you’d like to stay for a meal. A quick note to the office can settle guest registration, accessible entry, seating and childcare in one go.",
    "candles",
    { "Community calendar": fed },
  ],
);
guide(
  jewish,
  "jcc",
  "An afternoon at the JCC",
  "In DeWitt",
  "swimmers",
  "A preschool pickup, a swim lesson and a book discussion can all take you to the same address on Thompson Road.",
  [
    "For parents",
    "Arrange a visit to the early childhood program and ask how the day changes during summer camp. If you have school-age kids, check the current list of districts and transportation options for after-school care.",
    "play",
    {
      "Early childhood": jcc + "children-and-teens/early-childhood/",
      "Summer camp": "camp.html",
    },
  ],
  [
    "For an evening of your own",
    "Look at the programs for adults before signing up for a membership. The JCC has hosted a Jewish film festival, cooking workshops, author talks and music. Check the time, guest fee and registration for each.",
    "bookshop",
    { "Community programming": activities, "Upcoming events": "events.html" },
  ],
);
guide(
  jewish,
  "kosher",
  "Shopping for Shabbat",
  "Keeping kosher",
  "dinner",
  "If you keep kosher, bring your regular shopping list on the first trip. Restaurant options are limited, and the selection varies by store.",
  [
    "Start with Friday dinner",
    "Check the kosher sections at Wegmans and Price Chopper. Ask the store about meat, challah and prepared foods before making a special trip. Check the certification on the package and confirm any supervision you rely on with your rabbi.",
    "braid",
    {
      "Local Orthodox community resources": "https://www.osyr.org/",
      "Wegmans locations": "https://www.wegmans.com/stores/",
    },
  ],
  [
    "Plan for a weekend away",
    "Contact your host about meals, confirm current dining options with the local community and consider lodging with a kitchen. The restaurants in our downtown guide are general recommendations. We make no claim of kosher certification for them.",
    "loaf",
    { Congregations: "congregations.html", "Plan a visit": "visit.html" },
  ],
);
guide(
  jewish,
  "holidays",
  "A year of Jewish life",
  "Holidays and culture",
  "candles",
  "A holiday can be an easy excuse to come through the door for the first time.",
  [
    "In the weeks before Hanukkah",
    "Look for the Federation calendar’s concerts and family gatherings. Past Decembers have included a latke festival, a PJ Library celebration and even a Beatles-themed Shabbat. Dates and hosts change each year.",
    "candle",
    { "Federation calendar": fed, "PJ Library": pj },
  ],
  [
    "From spring to summer",
    "If you’re looking for a seat at a seder, contact congregations before Passover. For summer, look at the JCC camp calendar early enough to line up swim lessons and your childcare schedule.",
    "place",
    {
      "Shabbat and holidays": "congregations.html",
      "Camp at the JCC": "camp.html",
    },
  ],
);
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
      "More books and records": "bookstores.html",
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
    "Harborview Aquarium brings freshwater and ocean habitats to the Inner Harbor. The announced opening date is December 18, 2026. Confirm opening hours and ticket availability before making plans around a visit.",
    "woods",
    { "Aquarium opening and tickets": harbor },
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
      "Explore Strathmore": "strathmore.html",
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
      "Indoor plans": "destiny.html",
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
    { "Compare expenses": "cost-of-living.html" },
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
      "Village guide": "skaneateles.html",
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
    "Books End buys and sells used books, including harder-to-find titles. Ask about the shelves you can’t see online. If you’re visiting with kids, have each person pick a book for somebody else.",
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
  "Some nights are worth planning the trip around. Check dates before booking your train.",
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
    { Cazenovia: "cazenovia.html", "Parks and waterfalls": "outdoors.html" },
  ],
);
guide(
  why,
  "careers",
  "Work for both of you",
  "Careers",
  "work",
  "If one person has a remote job and the other is looking locally, plan for both searches before making an offer.",
  [
    "Start with the local employers",
    "For clinical work and research, start with Upstate Medical University. Look at Syracuse University for teaching, professional staff and technology roles. Check schedules, location and compensation on actual openings, especially for roles with shifts.",
    "campus",
    {
      "Upstate careers": "https://careers.upstate.edu/",
      "University jobs": "https://www.sujobopps.com/",
      "Micron careers": "https://careers.micron.com/",
    },
  ],
  [
    "Keeping a job on Pacific time",
    "A meeting that ends at five in San Francisco ends at eight in Syracuse. Put the standing meetings on an Eastern calendar beside daycare pickup. Confirm remote-work approval, salary location adjustments and travel expectations in writing.",
    "remote",
    {
      "Compare take-home pay": "cost-of-living.html",
      "Getting back to the city": "getting-here.html",
    },
  ],
  [
    "If you run a company",
    "INSPYRE opened downtown in September 2025. Look at its programs for founders and ask about events you can attend during a visit. A conversation with someone hiring in your field beats a regional projection.",
    "office",
    {
      "INSPYRE’s first year":
        "https://centerstateceo.com/news/publications/podcast-transcripts/s4e17-nora-spillane-craig-witmer",
    },
  ],
);
guide(
  why,
  "getting-here",
  "Getting back to the city",
  "New York and the Bay Area",
  "brick",
  "Think about the trip you’ll make often, whether it’s a monthly office day or a week with grandparents.",
  [
    "From New York City",
    "Search Empire Service departures between Moynihan Train Hall and the Syracuse Regional Transportation Center. Compare the return train with nonstop flights to New York. Include time to pick up a car if you’re touring outside downtown.",
    "autumn",
    {
      "Amtrak schedules": "https://www.amtrak.com/empire-service-train",
      "Airport destinations": "https://syrairport.org/destinations/",
    },
  ],
  [
    "From San Francisco",
    "Price the entire round trip to SYR, including connections, luggage and airport transportation. If you work for a West Coast team, check how often you’re expected on site and put those trips into your monthly comparison.",
    "desk",
    {
      "Syracuse airport": "https://syrairport.org/",
      "Run the numbers": "cost-of-living.html",
    },
  ],
);
guide(
  why,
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
    { "Aquarium updates": harbor, "Family day guide": "family-days.html" },
  ],
);
guide(
  "homes",
  "buying",
  "Before you make an offer",
  "House hunting",
  "sofa",
  "Bring a tape measure, the listing and a few questions about the last twelve months.",
  [
    "Look up the parcel",
    "Use the county record to confirm the municipality and school district. Look for both school and municipal tax bills. A seller’s exemptions may change after a sale. Ask your lender what to use for an estimate.",
    "desk",
    {
      "Onondaga County tax records":
        "https://ocfintax.ongov.net/imate/index.aspx",
      "State school data": edu,
    },
  ],
  [
    "During a showing",
    "Ask when the roof and heating system were installed, what the house cost to heat last winter and whether the basement takes on water in spring. A first visit is a good time to make a list for an independent inspector.",
    "living",
    { "Monthly cost comparison": "cost-of-living.html" },
  ],
  [
    "The payment and the cash to close",
    "Separate the monthly payment from your down payment and one-time expenses. Ask for a loan estimate that includes closing costs, mortgage insurance where applicable and escrow. Set aside money for moving and immediate repairs.",
    "office",
    {
      "Buying a house with the CFPB":
        "https://www.consumerfinance.gov/owning-a-home/",
      "Talk to Leah": "agent.html",
    },
  ],
);
module.exports = pages;
