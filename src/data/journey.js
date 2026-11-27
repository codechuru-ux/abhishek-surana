import { POSTINGS } from "./postings";

/*
 * The officer's public journey, shown on the About page.
 *
 * Every line here was checked against published reports on 22 Nov 2026 (sources in
 * docs/ABOUT_SOURCES.md). Do not add dates, ranks or roles without a source.
 */
export const INTRO =
  "From Bhilwara to IIT Delhi, from investment banking abroad to the civil services: a journey that led back home, to public service in Rajasthan.";

export const STATEMENT =
  "An engineer’s training, a banker’s exposure to the world, and a choice to bring both home to the service of Rajasthan.";

export const FACTS = [
  {
    icon: "award",
    value: "AIR 10",
    label: "Civil Services Exam 2017",
    count: { from: 1000, to: 10, prefix: "AIR " },
  },
  { icon: "education", value: "IIT Delhi", label: "B.Tech, Electrical Engineering" },
  { icon: "service", value: "2018", label: "IAS batch", count: { from: 1990, to: 2018 } },
  { icon: "home", value: "Rajasthan", label: "Home cadre" },
];

export const CHAPTERS = [
  {
    icon: "home",
    label: "Roots",
    title: "It begins in Bhilwara",
    text: "Abhishek Surana comes from Bhilwara in Rajasthan, the state that would later become the field of this public service.",
    tags: ["Bhilwara", "Rajasthan"],
  },
  {
    icon: "education",
    label: "Education",
    title: "An engineer from IIT Delhi",
    text: "A B.Tech in Electrical Engineering from the Indian Institute of Technology Delhi.",
    tags: ["IIT Delhi", "Electrical Engineering"],
  },
  {
    icon: "world",
    label: "The world",
    title: "Banking, across borders",
    text: "Investment banking with Barclays, first in Singapore and then in London, followed by work with a mobile-app startup in Chile.",
    tags: ["Singapore", "London", "Chile"],
  },
  {
    icon: "turn",
    label: "The turning point",
    title: "A decision to come home",
    text: "A career abroad gave way to a different goal: the civil services. The first two attempts did not succeed. The preparation went on.",
    tags: ["Back to India", "Perseverance"],
  },
  {
    icon: "shield",
    label: "Third attempt",
    title: "Into the Indian Police Service",
    text: "All India Rank 250 opened the door to the Indian Police Service. The goal was still higher, so there was one more attempt.",
    tags: ["AIR 250", "IPS"],
  },
  {
    icon: "award",
    label: "Fourth attempt · 2017",
    title: "All India Rank 10",
    text: "A place among the top ten of the Civil Services Examination 2017, and with it the Indian Administrative Service.",
    tags: ["AIR 10", "CSE 2017"],
    highlight: true,
  },
  {
    icon: "service",
    label: "2018 batch",
    title: "IAS, in the home cadre",
    text: "Allotted Rajasthan as home cadre, beginning a career in administration from the sub-division to the district.",
    tags: ["IAS", "Rajasthan cadre"],
  },
];

/* In career order (to be confirmed by the officer, see docs/ABOUT_SOURCES.md).
   The postings themselves live in ./postings.js, which lists them newest first. */
export const STOPS = [...POSTINGS].reverse().map(({ slug, place, designation, current }) => ({
  slug,
  place,
  role: designation,
  current,
}));

export const HOMETOWN = { place: "Bhilwara" };

export const FOCUS = [
  {
    icon: "education",
    title: "Education & skills",
    text: "Wider exposure for students to technology, coding, reading and skills for the future.",
    image: "/images/events/bootcamp.webp",
  },
  {
    icon: "idea",
    title: "Innovation",
    text: "Practical new ideas for local challenges and better delivery of public services.",
    image: "/images/events/hackathon.webp",
  },
  {
    icon: "technology",
    title: "Technology for impact",
    text: "Digital tools that open up opportunities for students and access to public resources.",
    image: "/images/events/projects.webp",
  },
  {
    icon: "leaf",
    title: "Sustainable development",
    text: "Conservation of resources and the long-term development of the district.",
  },
];

/* Words in the statement that get a gold underline. */
export const STATEMENT_HIGHLIGHTS = ["engineer’s", "banker’s", "Rajasthan."];

/* The scrolling ribbon: milestones already listed above, nothing new. */
export const RIBBON = [
  "Bhilwara",
  "IIT Delhi",
  "Barclays",
  "Singapore",
  "London",
  "Chile",
  "AIR 250 · IPS",
  "AIR 10 · CSE 2017",
  "IAS 2018",
  "Rajasthan cadre",
  "Churu",
];

/*
 * Shown only while the admin has not listed any awards (Settings → Awards and honours).
 * Source: The Secretariat profile (docs/ABOUT_SOURCES.md).
 */
export const AWARDS = [
  { title: "National Voters’ Day Award", year: "2022", givenBy: "", note: "" },
  { title: "State-level award on Statistics Day", year: "", givenBy: "Rajasthan", note: "" },
];
