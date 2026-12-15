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
const { districts, daySchool, afterSchool } = require("../_data/schools");
const [fmDistrict, jdDistrict] = districts;
const shds = "https://www.shds.org/student-experience/";
const fmProfile = fm + "fayetteville-manlius-high-school/high-school-profile/";
const jdCourses = jd + "academics/curriculum-guide/";

guide(
  schools,
  "jewish-education",
  "Syracuse Hebrew Day School",
  "DeWitt · Kindergarten through grade 6",
  "hebrew",
  "At 5655 Thompson Road, the day school shares a building with the JCC. A child can go from Hebrew class to an afternoon with friends from several school districts without leaving the building.",
  [
    "Learning to read in two languages",
    "Children start Hebrew with songs and stories. The iTaLAM program pairs printed readers with games for practice. As the children progress, they work with both modern Hebrew and the language of the Torah. In English, they study literature, write and present their work. Math, science and social studies round out the day.",
    "classroom",
    {
      "Hebrew and Judaic studies": shds + "hebrew-and-judaic-studies",
      "General studies": shds + "general-studies",
    },
  ],
  [
    "A school year on the Jewish calendar",
    "For Purim, students write cards to go with the mishloach manot they deliver to seniors at Menorah Park. Before Passover, they make matzah. The school play gives kids a choice between performing and working on the crew. Many clubs meet at lunch or recess.",
    "braid",
    {
      "Holiday projects": shds + "hebrew-and-judaic-studies",
      "Clubs and theater": shds + "clubs",
    },
  ],
  [
    "From drop-off to pickup",
    "Drop-off begins at 7:45 a.m. School runs from 8 a.m. to 3 p.m. The JCC offers care starting at 7 a.m. and after school until 6 p.m. Families enroll separately with the JCC and need a family membership for those programs.",
    "play",
    { "School hours": daySchool.hours, "JCC child care": afterSchool },
  ],
  [
    "Tuition for 2026–27",
    "The school charges $14,750 for the first child and $13,750 for each sibling. Two children together cost $28,500 before aid. Supplies and class trips are included. Families can apply confidentially for need-based assistance through FACTS.",
    "desk",
    { "Tuition and financial aid": daySchool.tuition },
  ],
  [
    "Visiting with your child",
    "Email info@shds.org to request a tour. Include your child’s grade, when you hope to start and how much Hebrew they’ve studied. For a first-time Hebrew student, ask to see the class reader and how the teacher introduces the alphabet.",
    "books",
    {
      "Email admissions": "mailto:info@shds.org",
      "How to apply": daySchool.admissions,
    },
  ],
  [
    "Seventh grade",
    "A sixth grader moving into Fayetteville-Manlius or Jamesville-DeWitt will be joining a middle school that starts in fifth grade. The two districts handle placement through different buildings. Start with a counselor and a copy of your child’s most recent report card.",
    "coding",
    {
      "F-M middle schools": "fayetteville-manlius.html#middle",
      "J-D Middle School": "jamesville-dewitt.html#middle",
      "Seventh-grade contacts": "schools.html#seventh",
    },
  ],
  [
    "Hebrew alongside public school",
    "Congregation Beth Sholom-Chevra Shas holds religious school on Sundays from 9 a.m. to noon for pre-K through seventh grade. Children in grades 3–7 also attend Syracuse Community Hebrew School. For teens, the congregation points families to the Epstein School of Jewish Studies.",
    "torah",
    {
      "Beth Sholom-Chevra Shas": "https://www.cbscs.org/learn",
      "Temple Adath Yeshurun": "https://www.adath.org/",
      "Temple Concord": "https://templeconcord.org/",
    },
  ],
);
guide(
  schools,
  fmDistrict.id,
  fmDistrict.name,
  "Public district · F-M",
  "robotics",
  "F-M has three elementary schools, two middle schools and one high school. The district starts engineering enrichment in second grade. By eighth grade, students can take classes for high school credit.",
  [
    "Pre-K through fourth grade",
    "F-M’s 2026–27 pre-K program runs for five hours each school day. In grades 2–4, every child takes part in enrichment. Classroom and enrichment teachers work together on engineering and design projects. Smaller groups change with the unit and the skills students are working on.",
    "play",
    {
      "Pre-K schedule":
        fm + "universal-prekindergarten-registration-to-open-jan-5/",
      "Enrichment and acceleration":
        fm + "academics/academic-enrichment-program/",
    },
    "elementary",
  ],
  [
    "Eagle Hill or Wellwood?",
    "Both teach grades 5–8. Enders Road students go on to Eagle Hill and Fayetteville Elementary students to Wellwood. Mott Road students split between the two. Check the street lists on the registration page, then contact the counselor for your child’s grade about language and math placement.",
    "classroom",
    {
      "School zones and registration": fmDistrict.registration,
      "Middle school counselors": fmDistrict.counseling,
    },
    "middle",
  ],
  [
    "Coding at Wellwood",
    "In fall 2026, students spent four Mondays programming motors and sensors to run a model crosswalk and a candy dispenser. The workshop had 24 seats for more than 70 applicants in grades 5–8. Wellwood chose participants by lottery.",
    "coding",
    {
      "The Wellwood workshop":
        fm +
        "wellwood-students-explore-coding-through-hands-on-robotics-workshop/",
      "Eagle Hill subjects by grade":
        fm + "eagle-hill-middle-school/school-supply-list/",
    },
  ],
  [
    "College classes in high school",
    "F-M offers AP courses from music theory to calculus and physics. Through Syracuse University Project Advance, students can study psychology, economics or statistics at the high school. Students seeking university credit enroll with the college and pay reduced tuition.",
    "campus",
    {
      "High school profile": fmProfile,
      "Course catalog": fm + "fayetteville-manlius-high-school/course-catalog/",
    },
    "high",
  ],
  [
    "Where graduates go",
    "F-M reported 355 graduates in 2025. Of that class, 78% went to four-year colleges and 11% to two-year colleges. The district publishes five years of results, including diploma types and test scores.",
    "spire",
    {
      "College placement": fmProfile + "college-placement/",
      "Diplomas and testing": fmProfile + "testing-profile/",
    },
  ],
  [
    "After school",
    "The JCC provides a bus for F-M children enrolled in its after-school program through sixth grade. In high school, the activities list includes Jewish Culture Club, Science Olympiad, songwriting and theater production.",
    "books",
    {
      "JCC buses and care": afterSchool,
      "High school clubs":
        fm + "fayetteville-manlius-high-school/clubs-activities/",
    },
  ],
);
guide(
  schools,
  jdDistrict.id,
  jdDistrict.name,
  "Public district · J-D",
  "saxophone",
  "Jamesville-DeWitt brings three elementary schools together in fifth grade. Students can start an instrument in fourth grade and take engineering courses for potential college credit in high school.",
  [
    "Elementary school placement",
    "J-D offers full-day pre-K for four-year-olds through a separate application. For new elementary students the district considers class size, siblings, transportation and individual needs when assigning a building. Confirm placement with the registrar at 315-445-8300.",
    "play",
    {
      "Pre-K and K–12 registration": jdDistrict.registration,
      "District overview": jd + "about-us/",
    },
    "elementary",
  ],
  [
    "Instrument lessons in fourth grade",
    "Instrument lessons take place during school. Families supply the instrument, often using a local rental program. As students progress they can join a string ensemble or band. By fifth grade, the middle school concert calendar includes orchestra, band and chorus.",
    "classroom",
    {
      "Elementary music handbook":
        jd +
        "wp-content/uploads/2017/12/Family-Handbook-2026-2027-1.pdf#page=27",
      "Middle school concerts": jd + "j-d-middle-school/",
    },
  ],
  [
    "One middle school for grades 5–8",
    "The counseling office lists a contact for each grade. For a child entering seventh grade, ask about world language placement and how students qualify for eighth-grade Algebra I. Bring a sample of recent math work along with the report card.",
    "books",
    {
      "Grade-level counselors": jdDistrict.counseling,
      "Subjects by grade": jd + "j-d-middle-school/middle-school-supplies/",
    },
    "middle",
  ],
  [
    "Design a part, then build it",
    "In J-D’s Project Lead the Way sequence, students model a part in 3D and later use computer-controlled equipment to build it. The manufacturing course covers robotics and automation. Students in qualifying courses can apply for Rochester Institute of Technology credit.",
    "robotics",
    {
      "Engineering and RIT credit": jdCourses + "technology/",
      "AP computer science": jdCourses + "computer-science/",
    },
    "high",
  ],
  [
    "Six credits in English",
    "Syracuse University Project Advance pairs a semester of Writing 105 with a semester of English 181. Students revise research papers in the writing workshop and examine how films and books portray social class in the literature course. The university charges discounted tuition for the six credits. Transfer policies vary by college.",
    "campus",
    {
      "Syracuse University English": jdCourses + "english/",
      "High school course guide": jdCourses,
    },
  ],
  [
    "After the last bell",
    "Families enrolled in JCC aftercare arrange transportation through their J-D school. In high school, students can compete in Academic Decathlon or DECA, join the engineering club or play in the jazz ensemble, which performs outdoors at Jazz in the Plaza.",
    "night",
    {
      "JCC care and transportation": afterSchool,
      "Clubs and performing arts":
        jd + "j-d-high-school/high-school-clubs-and-activities/",
    },
  ],
);
guide(
  schools,
  "skaneateles-schools",
  "Skaneateles schools",
  "Public district · Skaneateles",
  "stream",
  "Children attend Waterman Primary through second grade, State Street for grades 3–5 and middle school for grades 6–8.",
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
    "Registering a student",
    "The district starts registration online. Its new-family page lists required forms, with a separate athletics form for students in grades 7–12 who plan to play a sport.",
    "lakefront",
    {
      Registration: sk + "districtpage.cfm?pageid=962",
      "Schools by grade": sk + "districtpage.cfm?pageid=279",
    },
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
      "F-M schools": "fayetteville-manlius.html",
      "J-D schools": "jamesville-dewitt.html",
      "Try the budget calculator": "cost-of-living.html",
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
    "PJ Library sends children’s books to eligible families and organizes local gatherings. The parent beside you at story time might know every word of your toddler’s favorite book.",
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
  "Bring your Friday shopping list. Start with challah, then ask the local community where they buy meat and prepared food.",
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
    "Contact your host about meals, confirm current dining options with the local community and consider lodging with a kitchen. For any restaurant in the downtown guide, verify kosher certification directly before you book.",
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
      "Nonstop flights from Syracuse": "getting-here.html",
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
      "Homes and recent sales": "homes.html",
    },
  ],
);
module.exports = pages;
