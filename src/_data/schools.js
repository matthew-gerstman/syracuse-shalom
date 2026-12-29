// Keep the first two district records in this order for the detailed guides.
const gradeOrder = ["A+", "A", "A−", "B+", "B", "C"];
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
  // 2027 Niche overall district grades.
  // GreatSchools ratings refer to the named high school only.
  // NYSED 2021 cohort, all students, 4 years through August 2025:
  // https://data.nysed.gov/files/gradrate/24-25/gradrate.zip
  gallery: [
    {
      name: "Fayetteville-Manlius", logo: "fm", url: "fayetteville-manlius.html",
      grade: "A+", highSchool: 10, graduation: 96,
      institution: "800000040971",
      schoolPath: "manlius/1561-Fayetteville-Manlius-Senior-High-School",
    },
    {
      name: "Jamesville-DeWitt", logo: "jd", url: "jamesville-dewitt.html",
      grade: "A", highSchool: 9, graduation: 93,
      institution: "800000041078",
      schoolPath: "fayetteville/690-Jamesville-Dewitt-High-School",
    },
    {
      name: "West Genesee", logo: "wg", url: "https://www.westgenesee.org/",
      grade: "A−", highSchool: 7, graduation: 93,
      institution: "800000041152",
      schoolPath: "camillus/4039-West-Genesee-Senior-High-School",
    },
    {
      name: "Westhill", logo: "wh", url: "https://www.westhillschools.org/",
      grade: "A−", highSchool: 7, graduation: 91,
      institution: "800000041013",
      schoolPath: "syracuse/543-Westhill-High-School",
    },
    {
      name: "Liverpool", logo: "lv", url: "https://www.liverpool.k12.ny.us/",
      grade: "B+", highSchool: 7, graduation: 88, institution: "800000040959",
      schoolPath: "liverpool/1473-Liverpool-High-School",
    },
    {
      name: "East Syracuse Minoa", logo: "esm", url: "https://www.esmschools.com/",
      grade: "B", highSchool: 6, graduation: 89, institution: "800000041101",
      schoolPath: "east-syracuse/761-East-Syracuse-Minoa-Central-High-School",
    },
    {
      name: "Baldwinsville", logo: "bv", url: "https://www.bville.org/",
      grade: "B+", highSchool: 8, graduation: 93, institution: "800000041004",
      schoolPath: "baldwinsville/200-Charles-W-Baker-High-School",
    },
    {
      name: "Syracuse City", logo: "sc", url: "https://www.syracusecityschools.com/",
      grade: "C", highSchool: null, graduation: 71, institution: "800000040902",
      nicheSlug: "syracuse-city-school-district-ny",
      schoolPath: "syracuse/syracuse-city-school-district",
    },
    {
      name: "Skaneateles", logo: "sk", url: "https://www.skanschools.org/",
      grade: "A+", highSchool: 10, graduation: 96,
      institution: "800000040919",
      schoolPath: "skaneateles/3646-Skaneateles-Senior-High-School",
    },
  ].sort((a, b) => gradeOrder.indexOf(a.grade) - gradeOrder.indexOf(b.grade)),
  daySchool: {
    hours: "https://www.shds.org/admissions/faqs",
    tuition: "https://www.shds.org/admissions/tuition-and-financial-assistance",
    admissions: "https://www.shds.org/admissions/admissions-process",
  },
  afterSchool: "https://jccsyr.org/2026-back-to-school/",
  ranking:
    "https://www.niche.com/k12/search/best-school-districts/m/syracuse-area/",
};
