/*
 * Every posting of the officer, hardcoded here and used by the main menu's
 * Postings dropdown, the Postings page, each district page and the About page's
 * service line. Nothing on those pages comes from the API.
 *
 * Sources (do not add facts without one):
 * - Places and roles: docs/ABOUT_SOURCES.md (IPSDetails, India.com). The career
 *   order is still to be confirmed by the officer.
 * - Churu's overview, initiatives and photographs: the content the site's admin
 *   published for the Churu posting (copied on 27 Nov 2026).
 * - Place introductions: the first lines of each place's English Wikipedia article.
 * - Landmark photographs: Wikimedia Commons, under the licences credited below.
 *
 * Still missing (shown on the site as "to be added", never invented):
 * - Chomu: a landmark photograph.
 * - Bikaner, Chomu, Mount Abu, Jodhpur, Jaipur: the account of the work, the
 *   initiatives and photographs from each posting.
 * - All postings: dates of each tenure.
 */

/* An image in the shape the site's <Img> and <Lightbox> expect. */
const image = (src, width, height) => ({ public_id: `static:${src}`, secure_url: src, width, height });

const commons = (author, license, licenseUrl, file) => ({
  author,
  license,
  licenseUrl,
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
});

const wikipedia = (article) => ({ label: "Wikipedia", url: `https://en.wikipedia.org/wiki/${article}` });

const CODE_CHURU_STARTUPS = [
  [
    "MEET-AI",
    "Smarter Meetings, Better Attendance",
    "MEET-AI is a professional online meeting platform that integrates video conferencing with advanced attendance management, participant tracking, scheduling, and secure collaboration features.",
    "EdTech",
    "meet-ai.webp",
  ],
  [
    "Fisto Up",
    "Taking Local Products to Wider Markets",
    "Fisto Up is an e-commerce platform designed to enable local producers and artisans to promote and sell their products to a broader customer base.",
    "Marketplace",
    "FistoUp.webp",
  ],
  [
    "Vultus-Go",
    "AI-Powered Attendance Recognition",
    "Vultus-Go is an AI-powered facial recognition attendance system designed to automatically record attendance through cameras and reduce manual processes.",
    "AI & Automation",
    "vultus-go.webp",
  ],
  [
    "Nehu (DNB & CO.)",
    "Creating Opportunities from Anywhere",
    "Nehu focuses on work-from-home opportunities in education and healthcare through virtual teaching and medical consultation services.",
    "Women Empowerment",
    "nehu.webp",
  ],
  [
    "QuickAmbu",
    "Emergency Care, Faster",
    "QuickAmbu is a mobile and web-based ambulance booking and live-tracking platform designed to improve emergency veterinary healthcare access in rural areas.",
    "HealthTech",
    "quickambu.webp",
  ],
  [
    "Pushpance",
    "Turning Flower Waste into Value",
    "Pushpance converts flower waste from temples, events, and markets into useful products such as incense sticks, organic compost, and decorative products.",
    "Sustainability",
    "pushpance.webp",
  ],
  [
    "Aryansh Agritech",
    "Smart Technology for Better Soil",
    "Aryansh Agritech focuses on smart monitoring of temperature and soil moisture to create suitable conditions for earthworms and support healthier, more productive soil.",
    "AgriTech",
    "aryansh-agritech.webp",
  ],
  [
    "LocaStay",
    "Finding the Right Place, Made Simple",
    "LocaStay is an online rental platform connecting tenants with property owners through a transparent and user-friendly accommodation search system.",
    "PropTech",
    "locastay.webp",
  ],
  [
    "PartLoop",
    "Giving Pre-Owned Products a New Life",
    "PartLoop is a digital marketplace enabling secure buying, selling, and exchange of pre-owned products within local communities.",
    "Marketplace",
    "partloop.webp",
  ],
  [
    "CarePlus",
    "Better Emergency Care for Animals",
    "CarePlus is a mobile and web-based ambulance booking and live-tracking platform for veterinary emergency services in rural areas.",
    "HealthTech",
    "careplus.webp",
  ],
  [
    "Student Mirror",
    "Connecting Parents with Student Progress",
    "Student Mirror is a real-time student monitoring and progress-tracking platform for schools and parents.",
    "EdTech",
    "student-mirror.webp",
  ],
  [
    "LokArt",
    "Local Art, Wider Markets",
    "LokArt is an online marketplace dedicated to promoting and selling locally produced handmade products while supporting rural artisans and traditional crafts.",
    "Marketplace",
    "lokart.webp",
  ],
  [
    "Verdora",
    "Fresh Produce, Delivered Better",
    "Verdora is an online fresh produce ordering and doorstep delivery platform connecting customers with local vendors.",
    "AgriTech",
    "verdora.webp",
  ],
  [
    "Agri-X",
    "AI for Healthier Crops",
    "Agri-X is an AI-powered Crop Doctor platform that helps farmers detect crop diseases, monitor crop health, and receive real-time recommendations.",
    "AgriTech",
    "agri-x.webp",
  ],
  [
    "QuesGen-AI",
    "Personalized Practice with AI",
    "QuesGen-AI is an AI-driven platform that generates customized practice papers and mock tests based on students' learning levels and subjects.",
    "AI & EdTech",
    "quesgen-ai.webp",
  ],
  [
    "RozWork",
    "Connecting People with Local Work",
    "RozWork is a labor booking platform connecting customers with skilled and unskilled local workers through a mobile application.",
    "Employment Tech",
    "rozwork.webp",
  ],
  [
    "CraftoFy",
    "Find the Right Professional",
    "CraftoFy is a digital marketplace connecting customers with interior designers, engineers, and skilled professionals.",
    "Marketplace",
    "craftofy.webp",
  ],
  [
    "Yantra Kisan",
    "Agricultural Machinery, Made Accessible",
    "Yantra Kisan is an online platform for renting and booking agricultural machinery and equipment, helping farmers access farm technology without high ownership costs.",
    "AgriTech",
    "yantra-kisan.webp",
  ],
  [
    "WedStor",
    "Your Wedding, Simplified",
    "WedStor is a comprehensive event management and wedding services platform integrating planning, vendor management, and event-related shopping.",
    "EventTech",
    "wedstor.webp",
  ],
  [
    "Beauty & Click",
    "Beauty Services, Just a Click Away",
    "Beauty & Click is an online platform for discovering and booking professional makeup artists and beauty professionals.",
    "BeautyTech",
    "beauty-and-click.webp",
  ],
].map(([name, tagline, text, sector, file]) => ({
  name,
  tagline,
  text,
  sector,
  logo: image(`/images/startups/${file}`, 480, 384),
}));

const EVENT = {
  bootcamp: image("/images/events/bootcamp.webp", 1600, 1066),
  hackathon: image("/images/events/hackathon.webp", 1600, 1066),
  industry: image("/images/events/intrections.webp", 1280, 960),
  projects: image("/images/events/projects.webp", 1600, 809),
  laptops: image("/images/events/laptops.webp", 598, 283),
};

/*
 * Most recent first. Fields:
 * slug, place, designation, current, district, state
 * summary      short introduction to the place (the hero text; also on the Postings card)
 * about        where `summary` comes from
 * tagline      the district's own motto, where the admin gave one
 * landmark     { name, image, thumb, credit } or null when no photograph is available yet
 * overview     paragraphs on the officer's work in this posting ([] = not written yet)
 * initiatives  [{ slug, title, summary, category, status, image, gallery, description, startups? }]
 * photos       [{ image, caption }] from the officer's tenure
 */
export const POSTINGS = [
  {
    slug: "churu",
    place: "Churu",
    designation: "District Collector & District Magistrate",
    current: true,
    district: "Churu",
    state: "Rajasthan",
    tagline: "समृद्ध चूरू, विकसित चूरू",
    summary:
      "A city in the Shekhawati region of Rajasthan, known as the gateway to the Thar Desert, and the headquarters of Churu district.",
    about: wikipedia("Churu,_Rajasthan"),
    landmark: {
      name: "Sethani Ka Johara",
      image: image("/images/places/churu.webp", 1600, 1067),
      thumb: image("/images/places/thumbs/churu.webp", 160, 160),
      credit: commons(
        "Sharvarism",
        "CC BY-SA 4.0",
        "https://creativecommons.org/licenses/by-sa/4.0",
        "Sethani_Ka_Johara.jpg"
      ),
    },
    overview: [
      "As District Collector & District Magistrate of Churu, Abhishek Surana has centred this tenure on education, technology, innovation, sustainability and public-service delivery.",
      "One visible part of that work is Code Churu. It brings students practical technology skills through a coding bootcamp, a hackathon, interactions with industry, hands-on projects and access to laptops.",
      "The idea running through these initiatives is that talent in Churu needs opportunity: a place to learn, people to learn from and the tools to build. Students of the bootcamp have gone on to develop twenty startup ideas, many of them rooted in everyday needs of the district, from farming and animal care to local work and local crafts.",
    ],
    initiatives: [
      {
        slug: "coding-bootcamp",
        title: "Coding Bootcamp",
        summary:
          "Learning by building: a bootcamp where students of Churu came in curious and left knowing how to build.",
        category: "Skills",
        status: "Ongoing",
        image: EVENT.bootcamp,
        gallery: [],
        description: [
          "The Coding Bootcamp gave students of Churu a place to learn by making things: practical skills, the confidence to use them and the courage to start.",
          "The bootcamp is also where the startup ideas of Code Churu took shape, with students turning problems they saw around them into products of their own.",
        ],
        startups: {
          title: "Startups from the Code Churu bootcamp",
          intro:
            "Twenty startup ideas developed by young people of the Code Churu bootcamp, across agriculture, health, education, artificial intelligence, local commerce and more.",
          items: CODE_CHURU_STARTUPS,
        },
      },
      {
        slug: "eduhack-hackathon",
        title: "EduHack Hackathon",
        summary: "One night, one idea, one working prototype.",
        category: "Innovation",
        status: "Ongoing",
        image: EVENT.hackathon,
        gallery: [],
        description: [
          "EduHack gave students’ ideas a place to become real projects. Participants worked on real problems and used technology to build a working answer to them.",
          "The goal was simple and demanding: start with an idea and finish with a prototype that works.",
        ],
      },
      {
        slug: "learning-from-industry",
        title: "Learning From Industry",
        summary: "A glimpse of the industry, straight from the people in it.",
        category: "Mentorship",
        status: "Ongoing",
        image: EVENT.industry,
        gallery: [],
        description: [
          "Through interaction sessions, students met and learned from people working in industry, and could put their questions to them directly.",
          "These conversations showed students what is possible beyond the classroom.",
        ],
      },
      {
        slug: "building-real-projects",
        title: "Building Real Projects",
        summary: "From a sketch on paper to something that actually runs.",
        category: "Technology",
        status: "Ongoing",
        image: EVENT.projects,
        gallery: [],
        description: [
          "Code Churu is built on the belief that students can make meaningful things. Here, they take an idea from a first sketch to a working project.",
          "Working on real projects gives students experience of the whole journey: understanding a problem, planning a solution and making it run.",
        ],
      },
      {
        slug: "laptops-for-students",
        title: "Laptops for Students",
        summary: "More than a laptop: new possibilities to learn and create.",
        category: "Digital access",
        status: "Ongoing",
        image: EVENT.laptops,
        gallery: [],
        description: [
          "Skills grow when students have the tools to practise them. Laptops provided to students support their education and their creative work.",
          "For the students, a laptop has opened new doors to learn, build and plan for the future.",
        ],
      },
    ],
    photos: [
      { image: EVENT.bootcamp, caption: "Students with their certificates at the Coding Bootcamp" },
      { image: EVENT.hackathon, caption: "Participants of the EduHack Hackathon with their certificates" },
      { image: EVENT.industry, caption: "Students in an interaction session over video" },
      { image: EVENT.projects, caption: "A session with students in the computer lab" },
      { image: EVENT.laptops, caption: "Students at the laptop programme" },
    ],
  },
  {
    slug: "jaipur",
    place: "Jaipur",
    designation: "Commissioner, Municipal Corporation Jaipur Heritage & CEO, Jaipur Smart City",
    current: false,
    district: "Jaipur",
    state: "Rajasthan",
    summary:
      "The capital and largest city of Rajasthan, known as the Pink City for the colour of the buildings in its old city.",
    about: wikipedia("Jaipur"),
    landmark: {
      name: "Hawa Mahal",
      image: image("/images/places/jaipur.webp", 1600, 1200),
      thumb: image("/images/places/thumbs/jaipur.webp", 160, 160),
      credit: commons(
        "Chainwit.",
        "CC BY-SA 4.0",
        "https://creativecommons.org/licenses/by-sa/4.0",
        "East_facade_Hawa_Mahal_Jaipur_from_ground_level_(July_2022)_-_img_01.jpg"
      ),
    },
    overview: [],
    initiatives: [],
    photos: [],
  },
  {
    slug: "jodhpur",
    place: "Jodhpur",
    designation: "Chief Executive Officer, Zila Parishad",
    current: false,
    district: "Jodhpur",
    state: "Rajasthan",
    summary:
      "The second-largest city of Rajasthan after Jaipur, and the headquarters of Jodhpur district and Jodhpur division.",
    about: wikipedia("Jodhpur"),
    landmark: {
      name: "Mehrangarh Fort",
      image: image("/images/places/jodhpur.webp", 1280, 854),
      thumb: image("/images/places/thumbs/jodhpur.webp", 160, 160),
      credit: commons(
        "Sanhitasinha",
        "CC BY-SA 4.0",
        "https://creativecommons.org/licenses/by-sa/4.0",
        "Mehrangarh_Fort_sanhita.jpg"
      ),
    },
    overview: [],
    initiatives: [],
    photos: [],
  },
  {
    slug: "mount-abu",
    place: "Mount Abu",
    designation: "Sub-Divisional Officer & Sub-Divisional Magistrate",
    current: false,
    district: "Sirohi",
    state: "Rajasthan",
    summary:
      "A hill station in Sirohi district, on a rocky plateau about 22 km long, sometimes called an oasis in the desert for its lakes, waterfalls and evergreen forests.",
    about: wikipedia("Abu_Raj"),
    landmark: {
      name: "Nakki Lake",
      image: image("/images/places/mount-abu.webp", 1600, 1200),
      thumb: image("/images/places/thumbs/mount-abu.webp", 160, 160),
      credit: commons(
        "CorrectKnowledge",
        "CC BY-SA 3.0",
        "https://creativecommons.org/licenses/by-sa/3.0",
        "Nakki_Lake_during_daytime.JPG"
      ),
    },
    overview: [],
    initiatives: [],
    photos: [],
  },
  {
    slug: "chomu",
    place: "Chomu",
    designation: "Sub-Divisional Officer & Sub-Divisional Magistrate",
    current: false,
    district: "Jaipur",
    state: "Rajasthan",
    summary: "A town and municipality in Jaipur district, about 33 km north of the city of Jaipur.",
    about: wikipedia("Chomu"),
    landmark: null,
    overview: [],
    initiatives: [],
    photos: [],
  },
  {
    slug: "bikaner",
    place: "Bikaner",
    designation: "Assistant Collector (under training)",
    current: false,
    district: "Bikaner",
    state: "Rajasthan",
    summary:
      "A city in the Thar Desert of western Rajasthan, about 330 km north-west of Jaipur, and the headquarters of Bikaner district and Bikaner division.",
    about: wikipedia("Bikaner"),
    landmark: {
      name: "Junagarh Fort",
      image: image("/images/places/bikaner.webp", 1600, 1067),
      thumb: image("/images/places/thumbs/bikaner.webp", 160, 160),
      credit: commons(
        "Flicka",
        "CC BY-SA 3.0",
        "https://creativecommons.org/licenses/by-sa/3.0",
        "India_Bikaner_Junagarh_Fort.jpg"
      ),
    },
    overview: [],
    initiatives: [],
    photos: [],
  },
];

export const postingBySlug = (slug) => POSTINGS.find((p) => p.slug === slug);

/* The neighbours of a posting in time: the one before it and the one after it. */
export function neighbours(slug) {
  const i = POSTINGS.findIndex((p) => p.slug === slug);
  return { newer: POSTINGS[i - 1] || null, earlier: POSTINGS[i + 1] || null };
}
