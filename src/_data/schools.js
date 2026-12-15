// Keep the same district order and destination on the home and schools pages.
module.exports = {
  districts: [
    {
      id: "fayetteville-manlius",
      name: "Fayetteville-Manlius",
      short: "F-M",
      enrollment: "4,138",
      nces: "3618330",
      rank: 1,
      registration:
        "https://www.fmschools.org/about-us/student-registration-change-of-address/",
      counseling:
        "https://www.fmschools.org/departments-services/counseling-services/middle-school-counseling-services/",
    },
    {
      id: "jamesville-dewitt",
      name: "Jamesville-DeWitt",
      short: "J-D",
      enrollment: "2,461",
      nces: "3609090",
      rank: 3,
      registration:
        "https://www.jamesvilledewitt.org/about-us/student-registration/",
      counseling:
        "https://www.jamesvilledewitt.org/departments-and-services/counseling-services/",
    },
  ],
  grades: [
    {
      label: "Pre-K",
      section: "elementary",
      photo: "play",
      fm: "F-M offers four-year-olds five hours of public pre-K each weekday during the school year.",
      jd: "J-D offers full-day pre-K for four-year-olds. Families apply separately from kindergarten registration.",
    },
    {
      label: "Grades K–4",
      section: "elementary",
      photo: "coding",
      fm: "Every child in grades 2–4 gets engineering and design lessons through the district’s enrichment program.",
      jd: "Fourth graders can take instrument lessons during the school day and join the elementary band or string ensemble.",
    },
    {
      label: "Grades 5–6",
      section: "middle",
      photo: "robotics",
      fm: "Students start at Eagle Hill or Wellwood in fifth grade. Wellwood’s fall 2026 coding workshop drew students from all four grades.",
      jd: "All three elementary schools come together at J-D Middle School in fifth grade. The music program includes band, chorus and orchestra.",
    },
    {
      label: "Grades 7–8",
      section: "middle",
      photo: "saxophone",
      fm: "Seventh graders at Eagle Hill and Wellwood study world languages. In eighth grade, students can begin taking courses for high school credit.",
      jd: "Seventh graders have a counselor for their grade. Eighth-grade options include Algebra I and honors world language.",
    },
    {
      label: "Grades 9–12",
      section: "high",
      photo: "campus",
      fm: "Students can take Syracuse University courses in calculus, psychology and statistics at the high school, alongside AP choices like music theory and physics.",
      jd: "The engineering sequence takes students from 3D modeling to automated manufacturing. A pair of English courses can earn six Syracuse University credits.",
    },
  ],
  daySchool: {
    hours: "https://www.shds.org/admissions/faqs",
    tuition: "https://www.shds.org/admissions/tuition-and-financial-assistance",
    admissions: "https://www.shds.org/admissions/admissions-process",
  },
  afterSchool: "https://jccsyr.org/2026-back-to-school/",
  ranking:
    "https://www.niche.com/k12/search/best-school-districts/m/syracuse-area/",
};
